# ShopSphere: Project Plan

**Project:** ShopSphere, a full-stack e-commerce application
**Duration:** 12 weeks (about 5 study sessions per week; each session is roughly 1.5 to 2 hours)
**Language:** JavaScript only (ES modules, React JSX)
**Learning goal:** Build a complete application with a layered backend in the style **routes → controllers → models (statics)**, with **no `repositories/` folder**, and understand every layer well enough to explain it.

---

## 1. Project overview

ShopSphere lets guests browse a product catalogue, lets customers buy products, lets admins manage the store, and notifies customers when a sold-out product returns.

### Roles

| Role | Can do |
|---|---|
| **Guest** | Browse, search, filter, sort, and view products |
| **Customer** | Everything a guest can, plus register, log in, use a cart, check out, view own orders, subscribe to back-in-stock alerts, read notifications |
| **Admin** | Manage products (create, edit, archive, restock), view all orders, update order status |

### Feature list

| # | Feature | Roles | Priority | Week |
|---|---|---|---|---|
| F1 | Product catalogue and product details | All | Must | 2, 6 |
| F2 | Search, filter, sort, pagination | All | Must | 3, 6 |
| F3 | Registration and login (bcrypt, JWT Bearer) | Guest → Customer | Must | 4, 7 |
| F4 | Role-based authorization (customer / admin) | Customer, Admin | Must | 4 |
| F5 | Validation, security, centralized error handling | System | Must | 2, 5 |
| F6 | Shopping cart (one per user, server-priced) | Customer | Must | 8 |
| F7 | Checkout and order creation (atomic stock) | Customer | Must | 9 |
| F8 | Order history and order details | Customer | Must | 9 |
| F9 | Admin product management (CRUD, archive, restock) | Admin | Must | 10 |
| F10 | Admin order management and status flow | Admin | Must | 10 |
| F11 | Back-in-stock subscriptions ("Notify me") | Customer | Should | 11 |
| F12 | In-app notifications with read / unread | Customer | Should | 11 |
| F13 | Automated tests (backend and frontend) | System | Must | 12 |
| F14 | Deployment, logging, health checks, README | System | Must | 12 |
| F15 | Rate limiting and abuse protection (global, login, per-user) | System | Must | 5, 9, 11 |
| F16 | Performance basics: caching headers, compression, load test | System | Could | 3, 12 |

### Out of scope (extensions only after Week 12)

Online payments, product reviews, wishlist, email or push delivery, Redis-backed rate limiting or caching (the concepts are taught; implementation is an extension), Docker, TypeScript.

---

## 2. Technology stack

| Area | Technology | Why |
|---|---|---|
| Runtime | Node.js | Run JavaScript on the server |
| API | Express | Routes and middleware |
| Database | MongoDB + Mongoose | Document store; schemas, statics, indexes |
| Auth | JWT + bcrypt | Bearer tokens and password hashes |
| Validation | Zod (or Joi) | Server-side request validation |
| Security | Helmet, CORS | Security headers and allowed origins |
| Rate limiting | express-rate-limit | Abuse and brute-force protection |
| Logging | morgan or pino | Request and error logs |
| API docs (optional) | OpenAPI + swagger-ui-express | Documented, testable endpoints |
| Frontend | React + Vite | UI and fast build tooling |
| Styling | Tailwind CSS | Responsive styling |
| Routing | React Router | Client-side navigation |
| HTTP client | Axios | API calls with a shared instance |
| Testing | Vitest, Supertest, React Testing Library | Backend API and component tests |
| Tooling | Git + GitHub | Version control |

---

## 3. Architecture and coding style

```text
React  →  Express app  →  Route  →  Middleware  →  Controller  →  Model static  →  MongoDB
                                  auth / admin     reads req,       all queries
                                  validation       sends res        live here
```

| Layer | Responsibility | Must not |
|---|---|---|
| `routes/` | Map method + path → middleware → controller | Contain queries or logic |
| `middleware/` | Auth, admin check, validation, ObjectId checks, 404, errors | Contain feature logic |
| `controllers/` | Read the request, call statics, send success or not-found responses | Contain raw queries |
| `models/` | Schema, validation, indexes, **statics**, **instance methods** | Touch `req` or `res` |
| `utils/` | `isObject`, `generateToken` | Contain domain logic |

### The "no repositories" style: five rules

1. **Statics take plain values** (`userId`, `productId`, options), never `req`.
2. **Statics return `null` for "not found"**; the controller responds with `404`.
3. **Ownership lives in the query filter**: `findOne({ _id, user: userId })`, so other people's data does not exist for you (prevents IDOR/BOLA).
4. **Use atomic operations** (`$inc`, `findOneAndUpdate`, unique indexes) instead of read, check, write.
5. **Static or instance?** If you already hold the document, use an instance method; otherwise use a static.

### Response format

```json
{ "success": true,  "message": "Products fetched successfully", "data": [] }
{ "success": false, "message": "Product not found" }
```

Never return stack traces, hashes, secrets, or internal details.

---

## 4. Folder structure

