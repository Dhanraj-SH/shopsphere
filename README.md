# ShopSphere

ShopSphere is a 12-week full-stack commerce learning project built with React and Express.

## Getting started

### Prerequisites

- Node.js and npm

### Backend

```powershell
cd backend
cp .env.example .env
npm install
npm run dev
```

The API runs on `http://localhost:3000` by default.
After configuring a reachable MongoDB database in `backend/.env`, run `npm run seed` from `backend/` to insert the sample products. Existing products with the same names are left unchanged.

| Endpoint | Method | Success | Purpose |
|---|---|---:|---|
| `/api/health` | GET | 200 | API liveness check |
| `/api/products` | GET | 200 | List active products |
| `/api/products/:id` | GET | 200 | Get an active product |
| `/api/products` | POST | 201 | Create a product |
| `/api/products/:id` | PATCH | 200 | Update a product |
| `/api/products/:id` | DELETE | 204 | Delete a product |
| Unknown route | Any | 404 | JSON not-found response |

Example:

```json
{ "data": { "status": "ok" } }
```

## Database design

### Entity relationship diagram

```mermaid
erDiagram
    USER ||--o| CART : owns
    USER ||--o{ ORDER : places
    USER ||--o{ STOCK_SUBSCRIPTION : creates
    USER ||--o{ NOTIFICATION : receives
    PRODUCT ||--o{ STOCK_SUBSCRIPTION : watched_by
    PRODUCT ||--o{ NOTIFICATION : mentioned_in
    PRODUCT ||--o{ CART_ITEM : referenced_by
    PRODUCT ||--o{ ORDER_ITEM : snapshot_source
    STOCK_SUBSCRIPTION ||--o| NOTIFICATION : produces
    CART ||--o{ CART_ITEM : contains
    ORDER ||--|{ ORDER_ITEM : contains

    USER {
        ObjectId _id
        string name
        string email
        string password
        string role
    }
    PRODUCT {
        ObjectId _id
        string name
        string description
        number price
        string category
        number stock
        boolean isActive
    }
    CART {
        ObjectId _id
        ObjectId user
    }
    CART_ITEM {
        ObjectId product
        number quantity
    }
    ORDER {
        ObjectId _id
        ObjectId user
        number subtotal
        number shippingFee
        number total
        string status
    }
    ORDER_ITEM {
        ObjectId product
        string name
        number price
        number quantity
        number lineTotal
    }
    STOCK_SUBSCRIPTION {
        ObjectId _id
        ObjectId user
        ObjectId product
        string status
        date notifiedAt
    }
    NOTIFICATION {
        ObjectId _id
        ObjectId user
        string type
        ObjectId product
        ObjectId subscription
        boolean isRead
        date readAt
    }
```

### Data dictionary

All collections have `_id`, `createdAt`, and `updatedAt` timestamps.

| Collection | Key fields | Rules |
|---|---|---|
| User | `name`, `email`, `password`, `role` | Email is unique and lowercased; password is hashed and excluded by default; role is `customer` or `admin` |
| Product | `name`, `description`, `price`, `category`, `imageUrl`, `stock`, `isActive` | Category must be `Electronics`, `Clothing`, `Home & Kitchen`, `Books`, `Beauty`, or `Sports & Outdoors`; price and stock cannot be negative; `isActive=false` archives a product |
| Cart | `user`, `items[]` | One cart per user; items embed product references and quantities |
| CartItem | `product`, `quantity` | Stored inside Cart; quantity is an integer greater than or equal to 1 |
| Order | `user`, `items[]`, `shippingAddress`, totals, `status` | Totals and items are server-computed; items snapshot product name and price |
| OrderItem | `product`, `name`, `price`, `quantity`, `lineTotal` | Embedded in Order as purchase-time data |
| StockSubscription | `user`, `product`, `status`, `notifiedAt` | One active subscription per user and product |
| Notification | `user`, `type`, `title`, `message`, `product`, `subscription`, `isRead`, `readAt` | Read state and ownership are enforced per user |

### Embed/reference decisions

| Relationship | Decision | Reason |
|---|---|---|
| Cart to items | Embed items | Items are small and owned entirely by the cart |
| Order to items | Embed snapshots | Order history must survive product renaming and repricing |
| Order to shipping address | Embed | The address belongs to that order only |
| Cart item to Product | Reference | Price and stock must remain current |
| Product to subscriptions | Separate collection | The relationship can grow indefinitely |
| User to notifications | Separate collection | Notifications require independent pagination and filtering |

### Query list

- Find a user by email
- List active products by category
- Search and sort active products
- Find a user's cart
- List a user's paginated orders
- Find an order owned by a user
- Find active stock subscriptions for a product
- List or count a user's unread notifications

### Index plan

| Collection | Index | Purpose |
|---|---|---|
| User | `{ email }` unique | Registration and login |
| Product | `{ name, description }` text | Keyword search |
| Product | `{ category, price }` | Category filter and price sorting |
| Product | `{ isActive, createdAt: -1, _id: -1 }` | Stable active-product pagination |
| Cart | `{ user }` unique | One cart per user |
| Order | `{ user, createdAt: -1, _id: -1 }` | User order history |
| Order | `{ status, createdAt: -1 }` | Admin order filtering |
| StockSubscription | `{ user, product }` unique partial for active status | One active subscription per user and product |
| StockSubscription | `{ product, status }` | Restock fan-out |
| Notification | `{ user, createdAt: -1, _id: -1 }` | Paginated inbox |
| Notification | `{ user, isRead, createdAt: -1 }` | Inbox filtering and unread count |
| Notification | `{ subscription }` unique partial | Idempotent restock notifications |

## Week 2 concepts

### Express 5 async error propagation

If an async route handler throws or its promise rejects, Express 5 forwards that error to error-handling middleware. Controllers can use `async`/`await` directly; a separate async-wrapper helper is not required.

### Centralized error handling

Controllers handle expected outcomes such as a missing product with a `404`. Unexpected errors are forwarded to the final error middleware, which chooses a safe status and response. This avoids repeating error-response logic and prevents internal details from being exposed to clients.

### `lean()` and field projection

`lean()` makes read-only Mongoose queries return plain JavaScript objects instead of full Mongoose documents. Projection selects only the fields needed by a response:

```js
const products = await Product.find({ isActive: true })
  .select('name price category')
  .lean();
```

This can reduce processing and avoid returning unnecessary data. Use it when document methods and change tracking are not needed.

### Schema, model, and document

- **Schema:** Defines a collection's fields, validation, indexes, and methods.
- **Model:** The Mongoose interface compiled from a schema; it queries and writes the collection.
- **Document:** One record created or loaded through a model, with the schema's validation and instance methods.