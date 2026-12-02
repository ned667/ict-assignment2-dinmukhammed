
const API = {
    products: "/api/products",
    customers: "/api/customers",
    employees: "/api/employees",
    orders: "/api/orders"
};

let products = [];
let customers = [];
let employees = [];
let orders = [];

let editingIds = {
    product: null,
    customer: null,
    employee: null
};

// API request helper
async function apiRequest(url, options = {}) {
    const response = await fetch(url, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...options.headers
        }
    });

    if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        throw new Error(error.error || `Request failed: ${response.status}`);
    }

    if (response.status === 204) {
        return null;
    }

    return response.json();
}

// Display message
function showMessage(message) {
    const element = document.getElementById("message");

    element.textContent = message;
    element.classList.remove("hidden");

    setTimeout(() => {
        element.classList.add("hidden");
    }, 3000);
}

// Navigation
document.querySelectorAll(".nav-btn").forEach(button => {
    button.addEventListener("click", () => {
        document.querySelectorAll(".nav-btn").forEach(btn => {
            btn.classList.remove("active");
        });

        document.querySelectorAll(".section").forEach(section => {
            section.classList.remove("active");
        });

        button.classList.add("active");

        document.getElementById(button.dataset.section)
            .classList.add("active");
    });
});

// Show and hide forms
function showForm(type) {
    document.getElementById(`${type}-form-container`)
        .classList.remove("hidden");
}

function hideForm(type) {
    document.getElementById(`${type}-form-container`)
        .classList.add("hidden");

    document.getElementById(`${type}-form`).reset();

    if (editingIds[type] !== undefined) {
        editingIds[type] = null;
    }
}

// Load all data
async function loadAllData() {
    try {
        await Promise.all([
            loadProducts(),
            loadCustomers(),
            loadEmployees(),
            loadOrders()
        ]);
    } catch (error) {
        showMessage(error.message);
    }
}

// PRODUCTS