```text
shopsphere/
├── backend/
│   ├── src/
│   │   ├── config/        database.js
│   │   ├── routes/        authRoutes, productRoutes, cartRoutes, orderRoutes,
│   │   │                  adminRoutes, stockSubscriptionRoutes, notificationRoutes
│   │   ├── controllers/   (one controller per route file)
│   │   ├── models/        User, Product, Cart, Order, StockSubscription, Notification
│   │   ├── middleware/    authMiddleware, adminMiddleware, validateMiddleware,
│   │   │                  validateObjectId, rateLimiters, notFoundMiddleware, errorMiddleware
│   │   ├── utils/         isObject, generateToken
│   │   ├── scripts/       seedAdmin.js, seedProducts.js
│   │   ├── app.js         Express setup; exports app (does not listen)
│   │   └── server.js      Connect DB, start listening
│   ├── tests/
│   └── .env.example
├── frontend/
│   └── src/
│       ├── components/    layout/ products/ cart/ notifications/ admin/ common/
│       ├── pages/         (see section 7) and pages/admin/
│       ├── services/      api.js + one service per resource
│       ├── context/       AuthContext, CartContext, NotificationContext
│       ├── hooks/  utils/
│       ├── App.jsx  main.jsx
│   └── .env.example
├── .gitignore
└── README.md
```

Create each folder when its week begins.

---

## 5. Database design

### 5.1 Entity relationship diagram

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

### 5.2 Data dictionary

All collections also have `_id`, `createdAt`, and `updatedAt` (Mongoose timestamps).

**User**

| Field | Type | Required | Default | Rules |
|---|---|---|---|---|
| name | String | yes | | Trimmed, max 80 |
| email | String | yes | | Lowercased, trimmed, **unique index** |
| password | String | yes | | bcrypt hash only; `select: false` |
| role | String | no | `customer` | `customer` or `admin`; never client-settable |

**Product**

| Field | Type | Required | Default | Rules |
|---|---|---|---|---|
| name | String | yes | | Trimmed |
| description | String | yes | | |
| price | Number | yes | | ≥ 0 |
| category | String | yes | | One of: `Electronics`, `Clothing`, `Home & Kitchen`, `Books`, `Beauty`, `Sports & Outdoors` |
| imageUrl | String | no | | |
| stock | Number | no | 0 | Integer ≥ 0 |
| isActive | Boolean | no | true | `false` = archived (soft delete) |

**Cart**

| Field | Type | Required | Rules |
|---|---|---|---|
| user | ObjectId → User | yes | **Unique** (one cart per user) |
| items[] | `{ product: ObjectId → Product, quantity: Number }` | no | Quantity integer ≥ 1; no price stored |

**Order**

| Field | Type | Required | Default | Rules |
|---|---|---|---|---|
| user | ObjectId → User | yes | | |
| items[] | `{ product, name, price, quantity, lineTotal }` | yes | | At least one; **snapshot at purchase time** |
| shippingAddress | Embedded (fullName, phone, line1, line2, city, state, postalCode, country) | yes | | Validated server-side |
| subtotal, shippingFee, total | Number | yes / no / yes | fee 0 | Always computed by the server |
| status | String | no | `pending` | `pending`, `processing`, `shipped`, `delivered`, `cancelled` |
| idempotencyKey | String | no | | Optional duplicate-submit protection (Week 9 stretch) |

**StockSubscription** ("tell me when it is back")

| Field | Type | Required | Default | Rules |
|---|---|---|---|---|
| user | ObjectId → User | yes | | |
| product | ObjectId → Product | yes | | Must exist, be active, and be out of stock at subscribe time |
| status | String | no | `active` | `active`, `notified`, `cancelled` |
| notifiedAt | Date | no | | Set when the notification is created |

**Notification**

| Field | Type | Required | Default | Rules |
|---|---|---|---|---|
| user | ObjectId → User | yes | | Owner; every query filters on it |
| type | String | yes | | `back_in_stock`, `order_status` |
| title | String | yes | | Max 120 |
| message | String | yes | | Max 500 |
| product | ObjectId → Product | no | | For linking to the product page |
| subscription | ObjectId → StockSubscription | no | | Unique when present (one notification per subscription) |
| isRead | Boolean | no | false | The read / unread flag |
| readAt | Date | no | | Drives the 90-day cleanup |

### 5.3 Embed or reference decisions

| Relationship | Decision | Reason |
|---|---|---|
| Cart → items | Embed `{product, quantity}` | Small, owned entirely by the cart |
| Order → items | Embed **snapshots** | History must not change when a product is renamed or repriced |
| Order → shippingAddress | Embed | Belongs to the order only |
| Product → subscribers | **Separate collection** | Unbounded growth; each has its own status |
| User → notifications | **Separate collection** | Unbounded; paginated independently |
| Cart item → Product | Reference | Always show the current price and stock |

### 5.4 Index plan

| Collection | Index | Supports |
|---|---|---|
| User | `{email}` unique | Login; blocks duplicate registration under concurrency |
| Product | `{name, description}` text | Keyword search |
| Product | `{category, price}` | Category filter + price range/sort |
| Product | `{isActive, createdAt:-1, _id:-1}` | Default listing with stable pagination |
| Cart | `{user}` unique | One cart per user; fast lookup |
| Order | `{user, createdAt:-1, _id:-1}` | "My orders" |
| Order | `{status, createdAt:-1}` | Admin list filtered by status |
| Order | `{user, idempotencyKey}` unique, partial | Duplicate checkout protection |
| StockSubscription | `{user, product}` unique, partial on `status:'active'` | One active subscription per user and product |
| StockSubscription | `{product, status}` | Restock fan-out |
| StockSubscription | `{user, status, createdAt:-1}` | "My subscriptions" |
| Notification | `{user, createdAt:-1, _id:-1}` | Inbox, newest first |
| Notification | `{user, isRead, createdAt:-1}` | Unread filter and badge count |
| Notification | `{subscription}` unique, partial | Idempotent restock fan-out |
| Notification | `{readAt}` TTL 90 days | Auto-delete old read items |

