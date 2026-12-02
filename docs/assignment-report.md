# Assignment 2 — Web Service Development for E-Commerce System

## 1. Introduction

This project implements a web-based e-commerce management service using Node.js, Express, and MongoDB. The application manages customers, employees, products, and customer orders through a browser dashboard and REST API.

## 2. Technologies

- Node.js — JavaScript runtime for the backend.
- Express — HTTP server, middleware, and REST routing.
- MongoDB — document database.
- Mongoose — schema definitions, validation, and database operations.
- HTML, CSS, and JavaScript — browser-based frontend.
- REST Client (`rest.http`) — example API requests.

## 3. System Functionality

The application provides create, read, update, and delete operations for products, customers, and employees. Orders can be created, listed, retrieved by ID, updated by status, and deleted. The browser interface contains separate sections and forms for each resource.

Product categories are Book, Electronics, and Clothing. Employee roles are Admin, Manager, and Staff. Order statuses are Pending, Processing, Shipped, Delivered, and Cancelled.

## 4. Backend Architecture

The backend follows a layered structure. The Express server mounts route modules. Each route forwards a request to a controller. Controllers implement the application logic and use Mongoose models to access MongoDB. The frontend is served as static files by Express.

See `docs/architecture.md` for the deployment and data-model diagrams.

## 5. Database Design

The database contains four main collections: customers, employees, products, and orders. Customer, employee, and product documents contain their respective business attributes.

An order references a customer and embeds an array of order-item subdocuments. Each order item references a product and stores its quantity and unit price. This design preserves the price used when the order was placed, even if the current product price changes.

## 6. API Design

The API uses JSON and standard HTTP methods. GET retrieves resources, POST creates resources, PUT and PATCH update resources, and DELETE removes resources.

Resource endpoints are grouped under:

- `/api/products`
- `/api/customers`
- `/api/employees`
- `/api/orders`

The complete endpoint list and request examples are provided in `README.md` and `rest.http`.

## 7. Inventory Handling

When an order is created, the service verifies the customer and requested products, checks available quantities, decreases stock, and calculates the order total from the stored product prices.

If order creation fails after stock has been decreased, the controller attempts to restore the deducted quantities. Cancelling an order restores its stock. Deleting a non-cancelled order also restores stock.

## 8. Frontend

The frontend is a single-page management dashboard with navigation tabs for products, customers, employees, and orders.

It communicates with the backend using the Fetch API and displays the current records in tables. Forms allow users to add and edit records. Action buttons support deletion and order status changes.

## 9. Validation and Error Handling

Mongoose schemas define required fields, minimum numeric values, unique email fields, and enumerated categories, roles, and statuses.

Controllers return appropriate HTTP status codes for successful creation, successful retrieval, missing records, invalid data, and server errors.

## 10. Verification

The application was successfully started locally using Node.js and Express. The MongoDB connection was established successfully.

The browser dashboard was tested with the following operations:

- Adding a product and displaying it in the products table.
- Adding a customer and displaying the customer record.
- Adding an employee and displaying the employee record.
- Creating an order for an existing customer and product.
- Checking that the product stock quantity decreased after the order was created.

The `rest.http` file also contains example requests for testing the REST API endpoints individually.

## 11. Limitations and Future Improvements

The current academic prototype does not include user authentication, role-based authorization, payment integration, or production-grade database transactions.

Further work could add automated integration tests, stronger request validation, pagination, and transaction-safe inventory updates.

## 12. Conclusion

The project demonstrates a full-stack e-commerce web service. It combines a browser interface, REST API, layered backend structure, and MongoDB document models to manage core store operations.

It also demonstrates relationships between collections and basic inventory control during order processing.