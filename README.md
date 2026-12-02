# E-Commerce Management System

A web-based e-commerce management service built with **Node.js**, **Express**, and **MongoDB (Mongoose)**. It provides a browser interface and REST API for products, customers, employees, and orders.

## 1. Requirements

- Node.js 18 or newer
- MongoDB Community Server running locally, or a MongoDB Atlas connection string
- npm
- (Optional) Visual Studio Code with the REST Client extension to run `rest.http`

## 2. Installation and launch

1. Open this project folder in a terminal.
2. Install dependencies:

   ```bash
   npm install
   ```

3. Create a file named `.env` in the project root. Copy the values from `.env.example` and set `MONGODB_URI` to your MongoDB connection string.

   Local MongoDB example:

   ```env
   MONGODB_URI=mongodb://127.0.0.1:27017/ecommerce_db
   PORT=3000
   ```

4. Start the development server:

   ```bash
   npm run dev
   ```

   Or start normally:

   ```bash
   npm start
   ```

5. Open `http://localhost:3000` in a browser.

The server connects to MongoDB before it begins listening for requests.

## 3. Project structure

```text
ict-assignment2/
├── public/
│   ├── index.html
│   ├── script.js
│   └── style.css
├── src/
│   ├── config/
│   │   └── database.js
│   ├── controllers/
│   │   ├── customerController.js
│   │   ├── employeeController.js
│   │   ├── orderController.js
│   │   └── productController.js
│   ├── models/
│   │   ├── Customer.js
│   │   ├── Employee.js
│   │   ├── Order.js
│   │   └── Product.js
│   ├── routes/
│   │   ├── customerRoutes.js
│   │   ├── employeeRoutes.js
│   │   ├── orderRoutes.js
│   │   └── productRoutes.js
│   └── server.js
├── docs/
├── .env.example
├── .gitignore
├── package.json
└── rest.http
```

## 4. REST API

Base URL: `http://localhost:3000/api`

| Resource | Method | Endpoint | Purpose |
|---|---|---|---|
| Products | GET | `/products` | List products |
| Products | GET | `/products/:id` | Get one product |
| Products | POST | `/products` | Create product |
| Products | PUT/PATCH | `/products/:id` | Update product |
| Products | DELETE | `/products/:id` | Delete product |
| Customers | GET | `/customers` | List customers |
| Customers | GET | `/customers/:id` | Get one customer |
| Customers | POST | `/customers` | Create customer |
| Customers | PUT/PATCH | `/customers/:id` | Update customer |
| Customers | DELETE | `/customers/:id` | Delete customer |
| Employees | GET | `/employees` | List employees |
| Employees | GET | `/employees/:id` | Get one employee |
| Employees | POST | `/employees` | Create employee |
| Employees | PUT/PATCH | `/employees/:id` | Update employee |
| Employees | DELETE | `/employees/:id` | Delete employee |
| Orders | GET | `/orders` | List orders |
| Orders | GET | `/orders/:id` | Get one order |
| Orders | POST | `/orders` | Create order |
| Orders | PATCH | `/orders/:id/status` | Update order status |
| Orders | DELETE | `/orders/:id` | Delete order |

The API accepts and returns JSON. `rest.http` contains example requests. Replace each `REPLACE_WITH_ID` placeholder with an ID returned by the API.

## 5. Data model

- **Customer** stores first name, last name, unique email, phone, and address.
- **Employee** stores first name, last name, unique email, position, and role (`Admin`, `Manager`, or `Staff`).
- **Product** stores name, price, available stock, and category (`Book`, `Electronics`, or `Clothing`).
- **Order** references one customer and one or more products. Each line stores quantity and the unit price at the time of ordering. An order also stores its total and status.

Mongoose schemas validate required fields, numeric limits, and allowed enum values. Created and updated timestamps are enabled.

## 6. Order and inventory behavior

When an order is created, the API checks the customer, validates item quantities, checks product availability, and decreases stock. The order stores the unit price used for the purchase and the calculated total. If creation fails after stock has been deducted, the controller attempts to restore the deducted quantities.

Changing an order to `Cancelled` restores its quantities. Deleting an order that has not been cancelled also restores stock. A cancelled order cannot be reactivated through the status endpoint. Customers and products referenced by existing orders cannot be deleted, preventing dangling order references.

## 7. Verification status and limitations

All JavaScript source files were checked using Node.js syntax validation (`node --check`) and passed.

The application was successfully launched locally using Node.js and Express. The connection to MongoDB Atlas was established successfully.

The following operations were tested through the browser interface:

- Creating and displaying a product.
- Creating and displaying a customer.
- Creating and displaying an employee.
- Creating an order for an existing customer and product.
- Verifying that the product stock decreased after the order was created.

The application is an academic demonstration. It does not implement authentication and authorization, payment processing, or production-grade transaction management. Further improvements could include automated API tests, stronger request validation, and database transactions.