### 5.5 Model methods (the "statics" you will write)

| Model | Statics | Instance methods |
|---|---|---|
| User | `findByEmailWithPassword` | `comparePassword` |
| Product | `findByCategory`, `reserveStock` | `isInStock` |
| Cart | `findOrCreateForUser` | none |
| Order | `findForUser`, `findOwnedById` | `canTransitionTo` |
| StockSubscription | `subscribe`, `unsubscribe`, `findActiveForUser`, `notifyBackInStock` | `cancel` |
| Notification | `listForUser`, `countUnread`, `markAsRead`, `markAllAsRead`, `deleteOwned` | none |

Reference code for all six models is in the `models/` folder delivered earlier.

### 5.6 Lifecycle and integrity rules

- **Products:** archive (`isActive: false`) once ordered; never hard-delete products that appear in orders.
- **Stock:** a non-negative integer, only reduced through an atomic conditional update (`stock >= quantity`).
- **Checkout:** order creation, stock reservation, and cart clearing happen in one MongoDB transaction where supported (replica set / Atlas).
- **Order status:** `pending → processing → shipped → delivered`; `cancelled` only from `pending` or `processing`.
- **Subscriptions:** `notified` and `cancelled` rows are kept as history; a user may subscribe again later.
- **Notifications:** read ones are removed automatically after 90 days; unread ones are kept.

---

## 6. API specification

| Group | Method | Endpoint | Access | Purpose |
|---|---|---|---|---|
| Health | GET | `/api/health` | Public | Liveness |
| Auth | POST | `/api/auth/register` | Public | Create customer |
| Auth | POST | `/api/auth/login` | Public | Return token |
| Auth | GET | `/api/auth/me` | Auth | Current user |
| Products | GET | `/api/products` | Public | List with `keyword`, `category`, `minPrice`, `maxPrice`, `sort`, `page`, `limit` |
| Products | GET | `/api/products/:id` | Public | Details |
| Products | POST | `/api/products` | Admin | Create |
| Products | PATCH | `/api/products/:id` | Admin | Update, including restock (triggers notifications) |
| Products | DELETE | `/api/products/:id` | Admin | Archive / delete |
| Cart | GET | `/api/cart` | Auth | My cart with current prices |
| Cart | POST | `/api/cart/items` | Auth | Add item |
| Cart | PATCH | `/api/cart/items/:productId` | Auth | Change quantity |
| Cart | DELETE | `/api/cart/items/:productId` | Auth | Remove item |
| Cart | DELETE | `/api/cart` | Auth | Clear cart |
| Orders | POST | `/api/orders` | Auth | Checkout from cart |
| Orders | GET | `/api/orders/my-orders` | Auth | My orders (paginated) |
| Orders | GET | `/api/orders/:id` | Owner or admin | Order details |
| Admin | GET | `/api/admin/orders` | Admin | All orders; filter by `status` |
| Admin | PATCH | `/api/admin/orders/:id/status` | Admin | Change status (validated transition) |
| Stock subs | POST | `/api/stock-subscriptions` | Auth | Body `{productId}`; `201` new, `200` existing, `409` if in stock |
| Stock subs | GET | `/api/stock-subscriptions` | Auth | My active subscriptions |
| Stock subs | DELETE | `/api/stock-subscriptions/:productId` | Auth | Cancel |
| Notifications | GET | `/api/notifications` | Auth | Query `isRead`, `page`, `limit` |
| Notifications | GET | `/api/notifications/unread-count` | Auth | Badge count |
| Notifications | PATCH | `/api/notifications/read-all` | Auth | Mark all read |
| Notifications | PATCH | `/api/notifications/:id/read` | Auth | Mark one read |
| Notifications | DELETE | `/api/notifications/:id` | Auth | Delete one |

**Route order gotcha:** declare `/unread-count` and `/read-all` before `/:id/read`.

**Status codes in use:** 200, 201, 400 (validation), 401 (no/invalid token), 403 (wrong role), 404 (missing or not yours), 409 (conflict), 429 (rate limit), 500 (safe generic error).

**Rate limits:** every endpoint sits behind the global limiter, and sensitive ones have stricter limiters (policy table in section 8.2). A `429` uses the standard error format and includes `Retry-After`.

### The restock flow (the one non-obvious backend flow)

1. Admin sends `PATCH /api/products/:id` with new stock.
2. Controller updates with `returnDocument: 'before'`, then loads the product again.
3. If the product was unavailable before (`!isActive` or `stock === 0`) and is available now, call `StockSubscription.notifyBackInStock(product)`.
4. That static creates one notification per active subscriber (duplicates ignored by the unique index) and marks the subscriptions `notified`.
5. A failure in step 3–4 is logged but does **not** fail the admin's request.

---

## 7. Frontend plan

### 7.1 Pages and routes

