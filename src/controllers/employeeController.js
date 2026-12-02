
const Employee = require("../models/Employee");

// Get all employees
const getEmployees = async (req, res) => {
    try {
        const employees = await Employee.find();
        res.status(200).json(employees);
    } catch (error) {
        res.status(500).json({ error: "Failed to retrieve employees" });
    }
};

// Get employee by ID
const getEmployeeById = async (req, res) => {
    try {
        const employee = await Employee.findById(req.params.id);

        if (!employee) {
            return res.status(404).json({ error: "Employee not found" });
        }

        res.status(200).json(employee);
    } catch (error) {
        res.status(400).json({ error: "Invalid employee ID" });
    }
};

// Create employee
const createEmployee = async (req, res) => {
    try {
        const { firstName, lastName, email, position, role } = req.body;

        const employee = await Employee.create({
            firstName,
            lastName,
            email,
            position,
            role
        });

        res.status(201).json(employee);
    } catch (error) {
        if (error.name === "ValidationError" || error.code === 11000) {
            return res.status(400).json({ error: error.message });
        }

        res.status(500).json({ error: "Failed to create employee" });
    }
};

// Update employee
const updateEmployee = async (req, res) => {
    try {
        const employee = await Employee.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!employee) {
            return res.status(404).json({ error: "Employee not found" });
        }

        res.status(200).json(employee);
    } catch (error) {
        res.status(400).json({ error: "Invalid employee data or ID" });
    }
};

// Delete employee
const deleteEmployee = async (req, res) => {
    try {
        const employee = await Employee.findByIdAndDelete(req.params.id);

        if (!employee) {
            return res.status(404).json({ error: "Employee not found" });
        }

        res.status(204).end();
    } catch (error) {
        res.status(400).json({ error: "Invalid employee ID" });
    }
};

module.exports = {
    getEmployees,
    getEmployeeById,
    createEmployee,
    updateEmployee,
    deleteEmployee
};