async function loadProducts() {
    products = await apiRequest(API.products);

    const tbody = document.getElementById("products-table");
    tbody.replaceChildren();

    products.forEach(product => {
        const row = document.createElement("tr");

        const values = [
            product.name,
            `$${product.price.toFixed(2)}`,
            product.stockQuantity,
            product.category
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        const actions = document.createElement("td");
        actions.innerHTML = `
            <button class="action-btn edit-btn"
                onclick="editProduct('${product._id}')">Edit</button>
            <button class="action-btn delete-btn"
                onclick="deleteProduct('${product._id}')">Delete</button>
        `;

        row.appendChild(actions);
        tbody.appendChild(row);
    });

    updateProductSelect();
}

document.getElementById("product-form").addEventListener("submit", async event => {
    event.preventDefault();

    try {
        const product = {
            name: document.getElementById("product-name").value,
            price: Number(document.getElementById("product-price").value),
            stockQuantity: Number(document.getElementById("product-stock").value),
            category: document.getElementById("product-category").value
        };

        const id = editingIds.product;

        await apiRequest(
            id ? `${API.products}/${id}` : API.products,
            {
                method: id ? "PUT" : "POST",
                body: JSON.stringify(product)
            }
        );

        hideForm("product");
        await loadProducts();
        showMessage(id ? "Product updated successfully" : "Product added successfully");
    } catch (error) {
        showMessage(error.message);
    }
});

function editProduct(id) {
    const product = products.find(item => item._id === id);

    if (!product) return;

    editingIds.product = id;

    document.getElementById("product-name").value = product.name;
    document.getElementById("product-price").value = product.price;
    document.getElementById("product-stock").value = product.stockQuantity;
    document.getElementById("product-category").value = product.category;

    document.getElementById("product-form-title").textContent = "Edit Product";

    showForm("product");
}

async function deleteProduct(id) {
    if (!confirm("Are you sure you want to delete this product?")) return;

    try {
        await apiRequest(`${API.products}/${id}`, { method: "DELETE" });
        await loadProducts();
        showMessage("Product deleted successfully");
    } catch (error) {
        showMessage(error.message);
    }
}

// CUSTOMERS

async function loadCustomers() {
    customers = await apiRequest(API.customers);

    const tbody = document.getElementById("customers-table");
    tbody.replaceChildren();

    customers.forEach(customer => {
        const row = document.createElement("tr");

        const values = [
            `${customer.firstName} ${customer.lastName}`,
            customer.email,
            customer.phone,
            customer.address
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        const actions = document.createElement("td");
        actions.innerHTML = `
            <button class="action-btn edit-btn"
                onclick="editCustomer('${customer._id}')">Edit</button>
            <button class="action-btn delete-btn"
                onclick="deleteCustomer('${customer._id}')">Delete</button>
        `;

        row.appendChild(actions);
        tbody.appendChild(row);
    });

    updateCustomerSelect();
}

document.getElementById("customer-form").addEventListener("submit", async event => {
    event.preventDefault();

    try {
        const customer = {
            firstName: document.getElementById("customer-firstName").value,
            lastName: document.getElementById("customer-lastName").value,
            email: document.getElementById("customer-email").value,
            phone: document.getElementById("customer-phone").value,
            address: document.getElementById("customer-address").value
        };

        const id = editingIds.customer;

        await apiRequest(
            id ? `${API.customers}/${id}` : API.customers,
            {
                method: id ? "PUT" : "POST",
                body: JSON.stringify(customer)
            }
        );

        hideForm("customer");
        await loadCustomers();
        showMessage(id ? "Customer updated successfully" : "Customer added successfully");
    } catch (error) {
        showMessage(error.message);
    }
});

function editCustomer(id) {
    const customer = customers.find(item => item._id === id);

    if (!customer) return;

    editingIds.customer = id;

    document.getElementById("customer-firstName").value = customer.firstName;
    document.getElementById("customer-lastName").value = customer.lastName;
    document.getElementById("customer-email").value = customer.email;
    document.getElementById("customer-phone").value = customer.phone;
    document.getElementById("customer-address").value = customer.address;

    document.getElementById("customer-form-title").textContent = "Edit Customer";

    showForm("customer");
}

async function deleteCustomer(id) {
    if (!confirm("Are you sure you want to delete this customer?")) return;

    try {
        await apiRequest(`${API.customers}/${id}`, { method: "DELETE" });
        await loadCustomers();
        showMessage("Customer deleted successfully");
    } catch (error) {
        showMessage(error.message);
    }
}

// EMPLOYEES

async function loadEmployees() {
    employees = await apiRequest(API.employees);

    const tbody = document.getElementById("employees-table");
    tbody.replaceChildren();

    employees.forEach(employee => {
        const row = document.createElement("tr");

        const values = [
            `${employee.firstName} ${employee.lastName}`,
            employee.email,
            employee.position,
            employee.role
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        const actions = document.createElement("td");
        actions.innerHTML = `
            <button class="action-btn edit-btn"
                onclick="editEmployee('${employee._id}')">Edit</button>
            <button class="action-btn delete-btn"
                onclick="deleteEmployee('${employee._id}')">Delete</button>
        `;

        row.appendChild(actions);
        tbody.appendChild(row);
    });
}

document.getElementById("employee-form").addEventListener("submit", async event => {
    event.preventDefault();

    try {
        const employee = {
            firstName: document.getElementById("employee-firstName").value,
            lastName: document.getElementById("employee-lastName").value,
            email: document.getElementById("employee-email").value,
            position: document.getElementById("employee-position").value,
            role: document.getElementById("employee-role").value
        };

        const id = editingIds.employee;

        await apiRequest(
            id ? `${API.employees}/${id}` : API.employees,
            {
                method: id ? "PUT" : "POST",
                body: JSON.stringify(employee)
            }
        );

        hideForm("employee");
        await loadEmployees();
        showMessage(id ? "Employee updated successfully" : "Employee added successfully");
    } catch (error) {
        showMessage(error.message);
    }
});

function editEmployee(id) {
    const employee = employees.find(item => item._id === id);

    if (!employee) return;

    editingIds.employee = id;

    document.getElementById("employee-firstName").value = employee.firstName;
    document.getElementById("employee-lastName").value = employee.lastName;
    document.getElementById("employee-email").value = employee.email;
    document.getElementById("employee-position").value = employee.position;
    document.getElementById("employee-role").value = employee.role;

    document.getElementById("employee-form-title").textContent = "Edit Employee";

    showForm("employee");
}

async function deleteEmployee(id) {
    if (!confirm("Are you sure you want to delete this employee?")) return;

    try {
        await apiRequest(`${API.employees}/${id}`, { method: "DELETE" });
        await loadEmployees();
        showMessage("Employee deleted successfully");
    } catch (error) {
        showMessage(error.message);
    }
}

// ORDERS

function updateCustomerSelect() {
    const select = document.getElementById("order-customer");

    select.replaceChildren(new Option("Select Customer", ""));

    customers.forEach(customer => {
        select.add(new Option(
            `${customer.firstName} ${customer.lastName}`,
            customer._id
        ));
    });
}


function populateProductSelect(select) {
    select.replaceChildren(new Option("Select Product", ""));

    products
        .filter(product => product.stockQuantity > 0)
        .forEach(product => {
            select.add(new Option(
                `${product.name} — $${product.price} (${product.stockQuantity} available)`,
                product._id
            ));
        });
}

function updateProductSelect() {
    document.querySelectorAll(".order-product").forEach(select => {
        const selectedValue = select.value;
        populateProductSelect(select);

        if ([...select.options].some(option => option.value === selectedValue)) {
            select.value = selectedValue;
        }
    });
}

function addOrderItem() {
    const container = document.getElementById("order-items");

    const item = document.createElement("div");
    item.className = "order-item";

    const select = document.createElement("select");
    select.className = "order-product";
    select.required = true;
    populateProductSelect(select);

    const quantity = document.createElement("input");
    quantity.type = "number";
    quantity.className = "order-quantity";
    quantity.min = "1";
    quantity.value = "1";
    quantity.required = true;

    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.className = "secondary-btn remove-item";
    removeButton.textContent = "Remove";
    removeButton.addEventListener("click", () => removeOrderItem(removeButton));

    item.append(select, quantity, removeButton);
    container.appendChild(item);
}

function removeOrderItem(button) {
    const container = document.getElementById("order-items");

    if (container.children.length === 1) {
        showMessage("An order must contain at least one product");
        return;
    }

    button.closest(".order-item").remove();
}


async function loadOrders() {
    orders = await apiRequest(API.orders);

    const tbody = document.getElementById("orders-table");
    tbody.replaceChildren();

    orders.forEach(order => {
        const row = document.createElement("tr");

        const customerName = order.customer
            ? `${order.customer.firstName} ${order.customer.lastName}`
            : "Unknown Customer";

        const productNames = order.items
            .map(item => item.product
                ? `${item.product.name} × ${item.quantity}`
                : `Deleted Product × ${item.quantity}`)
            .join(", ");

        const values = [
            customerName,
            productNames,
            `$${order.totalAmount.toFixed(2)}`,
            order.status
        ];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        const actions = document.createElement("td");

        actions.innerHTML = `
            <button class="action-btn edit-btn"
                onclick="updateOrderStatus('${order._id}')">Change Status</button>
            <button class="action-btn delete-btn"
                onclick="deleteOrder('${order._id}')">Delete</button>
        `;

        row.appendChild(actions);
        tbody.appendChild(row);
    });
}


document.getElementById("order-form").addEventListener("submit", async event => {
    event.preventDefault();

    try {
        const orderItems = [...document.querySelectorAll(".order-item")].map(item => ({
            product: item.querySelector(".order-product").value,
            quantity: Number(item.querySelector(".order-quantity").value)
        }));

        if (orderItems.some(item => !item.product || !Number.isInteger(item.quantity) || item.quantity < 1)) {
            throw new Error("Select a product and enter a valid quantity for every item");
        }

        const order = {
            customer: document.getElementById("order-customer").value,
            items: orderItems
        };

        await apiRequest(API.orders, {
            method: "POST",
            body: JSON.stringify(order)
        });

        hideForm("order");
        document.getElementById("order-items").innerHTML = `
            <div class="order-item">
                <select class="order-product" required>
                    <option value="">Select Product</option>
                </select>
                <input type="number" class="order-quantity"
                       min="1" value="1" required>
                <button type="button" class="secondary-btn remove-item"
                        onclick="removeOrderItem(this)">Remove</button>
            </div>
        `;

        await loadProducts();
        await loadOrders();
        showMessage("Order created successfully");
    } catch (error) {
        showMessage(error.message);
    }
});


// Start application
loadAllData();