| Route | Page | Guard | Backend used |
|---|---|---|---|
| `/` | HomePage (catalogue, search, filters, pagination) | Public | `GET /products` |
| `/products/:id` | ProductPage (details, Add to cart or Notify me) | Public | `GET /products/:id`, cart, stock subscriptions |
| `/login` | LoginPage | Guests only | `POST /auth/login` |
| `/register` | RegisterPage | Guests only | `POST /auth/register` |
| `/cart` | CartPage | Customer | cart endpoints |
| `/checkout` | CheckoutPage (address form, summary) | Customer | `POST /orders` |
| `/orders` | OrdersPage (history) | Customer | `GET /orders/my-orders` |
| `/orders/:id` | OrderDetailPage | Customer | `GET /orders/:id` |
| `/notifications` | NotificationsPage (All / Unread tabs) | Customer | notification endpoints |
| `/admin` | Admin dashboard (counts, links) | Admin | admin endpoints |
| `/admin/products` | Admin product list (filters, archive) | Admin | products |
| `/admin/products/new`, `/admin/products/:id/edit` | ProductFormPage | Admin | `POST`, `PATCH /products` |
| `/admin/orders` | Admin order list (status filter) | Admin | `GET /admin/orders` |
| `/admin/orders/:id` | Admin order detail + status update | Admin | `PATCH /admin/orders/:id/status` |
| `*` | NotFoundPage | Public | none |

### 7.2 Components

| Folder | Components |
|---|---|
| `layout/` | Layout, Header (nav, cart count, notification bell, user menu), Footer |
| `products/` | ProductCard, ProductGrid, ProductFilters, SortSelect, Pagination, StockBadge, **NotifyMeButton** |
| `cart/` | CartItemRow, QuantityStepper, CartSummary |
| `checkout/` | ShippingForm, OrderSummary |
| `orders/` | OrderCard, OrderStatusBadge, OrderItemsTable |
| `notifications/` | NotificationBell (unread badge), NotificationItem (unread styling, click to mark read) |
| `admin/` | AdminSidebar, ProductForm, OrderStatusSelect, StatCard |
| `common/` | Loader, ErrorMessage, EmptyState, ProtectedRoute, AdminRoute, ConfirmDialog, Toast |

### 7.3 State, services, and conventions

| Area | Plan |
|---|---|
| **AuthContext** | `user`, `token`, `login`, `register`, `logout`, `isAdmin`; restores session on load; clears on 401 |
| **CartContext** | Cart contents and item count; refreshes after each cart API call (server owns totals) |
| **NotificationContext** | `unreadCount`; polls `/notifications/unread-count` every 30–60 s; clears the interval on logout; `markRead`, `markAllRead` with optimistic updates |
| **services/api.js** | One Axios instance: base URL from `VITE_API_URL`, auth header interceptor, 401 handler, 429 handler (friendly "try again in N seconds" from `Retry-After`) |
| **services/\*** | `authService`, `productService`, `cartService`, `orderService`, `adminService`, `notificationService`, `stockSubscriptionService` (thin wrappers only) |
| **Every data screen** | Loading state, error state, empty state |
| **Forms** | Controlled inputs, client-side hints; the server is the real validator |
| **Token storage** | Choose and document one strategy (localStorage is simple but XSS-exposed; HttpOnly cookie needs CSRF care) |
| **Responsive** | Mobile first; test at phone and desktop widths |
| **Security** | Render text as text (no `dangerouslySetInnerHTML`); frontend guards are UX only, the backend enforces access |

---

## 8. Backend concepts roadmap

You learn these concepts **inside the features**, not as a separate course. Each one has a place in the schedule (section 9) and an exit check.

### 8.1 Concept map

| # | Concept | Why it matters | Where it appears | Week |
|---|---|---|---|---|
| 1 | Environment validation (fail fast) | A missing secret should stop startup, not break at 3 a.m. | `config/` | 1 |
| 2 | HTTP semantics and idempotent methods | Correct status codes; safe retries | All routes | 1 |
| 3 | Centralized error handling | One place decides what clients see | `errorMiddleware` | 2 |
| 4 | `lean()` and field projection | Smaller, faster reads | Product, order lists | 2 |
| 5 | Pagination (offset vs cursor) and indexing | Lists must stay fast as data grows | Product list, orders, notifications | 3 |
| 6 | HTTP caching and compression | Cheaper repeated catalogue requests | `Cache-Control`/`ETag`, `compression` | 3 |
| 7 | JWT lifecycle and generic login errors | Tokens cannot be "un-issued"; avoid account enumeration | Auth | 4 |
| 8 | Password hashing cost and timing safety | Slow hashes resist cracking | bcrypt, `comparePassword` | 4 |
| 9 | **Rate limiting and brute-force protection** | Stops abuse, scraping, and runaway clients | Global, login, register, per-user limiters | **5**, 9, 11 |
| 10 | Input sanitization: NoSQL injection, parameter pollution | Operators in a JSON body can bypass queries | Validation layer, Mongoose `sanitizeFilter` | 5 |
| 11 | Security headers, CORS, body-size limits, timeouts | Reduces attack surface and resource exhaustion | `app.js` | 5 |
| 12 | Atomic updates and race conditions | Two requests must not corrupt shared state | Cart (`$inc`), stock | 8–9 |
| 13 | Transactions and idempotency keys | All-or-nothing checkout; safe retries | `POST /orders` | 9 |
| 14 | Soft delete and audit logging | Keep history; know who changed what | Product archive, admin actions | 10 |
| 15 | Side-effect isolation and idempotent fan-out | Notifications must not break the main request | Restock hook | 11 |
| 16 | Structured logging and request IDs | Debug production issues | Logger middleware | 12 |
| 17 | Liveness vs readiness, graceful shutdown | Clean deploys and restarts | `/health`, `server.js` | 12 |
| 18 | API documentation (OpenAPI), optional | Self-describing endpoints | Swagger UI | 12 |
| 19 | Basic load testing | See what actually breaks first | `autocannon` against a local server | 12 |
| 20 | Scaling concerns: stateless servers, shared stores (Redis) | Rate limits and caches break when you run two instances | Concept only | After 12 |

### 8.2 Rate limiting in depth

