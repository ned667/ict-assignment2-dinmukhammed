
const Product = require("../models/Product");
const Order = require("../models/Order");

// Get all products
const getProducts = async (req, res) => {
    try {
        const products = await Product.find();
        res.status(200).json(products);
    } catch (error) {
        res.status(500).json({ error: "Failed to retrieve products" });
    }
};

// Get one product by ID
const getProductById = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({ error: "Product not found" });
        }

        res.status(200).json(product);
    } catch (error) {
        res.status(400).json({ error: "Invalid product ID" });
    }
};

// Add a new product
const createProduct = async (req, res) => {
    try {
        const { name, price, stockQuantity, category } = req.body;

        const product = await Product.create({
            name,
            price,
            stockQuantity,
            category
        });

        res.status(201).json(product);
    } catch (error) {
        if (error.name === "ValidationError") {
            return res.status(400).json({ error: error.message });
        }

        res.status(500).json({ error: "Failed to create product" });
    }
};

// Update a product
const updateProduct = async (req, res) => {
    try {
        const product = await Product.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!product) {
            return res.status(404).json({ error: "Product not found" });
        }

        res.status(200).json(product);
    } catch (error) {
        if (error.name === "ValidationError") {
            return res.status(400).json({ error: error.message });
        }

        res.status(400).json({ error: "Invalid product data or ID" });
    }
};

// Delete a product
const deleteProduct = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({ error: "Product not found" });
        }

        const hasOrders = await Order.exists({ "items.product": product._id });
        if (hasOrders) {
            return res.status(409).json({
                error: "Product cannot be deleted because it is referenced by an order"
            });
        }

        await Product.findByIdAndDelete(req.params.id);
        res.status(204).end();
    } catch (error) {
        res.status(400).json({ error: "Invalid product ID" });
    }
};

module.exports = {
    getProducts,
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct
};
