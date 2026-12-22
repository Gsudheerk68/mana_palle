# Mana Palle Mart

Mana Palle  Mart is a full-stack grocery ordering application that connects customers with nearby village and town grocery stores. Customers can discover stores, browse products, add items to a cart, place cash-on-delivery orders, and track order progress. Store owners can manage their store profile and catalogue, receive customer orders, and update each order as it is processed.

The application is designed around two roles: **customer** and **store owner**.

live application demonstration link: https://manapallemart.netlify.app

## Deployement:
    Frontend:Netlify
    Backend:Render

## Features and functionality

### Customer
- Register and sign in as a customer.
- Browse grocery stores and filter by store name, village/town, and open status.
- View a store's available products, categories, prices, units, and stock.
- Add products to a persistent cart and adjust quantities.
- Checkout with delivery name, phone number, village, and address.
- Place orders using Cash on Delivery (COD).
- View previous orders, open an order's details, and follow its status history.
- Cancel an order while it is still in the `placed` state.

### Store owner
- Register a store-owner account and create its store profile.
- View a store dashboard with order counts, today's orders, delivered orders, revenue from delivered orders, product count, and low-stock products.
- Open or close the store to control whether customers can place orders.
- Update store information.
- Create, edit, and delete products; manage category, price, unit, stock, image URL, and customer visibility.
- View incoming orders and customer/delivery information.
- Accept or reject new orders, ship accepted orders, and mark shipped orders as delivered.
- Provide a rejection reason; rejected/cancelled orders return their reserved quantities to stock.

### Order and inventory rules
- An order can contain products from **one store only**.
- The API validates product existence, availability, stock, and quantity before creating an order.
- Stock is reserved when an order is placed. If reservation or order creation fails, reserved quantities are restored.
- Stock is also restored when an eligible order is rejected by the store or cancelled by the customer.
- Order status history records status changes and notes.
- Customers can access their own orders; store owners can access orders belonging to their own store.

## Technologies used

| Layer | Technologies |
| Frontend | React 18, Vite, React Router, Axios, React Hot Toast, HTML, CSS, JavaScript |
| Backend | Node.js, Express.js |
| Database / ODM | MongoDB, Mongoose |
| Authentication / security | JSON Web Token (JWT), bcryptjs, role-based authorization |
| Development | npm, Nodemon, dotenv, Git (if used in your workflow) |

## Application architecture

Village Mart uses a client-server architecture. The React single-page application communicates with the Express REST API over HTTP. The API validates requests, applies authentication and role checks, runs business logic in controllers, and reads/writes MongoDB documents through Mongoose models.

```text
mana_palle/
├── client/
│   └── src/
│       ├── components/       # StoreCard, ProductCard, StatCard, forms, modals, badges
│       ├── context/          # Authentication and cart state
│       ├── pages/            # Customer pages and store-owner pages
│       ├── utils/            # Formatting helpers
│       ├── api.js            # Axios API client
│       ├── App.jsx           # Routes and role-aware navigation
│       └── main.jsx
└── server/
    ├── config/               # MongoDB connection
    ├── controllers/          # Auth, stores, products, orders, dashboard logic
    ├── middleware/           # JWT authentication and error handling
    ├── models/               # User, Store, Product, Order schemas
    ├── routes/               # REST API route definitions
    ├── utils/                # Async handler and JWT helpers
    └── server.js             # Express app entry point
```

### Main data models
- **User:** name, email, phone, hashed password, role, and customer delivery details (village/address).
- **Store:** owner reference, name, description, village, address, contact details, image, and open/closed state. A user can own one store.
- **Product:** store reference, name, description, category, price, unit, stock, image, and availability.
- **Order:** customer and store references, item snapshots (product/name/price/unit/quantity), total, delivery details, COD payment method, current status, and status history.

### API route groups
All endpoints are served under `/api`.

