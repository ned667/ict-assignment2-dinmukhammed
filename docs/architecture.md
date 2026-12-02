# System Architecture and Data Model

## Deployment diagram

```mermaid
flowchart TB
    U[Store administrator] -->|HTTP in browser| B[Web browser]
    B -->|HTML, CSS, JavaScript| W[Express static frontend]
    B -->|JSON REST requests| API[Express REST API]
    W --> API
    API --> C[Controllers]
    C --> M[Mongoose models]
    M --> DB[(MongoDB database)]
```

## Main component responsibilities

- `public/`: browser-based management dashboard.
- `src/server.js`: Express application, JSON middleware, static frontend, API route mounting, and server startup.
- `src/routes/`: maps HTTP methods and URL paths to controller functions.
- `src/controllers/`: business logic and HTTP response handling.
- `src/models/`: Mongoose schemas and MongoDB collection models.
- `src/config/database.js`: MongoDB connection.

## Entity relationship / document model

```mermaid
erDiagram
    CUSTOMER ||--o{ ORDER : places
    ORDER ||--|{ ORDER_ITEM : contains
    PRODUCT ||--o{ ORDER_ITEM : referenced_by
    EMPLOYEE {
        ObjectId _id
        string firstName
        string lastName
        string email
        string position
        string role
    }
    CUSTOMER {
        ObjectId _id
        string firstName
        string lastName
        string email
        string phone
        string address
    }
    PRODUCT {
        ObjectId _id
        string name
        number price
        number stockQuantity
        string category
    }
    ORDER {
        ObjectId _id
        ObjectId customer
        number totalAmount
        string status
        date createdAt
    }
    ORDER_ITEM {
        ObjectId product
        number quantity
        number unitPrice
    }
```

In MongoDB, an order embeds its `items` array as subdocuments. The `customer` and each `items.product` field store ObjectId references to their respective collections. Employee records are managed independently and are not currently assigned to orders.
