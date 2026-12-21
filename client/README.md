# Village Grocery: Frontend (Batches 6 and 7)

## What was built
The React client for the village grocery ordering platform, covering the foundation and authentication:

- Vite + React project setup with a green, mobile-friendly theme
- Axios API client that attaches the JWT and handles expired tokens
- Auth context (login, register, logout, session restore on refresh)
- Role-based routing for **customers (villagers)** and **store owners**
- Login page and a Register page with a villager / store-owner toggle
- Placeholder pages for the screens coming in later batches (stores, cart, orders, store dashboard, products)

## Tech used
- React 18, Vite 5
- React Router v6 (routing and protected routes)
- Axios (HTTP client)
- react-hot-toast (notifications)
- Plain CSS (`src/index.css`)

## Project structure
```
client/
├── index.html
├── package.json
├── vite.config.js
├── .env.example
└── src/
    ├── main.jsx               # entry: Router + AuthProvider + Toaster
    ├── App.jsx                # navbar, ProtectedRoute, GuestRoute, routes
    ├── api.js                 # Axios instance + interceptors
    ├── index.css              # global styles
    ├── context/
    │   └── AuthContext.jsx    # user/store state, login/register/logout
    └── pages/
        ├── Login.jsx
        └── Register.jsx
```

## Technical workflow
1. **Startup:** `AuthProvider` checks `localStorage` for a token (`vg_token`). If found, it calls `GET /api/auth/me` to restore the user (and the store, for store owners). `loading` stays true until this finishes, so protected routes don't flash the login page.
2. **Login / Register:** the page calls `login()` or `register()` from the context, which POSTs to `/api/auth/login` or `/api/auth/register`. The returned token is saved in `localStorage` and the user is stored in context.
3. **Requests:** the Axios request interceptor adds `Authorization: Bearer <token>` to every call. If a logged-in request returns 401, the response interceptor clears the token and fires an `auth:logout` event, which the context listens for.
4. **Routing:** `ProtectedRoute` requires login (and optionally a role). Wrong-role users are redirected to their own home (`/stores` for customers, `/store/dashboard` for stores). After login, users return to the page they originally tried to open.
5. **Register form:** sends village and address for customers, or store name, village and address for store owners. The backend creates the Store document for store accounts.

## Run it
The backend must be running first (default `http://localhost:5000`).

```bash
npm install
npm run dev
```
Open http://localhost:5173

If your API is elsewhere, copy `.env.example` to `.env` and set `VITE_API_URL`.
The backend's `CLIENT_URL` must be `http://localhost:5173` to allow CORS.

## Coming next
Browse stores page, store products page, cart context, checkout, customer orders, and the store dashboard, products manager and orders manager.