| Route group | Purpose |
|---|---|
| `/api/auth` | Register, login, restore current session (`/me`), and update profile |
| `/api/stores` | Browse/search stores, view a store, and get/update the signed-in store owner's store |
| `/api/products` | Browse store products and create/read/update/delete products for the owner's store |
| `/api/orders` | Place orders, list customer/store orders, view order details, cancel, accept, reject, ship, and deliver |
| `/api/dashboard` | Store dashboard summary and inventory/order metrics |

## Setup and installation

### Prerequisites
- Node.js (18 or later recommended) and npm.
- A MongoDB database, either a local MongoDB instance or a MongoDB Atlas cluster.

### 1. Get the project

```bash
git clone <your-repository-url>
cd village-groceries
```

Or extract the project archive and open the `village-groceries` directory.

### 2. Configure the backend

```bash
cd server
npm install
```

Create a `.env` file inside `server/` (do not commit this file):

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

- `MONGO_URI`: MongoDB connection string.
- `JWT_SECRET`: a private, long random secret used to sign tokens.
- `CLIENT_URL`: the frontend origin allowed by the backend CORS configuration. Change it if Vite uses a different port.

### 3. Configure the frontend

Open a second terminal:

```bash
cd client
npm install
```

Create `client/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

The frontend reads this value to build API requests. Restart the Vite development server after changing environment variables.

## Running the application

Start the backend in one terminal:

```bash
cd server
npm run dev
```

Start the frontend in another terminal:

```bash
cd client
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`). The backend API runs on `http://localhost:5000`; visiting its root route should return `Village Grocery API is running`.

For a production frontend build:

```bash
cd client
npm run build
npm run preview
```
## screenshots
![login_page](docs/screenshots/login_page.png)

![stores](docs/screenshots/stores.png)

![customer_products](docs/screenshots/customer_products.png)

![customer_cart](docs/screenshots/cart.png)

![my_orders](docs/screenshots/myorders.png)

![store_dashboard](docs/screenshots/store_dashboard.png)

![store_profile](docs/screenshots/store_profile.png)

![store_products](docs/screenshots/store_products.png)

![stores_incomingorders](docs/screenshots/stores_incomingOrders.png)



## AI-assisted development experience — CodeZero

CodeZero (AI coding agent) was used as a development assistant during the implementation of Village Mart. I used it to accelerate repetitive implementation work, generate and refine connected frontend/backend pieces, and help structure the application. I reviewed and integrated the generated code into the project rather than treating generated output as a substitute for understanding or testing the application.

### Specific CodeZero-assisted tasks

1. **Authentication and authorization backend:** used CodeZero to help implement registration/login flows, JWT token generation, password hashing with bcrypt, and authentication middleware that identifies the signed-in user and restricts protected routes by role (`customer` or `store`).
2. **MongoDB data schemas:** used CodeZero to create and refine the Mongoose schemas for users, stores, products, and orders, including references, validation rules, enums, timestamps, and order status history.
3. **Order-management API:** used CodeZero to build the order API flow for placing customer orders and allowing store owners to list and view their store's orders, accept/reject orders, ship them, and mark them delivered. The implementation also handles single-store-per-order validation and stock reservation/restoration rules.
4. **Store dashboard UI:** used CodeZero to create the store-owner dashboard interface, including summary statistic cards, order counts, revenue/product metrics, low-stock information, and the open/close store control.
5. **Reusable product-card component:** used CodeZero to create the product card UI, displaying category, name, description, price/unit, stock state, and quantity/add-to-cart controls with disabled states when products are unavailable or the store is closed.

CodeZero helped speed up scaffolding and implementation, while I worked with the resulting code, connected the components to the API, checked the user flows, and used the application structure to understand how the frontend, backend, authentication, and database fit together.

## Notes

- Payment support in the current implementation is **Cash on Delivery (COD)**; an online payment gateway is not included.
- Product images are stored as image URLs in the product model; the project does not include an image-upload service in the inspected source.