**What it is:** Limiting how many requests a client may make in a time window. The server answers `429 Too Many Requests` once the limit is exceeded.

**Why you need it here**

| Threat or problem | Example in ShopSphere |
|---|---|
| Brute-force password guessing | Thousands of logins against one email |
| Mass account creation | Scripted `POST /auth/register` |
| Scraping | Downloading the whole catalogue repeatedly |
| Buggy clients | A frontend polling loop with no delay |
| Spam and duplicates | Repeated checkout or subscription requests |
| Cost and stability | One noisy client slowing the database for everyone |

**Concepts to understand**

| Term | Meaning |
|---|---|
| Window | The time span being counted (for example 15 minutes) |
| Key | Who is being counted: IP address, user ID, or IP plus email |
| Store | Where counters live: process memory (default) or a shared store such as Redis |
| Algorithms | Fixed window (simple, allows bursts at boundaries), sliding window (smoother), token bucket (allows controlled bursts) |
| Headers | `RateLimit-*` headers tell clients their budget; `Retry-After` says when to try again |
| Fail-open vs fail-closed | What to do if the limiter's store is down (allow traffic, or block it); decide and document |

**Starting policy** (tune after measuring; read all values from environment config):

| Limiter | Applies to | Key | Starting limit | Notes |
|---|---|---|---|---|
| Global | All `/api` routes except `/api/health` | IP | 300 per 15 min | Cheap safety net |
| Login | `POST /auth/login` | IP (combined with email) | 10 failed per 15 min | Count only failures (`skipSuccessfulRequests`) |
| Register | `POST /auth/register` | IP | 5 per hour | Slows bulk account creation |
| Cart writes | `POST`/`PATCH`/`DELETE /cart…` | User ID | 60 per min | Runs after `authMiddleware` |
| Checkout | `POST /orders` | User ID | 5 per min | Pairs with the idempotency key |
| Stock subscriptions | `POST`/`DELETE /stock-subscriptions…` | User ID | 20 per hour | |
| Notification reads | `GET /notifications…` | User ID | 60 per min | Polling every 30–60 s fits comfortably |
| Admin writes | Product writes, `/admin/*` | User ID | 120 per min | Admin tokens can be stolen too |

**Where limiters go in the middleware order**

```text
helmet → cors → compression → body parser (with size limit) → request logger
→ global limiter → route-level IP limiters (login, register)
→ authMiddleware → per-user limiters (cart, checkout, subscriptions, notifications, admin)
→ controller
```

Limiters keyed by **user ID** must come **after** `authMiddleware`, because `req.user` does not exist before it.

**Gotchas to learn**

1. **Reverse proxy:** Behind a proxy or hosting platform, every request appears to come from the proxy's IP unless you configure `app.set('trust proxy', …)` correctly. Wrong settings either block everyone together or let attackers spoof their IP.
2. **IP alone is weak:** Many users share one IP (offices, mobile carriers), and attackers rotate IPs. Email alone lets an attacker lock a victim out. That is why login uses a combined key, plus per-user limits after login.
3. **Memory store:** Counters reset on restart and are not shared between instances. This is fine for learning; shared stores (Redis) come when you scale.
4. **Health checks:** Never rate limit `/api/health`, or your platform's probes can trigger outages.
5. **Consistent error format:** A `429` must use the same `{ success, message }` shape and include `Retry-After`.
6. **Version differences:** Option names in `express-rate-limit` have changed between major versions (for example `max` vs `limit`, and an IPv6-aware key helper). Check the current docs before copying code.

**Reference shape** (a factory plus a few configured limiters; not the whole file):

```js
// middleware/rateLimiters.js
import rateLimit from 'express-rate-limit';

const tooMany = (req, res) =>
  res.status(429).json({ success: false, message: 'Too many requests. Please try again later.' });

export const createLimiter = ({ windowMs, limit, keyGenerator, skipSuccessfulRequests = false }) =>
  rateLimit({
    windowMs,
    limit,
    standardHeaders: true,      // RateLimit-* headers (and Retry-After on rejection)
    legacyHeaders: false,
    skipSuccessfulRequests,
    keyGenerator,               // omit to use the client IP
    handler: tooMany,
  });

export const globalLimiter = createLimiter({ windowMs: 15 * 60 * 1000, limit: 300 });
export const loginLimiter = createLimiter({ windowMs: 15 * 60 * 1000, limit: 10, skipSuccessfulRequests: true });
export const checkoutLimiter = createLimiter({ windowMs: 60 * 1000, limit: 5, keyGenerator: (req) => req.user.id });
```

**Frontend side:** The Axios interceptor should detect `429`, read `Retry-After`, and show "Too many attempts. Try again in N seconds" instead of a generic error.

**How to test it**

- Configure tiny limits through env variables in the test environment.
- Send `limit + 1` requests: the last returns `429`, with `Retry-After` present.
- Confirm a different IP or user is unaffected.
- Confirm successful logins do not consume the failed-login budget.
- Confirm the counter resets after the window (short window or fake timers).

**Self-check questions**

1. Why must per-user limiters sit after authentication?
2. What goes wrong if `trust proxy` is left at the default behind a load balancer?
3. Why does the login limiter use `skipSuccessfulRequests`?
4. What changes when you run two server instances?
5. Should the limiter fail open or closed if Redis is down? Argue both sides.

### 8.3 Deliberately postponed

Redis-backed limiting and caching, background job queues, cursor pagination in production, WebSockets or Server-Sent Events, refresh-token rotation, and API versioning. Learn the concept now; implement only if a real need appears after Week 12.

