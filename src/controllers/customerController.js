
const Customer = require("../models/Customer");
const Order = require("../models/Order");

// Get all customers
const getCustomers = async (req, res) => {
    try {
        const customers = await Customer.find();
        res.status(200).json(customers);
    } catch (error) {
        res.status(500).json({ error: "Failed to retrieve customers" });
    }
};

// Get customer by ID
const getCustomerById = async (req, res) => {
    try {
        const customer = await Customer.findById(req.params.id);

        if (!customer) {
            return res.status(404).json({ error: "Customer not found" });
        }

        res.status(200).json(customer);
    } catch (error) {
        res.status(400).json({ error: "Invalid customer ID" });
    }
};

// Create customer
const createCustomer = async (req, res) => {
    try {
        const { firstName, lastName, email, phone, address } = req.body;

        const customer = await Customer.create({
            firstName,
            lastName,
            email,
            phone,
            address
        });

        res.status(201).json(customer);
    } catch (error) {
        if (error.name === "ValidationError" || error.code === 11000) {
            return res.status(400).json({ error: error.message });
        }

        res.status(500).json({ error: "Failed to create customer" });
    }
};

// Update customer
const updateCustomer = async (req, res) => {
    try {
        const customer = await Customer.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!customer) {
            return res.status(404).json({ error: "Customer not found" });
        }

        res.status(200).json(customer);
    } catch (error) {
        res.status(400).json({ error: "Invalid customer data or ID" });
    }
};

// Delete customer
const deleteCustomer = async (req, res) => {
    try {
        const customer = await Customer.findById(req.params.id);

        if (!customer) {
            return res.status(404).json({ error: "Customer not found" });
        }

        const hasOrders = await Order.exists({ customer: customer._id });
        if (hasOrders) {
            return res.status(409).json({
                error: "Customer cannot be deleted because orders are linked to this customer"
            });
        }

        await Customer.findByIdAndDelete(req.params.id);
        res.status(204).end();
    } catch (error) {
        res.status(400).json({ error: "Invalid customer ID" });
    }
};

module.exports = {
    getCustomers,
    getCustomerById,
    createCustomer,
    updateCustomer,
    deleteCustomer
};
