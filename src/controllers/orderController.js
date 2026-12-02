
const Order = require("../models/Order");
const Customer = require("../models/Customer");
const Product = require("../models/Product");

// Get all orders
const getOrders = async (req, res) => {
    try {
        const orders = await Order.find()
            .populate("customer", "firstName lastName email")
            .populate("items.product", "name price category");

        res.status(200).json(orders);
    } catch (error) {
        res.status(500).json({ error: "Failed to retrieve orders" });
    }
};

// Get one order by ID
const getOrderById = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id)
            .populate("customer", "firstName lastName email")
            .populate("items.product", "name price category");

        if (!order) {
            return res.status(404).json({ error: "Order not found" });
        }

        res.status(200).json(order);
    } catch (error) {
        res.status(400).json({ error: "Invalid order ID" });
    }
};

// Restore product stock
const restoreStock = async (items) => {
    for (const item of items) {
        await Product.findByIdAndUpdate(
            item.product,
            { $inc: { stockQuantity: item.quantity } }
        );
    }
};

// Create a new order
const createOrder = async (req, res) => {
    const deductedItems = [];

    try {
        const { customer, items } = req.body;

        if (!customer || !Array.isArray(items) || items.length === 0) {
            return res.status(400).json({
                error: "Customer and at least one order item are required"
            });
        }

        const customerExists = await Customer.findById(customer);

        if (!customerExists) {
            return res.status(404).json({ error: "Customer not found" });
        }

        // Combine repeated products into one item
        const quantities = new Map();

        for (const item of items) {
            if (!item.product || !Number.isInteger(item.quantity) || item.quantity < 1) {
                return res.status(400).json({
                    error: "Each item must have a product ID and a positive integer quantity"
                });
            }

            const productId = item.product.toString();
            quantities.set(
                productId,
                (quantities.get(productId) || 0) + item.quantity
            );
        }

        const orderItems = [];
        let totalAmount = 0;

        for (const [productId, quantity] of quantities) {
            const product = await Product.findById(productId);

            if (!product) {
                throw new Error(`Product not found: ${productId}`);
            }

            // Decrease stock only if enough items are available
            const updatedProduct = await Product.findOneAndUpdate(
                {
                    _id: productId,
                    stockQuantity: { $gte: quantity }
                },
                {
                    $inc: { stockQuantity: -quantity }
                },
                { new: true }
            );

            if (!updatedProduct) {
                throw new Error(`Not enough stock for ${product.name}`);
            }

            deductedItems.push({
                product: productId,
                quantity
            });

            orderItems.push({
                product: productId,
                quantity,
                unitPrice: product.price
            });

            totalAmount += product.price * quantity;
        }

        const order = await Order.create({
            customer,
            items: orderItems,
            totalAmount
        });

        res.status(201).json(order);
    } catch (error) {
        // Return deducted stock if order creation fails
        try {
            await restoreStock(deductedItems);
        } catch (restoreError) {
            console.error("Stock restoration failed:", restoreError.message);
        }

        if (error.name === "ValidationError") {
            return res.status(400).json({ error: error.message });
        }

        if (error.message.startsWith("Product not found:")) {
            return res.status(404).json({ error: error.message });
        }

        if (error.message.startsWith("Not enough stock")) {
            return res.status(400).json({ error: error.message });
        }

        res.status(500).json({ error: "Failed to create order" });
    }
};

// Update order status
const updateOrderStatus = async (req, res) => {
    try {
        const { status } = req.body;

        const allowedStatuses = [
            "Pending",
            "Processing",
            "Shipped",
            "Delivered",
            "Cancelled"
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({ error: "Invalid order status" });
        }

        const order = await Order.findById(req.params.id);

        if (!order) {
            return res.status(404).json({ error: "Order not found" });
        }

        if (order.status === "Cancelled" && status !== "Cancelled") {
            return res.status(400).json({
                error: "A cancelled order cannot be reactivated"
            });
        }

        if (status === "Cancelled" && order.status !== "Cancelled") {
            await restoreStock(order.items);
        }

        order.status = status;
        await order.save();

        res.status(200).json(order);
    } catch (error) {
        res.status(400).json({ error: "Failed to update order status" });
    }
};

// Delete an order
const deleteOrder = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);

        if (!order) {
            return res.status(404).json({ error: "Order not found" });
        }

        // Restore stock unless it was already restored on cancellation
        if (order.status !== "Cancelled") {
            await restoreStock(order.items);
        }

        await Order.findByIdAndDelete(req.params.id);

        res.status(204).end();
    } catch (error) {
        res.status(400).json({ error: "Failed to delete order" });
    }
};

module.exports = {
    getOrders,
    getOrderById,
    createOrder,
    updateOrderStatus,
    deleteOrder
};