---

## 9. Week-by-week schedule

Each week ends with a **deliverable**, a **Git commit/tag**, and passing **exit checks**. Do not move on until the checks pass. For each session: learn (15–20 min) → implement (30–45) → test (15–20) → explain without looking (5–10) → commit.

### Phase A: Backend foundation (Weeks 1–5)

#### Week 1: Setup, Express foundation, and database design

**Goal:** A running API skeleton and a written database design.

| Backend | Frontend |
|---|---|
| Check Node/npm; create repo, `backend/` and `frontend/`, `.gitignore`, root README | None this week (optional: read the React docs on components and state) |
| `npm init`, ES modules, install Express and dev tools | |
| `app.js` / `server.js` split; JSON parsing; `GET /api/health`; port from `.env`; `.env.example` | |
| Learn HTTP basics, status codes, middleware order | |
| **Write the DB design:** ER diagram, data dictionary, embed/reference table, query list, index plan (section 5) | |
| **Backend concepts:** validate env variables at startup (fail fast); decide URL versioning (`/api` now, `/api/v1` later); list which HTTP methods are idempotent | |

**Deliverable:** Server starts with an npm script; `/api/health` returns JSON; unknown path returns 404; design docs committed.
**Exit checks:** [ ] Importing `app.js` does not start a listener. [ ] Config comes from env variables. [ ] Design docs are in the README. [ ] The server refuses to start when a required env variable is missing.

#### Week 2: MongoDB, Mongoose, and backend utilities

**Goal:** Products stored in MongoDB, with clean layering and central error handling.

| Backend | Frontend |
|---|---|
| Create the database; `config/database.js`; connect before listening | None |
| `Product` model: validation, timestamps, indexes, `findByCategory` static, `isInStock` instance method | |
| `notFoundMiddleware`, `errorMiddleware`, `validateObjectId` | |
| `productRoutes` + `productController`: list, get one, create, update, delete (admin protection comes in Week 4) | |
| Seed script with 20–30 sample products | |
| **Backend concepts:** Express 5 async error propagation, `lean()` and field projection, why error handling is centralized | |

**Deliverable:** Product CRUD working through route → controller → model.
**Exit checks:** [ ] Routes contain no queries. [ ] Invalid data and invalid IDs return clean errors. [ ] You can trace a request across all layers. [ ] You can explain schema vs model vs document.

#### Week 3: Product search, filtering, sorting, pagination

**Goal:** A catalogue API that scales.

| Backend | Frontend |
|---|---|
| `keyword` (text index), `category`, `minPrice`/`maxPrice`, `sort` (`price_asc`, `price_desc`, `newest`) | None |
| `page` + `limit` with a hard cap; stable sort with `_id` tie-breaker | |
| Pagination metadata (`total`, `page`, `pages`) | |
| Query parameter validation; add indexes; check with `explain()` | |
| Exclude archived products from public lists | |
| **Backend concepts:** offset vs cursor pagination (know the trade-off), `explain()`, HTTP caching headers (`Cache-Control`, `ETag`) on the public catalogue, response compression | |

**Deliverable:** Combined filters and pagination work.
**Exit checks:** [ ] Filters combine. [ ] Limit is capped. [ ] Queries use an index. [ ] Invalid params return 400. [ ] You can say when cursor pagination beats offset.

#### Week 4: Authentication and authorization

**Goal:** Secure identity and roles.

| Backend | Frontend |
|---|---|
| `User` model: unique normalized email, bcrypt hook, `comparePassword`, `findByEmailWithPassword` | None |
| `register` and `login`; `generateToken` (secret from env, expiry) | |
| `authMiddleware` (parse `Authorization: Bearer`), `adminMiddleware` | |
| `GET /auth/me`; protect product write routes with admin | |
| `seedAdmin.js` script (public signup can never create an admin) | |
| **Backend concepts:** JWT expiry and why tokens cannot be "un-issued"; identical error for wrong email and wrong password (no account enumeration); bcrypt cost factor | |

**Deliverable:** Register, login, protected routes, admin-only product writes.
**Exit checks:** [x] Hash stored, never plain text. [x] Duplicate email rejected (index-backed). [x] Missing, malformed, invalid, expired token → 401. [x] Customer on admin route → 403. [x] Secrets not committed.

#### Week 5: Validation and security hardening

**Goal:** Nothing malformed or unauthorized gets into controllers.

| Backend | Frontend |
|---|---|
| Zod/Joi schemas; reusable `validateMiddleware` for register, login, product write, query params | None |
| Allow-list fields (no mass assignment); reject unknown fields | |
| CORS for the frontend origin; Helmet; request-size limit | |
| **Rate limiting (section 8.2):** global limiter plus stricter login and register limiters; configure `trust proxy`; `429` in the standard error format with `Retry-After`; limits read from env; `/api/health` excluded | |
| Brute-force protection: count failed logins per IP and email, skip successful requests | |
| NoSQL injection defence: validate that inputs are strings or numbers, enable Mongoose `sanitizeFilter`, check HTTP parameter pollution | |
| Request timeouts and body-size limits | |
| Review every endpoint for authorization and ownership | |
| Learn OWASP basics: IDOR/BOLA, NoSQL injection, mass assignment | |

**Deliverable:** Hardened API with a written security checklist.
**Exit checks:** [ ] Invalid bodies rejected before controllers. [ ] Clients cannot set role or protected fields. [ ] Repeated failed logins hit 429 with `Retry-After`. [ ] One client's attempts do not block another client. [ ] `/api/health` is never limited. [ ] A login body like `{ "email": { "$gt": "" } }` is rejected. [ ] Production errors expose no internals.

### Phase B: Frontend (Weeks 6–7)

#### Week 6: Frontend foundation and catalogue

**Goal:** A real catalogue UI backed by the API.

| Backend | Frontend |
|---|---|
| Fix any API gaps found while integrating | Vite + React + Tailwind + React Router |
| Enable CORS for the dev origin | Layout: Header, Footer, Layout |
| | `services/api.js` (Axios instance, base URL from env) and `productService` |
| | ProductCard, ProductGrid, StockBadge, ProductFilters, SortSelect, Pagination |
| | HomePage (search, filters, sort, pagination wired to the API) |
| | ProductPage (details); Loader, ErrorMessage, EmptyState |

**Deliverable:** Browsable, searchable, paginated catalogue from the database.
**Exit checks:** [ ] Nothing hardcoded. [ ] Loading, error, and empty states visible. [ ] Layout works at mobile and desktop widths. [ ] Product details use the correct ID.

#### Week 7: Frontend authentication

**Goal:** Users can sign in and see role-appropriate screens.

| Backend | Frontend |
|---|---|
| Add token-expiry handling tests; confirm `/auth/me` | `AuthContext` (login, register, logout, session restore) |
| | LoginPage, RegisterPage with controlled forms and server error display |
| | Axios interceptor: attach Bearer token; handle 401 by logging out; show a friendly message on 429 |
| | `ProtectedRoute` and `AdminRoute`; header changes by auth state |
| | Document the token-storage strategy in the README |

**Deliverable:** Register, login, logout, guarded routes.
**Exit checks:** [ ] State shared app-wide. [ ] Logout clears the session. [ ] Protected pages redirect guests. [ ] Admin pages blocked for customers (and the backend still rejects them directly).

### Phase C: Core commerce (Weeks 8–10)

#### Week 8: Shopping cart

**Goal:** A server-owned cart.

| Backend | Frontend |
|---|---|
| `Cart` model: unique `user`, items, `findOrCreateForUser` | `CartContext`, `cartService` |
| `cartRoutes`/`cartController`: get, add, update quantity, remove, clear | Add-to-cart on ProductCard and ProductPage (disabled when out of stock) |
| Validate product exists, is active, quantity is a positive integer, and does not exceed stock | CartPage: CartItemRow, QuantityStepper, CartSummary |
| Server computes totals from current prices | Header cart count; empty-cart state; error toasts |
| **Backend concepts:** atomic array updates (`$inc` with the positional operator) vs read-modify-write; per-user limiter on cart writes (after `authMiddleware`) | |

**Deliverable:** Persistent cart that survives re-login.
**Exit checks:** [ ] Users see only their own cart. [ ] Inactive or missing products rejected. [ ] Totals come from the server. [ ] UI reflects each successful API update.

#### Week 9: Checkout and orders

**Goal:** Reliable order creation with correct stock.

| Backend | Frontend |
|---|---|
| `Order` model with embedded item snapshots, derived totals, `canTransitionTo` | CheckoutPage: ShippingForm, OrderSummary |
| `Product.reserveStock` (atomic `stock >= qty` decrement) | Order success screen |
| `POST /orders`: re-fetch prices and stock, create the order, reserve stock, clear cart, all in one transaction | OrdersPage (history), OrderDetailPage |
| `GET /orders/my-orders` (paginated), `GET /orders/:id` with ownership check | OrderStatusBadge, OrderCard |
| Concurrency test: two buyers, one last unit | Handle "out of stock at checkout" errors gracefully |
| *Stretch:* idempotency key for duplicate submissions | |
| **Backend concepts:** transactions, race conditions, idempotency; strict per-user limiter on `POST /orders` | |

**Deliverable:** Place an order and see it in history.
**Exit checks:** [ ] Browser-sent prices ignored. [ ] Stock never negative. [ ] Failed checkout leaves no partial order. [ ] Cart cleared only on success. [ ] Another user's order returns 404. [ ] You can explain the race condition and your fix.

#### Week 10: Admin features

**Goal:** Admins run the store.

| Backend | Frontend |
|---|---|
| Admin order list with `status` filter and pagination | AdminSidebar; admin dashboard with StatCards |
| `PATCH /admin/orders/:id/status` using `canTransitionTo` | Admin product list (search, archive action with ConfirmDialog) |
| Product archive policy (soft delete when ordered) | ProductForm for create and edit (validation errors shown) |
| Restock via `PATCH /products/:id` | Admin order list and detail; OrderStatusSelect showing only valid next statuses |
| Verify every admin route with a customer token | |
| **Backend concepts:** audit logging of admin actions (who, what, when) as structured log lines; soft vs hard delete; limiter on admin writes | |

**Deliverable:** Full admin product and order management.
**Exit checks:** [ ] Only admins can manage. [ ] Invalid status jumps rejected. [ ] Archived products disappear from the public catalogue but remain in old orders.

### Phase D: Notifications, quality, and release (Weeks 11–12)

#### Week 11: Back-in-stock notifications and the inbox

**Goal:** Customers are told when a sold-out product returns, with read / unread tracking.

| Backend | Frontend |
|---|---|
| `StockSubscription` and `Notification` models with the indexes from section 5.4 | `stockSubscriptionService`, `notificationService` |
| Subscribe, list, and cancel endpoints (`201` / `200` / `409` rules) | **NotifyMeButton** (shown when `stock === 0`; guests sent to login) |
| `updateProduct` hook: detect unavailable → available, call `notifyBackInStock`, never fail the admin request | `NotificationContext` with polling and cleanup |
| Notification endpoints: list (`isRead` filter), unread count, mark one read, mark all read, delete | NotificationBell badge (hidden at 0, `9+` above 9) |
| Ownership in every query (404 for others' data) | NotificationsPage: All / Unread tabs, unread styling, mark-all-read |
| *Stretch:* create an `order_status` notification when an admin changes an order's status | Optimistic mark-read with rollback on failure |
| **Backend concepts:** side-effect isolation (the admin request must not fail because of notifications), idempotent fan-out, why very large fan-outs move to a background queue; limiters on subscribe and notification routes (polling must still fit under them) | Handle `429` gracefully in the polling loop (back off, do not spam retries) |

**Deliverable:** Subscribe on a sold-out product, restock as admin, see an unread notification, mark it read.
**Exit checks:** [ ] Only the unavailable → available transition notifies. [ ] One notification per subscriber per restock. [ ] Marking read is idempotent. [ ] User B cannot touch User A's notification. [ ] Logout stops polling.

#### Week 12: Testing, production readiness, and deployment

**Goal:** A tested, documented, deployed application.

| Backend | Frontend |
|---|---|
| **Tests (Vitest + Supertest, test database):** schema validation, statics, register/login, token failures, customer/admin authorization, product CRUD, search and pagination, cart rules, checkout totals and stock, order ownership, restock fan-out, notification ownership and read state, rate limiting (429, headers, per-user isolation), error middleware | **Tests (Vitest + RTL):** ProductCard, loading/error states, login validation, protected routes, cart quantity updates, empty cart, checkout validation, NotificationBell, NotifyMeButton |
| Request logging with request ID; central error logging without secrets | Production build script; env-based API URL |
| **Backend concepts:** structured logging, liveness vs readiness checks, graceful shutdown, optional OpenAPI docs, basic load test (`autocannon`) to watch the limiter and index usage | |
| Health checks; graceful shutdown; request-size limits | Final responsive and accessibility pass |
| Production env review; production CORS; deploy backend and database | Deploy frontend; test against the live backend |
| README: setup, env vars, API routes, architecture, deployment | |

**Deliverable:** Live application and a complete README.
**Exit checks:** [ ] Manual end-to-end run passes (checklist below). [ ] No secrets in the repository. [ ] Authentication works in production. [ ] Customer/admin permissions hold in production. [ ] Rate limiting sees real client IPs behind the production proxy.

---

## 10. Manual end-to-end checklist (Week 12)

- [ ] Register a customer and log in
- [ ] Browse, search, filter, sort, paginate
- [ ] Add to cart; change quantities; remove items
- [ ] Check out; see the order in history
- [ ] Try to open another user's order (expect 404)
- [ ] Try admin APIs with a customer token (expect 403)
- [ ] Log in as admin; create, edit, archive a product
- [ ] Update an order's status through valid and invalid transitions
- [ ] Subscribe to a sold-out product; restock it as admin; see the unread notification; mark it read
- [ ] Send invalid data and simulate a server failure; check the messages are safe
- [ ] Hammer the login endpoint: confirm `429` with `Retry-After`, then recovery after the window

---

## 11. Risk register

| Risk | Where | Mitigation |
|---|---|---|
| Overselling the last unit | Week 9 | Atomic conditional `$inc` and a transaction; concurrency test |
| Transactions unsupported on a standalone local MongoDB | Week 9 | Use a replica set or Atlas; test in that environment |
| IDOR / BOLA | Weeks 8–11 | Ownership in every query filter; tests for cross-user access |
| Mass assignment (role, status, isRead) | Weeks 4–5 | Allow-listed validation schemas |
| Duplicate notifications | Week 11 | Unique index on `notification.subscription` |
| Brute-force logins | Weeks 4–5 | Failed-login limiter, generic error messages, strong hashing |
| Limiter sees the proxy's IP, not the client's | Weeks 5, 12 | Correct `trust proxy`; verify in production with real requests |
| In-memory limiter resets on restart / not shared | Week 12+ | Accept for learning; use a shared store (Redis) if you scale out |
| Polling plus limiter causes a 429 storm | Week 11 | Poll every 30–60 s; limits sized for it; client backs off on 429 |
| Scope creep | All | Out-of-scope list in section 1; add features only after Week 12 |
| Falling behind | All | Features marked "Should" (F11, F12) are the first to trim; core commerce comes first |

## 12. Definition of done (every feature)

- [ ] I can explain what it does and why each piece sits in its folder.
- [ ] The success path works.
- [ ] At least one failure case is tested.
- [ ] Authorization and data ownership are considered.
- [ ] Abuse and performance are considered (rate limit, pagination, index).
- [ ] It is committed to Git.

## 13. Progress tracker

- [x] Week 1: Setup, Express foundation, DB design
- [ ] Week 2: MongoDB, Mongoose, utilities, product CRUD
- [x] Week 3: Search, filters, sorting, pagination
- [x] Week 4: Authentication and authorization
- [ ] Week 5: Validation and security
- [ ] Week 6: Frontend foundation and catalogue
- [ ] Week 7: Frontend authentication
- [ ] Week 8: Shopping cart (backend + frontend)
- [ ] Week 9: Checkout and orders (backend + frontend)
- [ ] Week 10: Admin features (backend + frontend)
- [ ] Week 11: Notifications (backend + frontend)
- [ ] Week 12: Testing, deployment, README

**Start with Week 1.**
