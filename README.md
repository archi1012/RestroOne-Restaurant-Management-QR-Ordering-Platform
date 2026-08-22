# RestroOne — Multi-Restaurant POS & QR Ordering Platform

A full-stack MERN SaaS for restaurant management with POS, QR ordering, real-time kitchen display, and analytics.

## Tech Stack

| Layer | Tech |
|-------|------|
| Frontend | React (Vite), React Router, Context API, Tailwind CSS |
| Backend | Node.js, Express.js, MongoDB + Mongoose |
| Auth | JWT + bcrypt, RBAC |
| Real-time | Socket.io |
| Charts | Recharts |

## Project Structure

```
/
├── frontend/        # React frontend (Vite)
│   └── src/
│       ├── api/         # Axios instance
│       ├── context/     # AuthContext, CartContext
│       ├── hooks/       # useSocket
│       ├── components/  # Layout, UI components
│       └── pages/       # auth, dashboard, menu, orders, tables, customer, superadmin
└── backend/         # Express backend
    ├── config/      # MongoDB connection
    ├── controllers/ # auth, restaurant, menu, order, table, dashboard
    ├── middleware/  # JWT auth, RBAC, validation
    ├── models/      # User, Restaurant, MenuItem, Order, Table
    ├── routes/      # All API routes
    ├── socket/      # Socket.io setup
    └── utils/       # JWT helpers
```

## User Roles

| Role | Access |
|------|--------|
| `super_admin` | Approve/suspend restaurants, view all |
| `restaurant_admin` | Full restaurant management |
| `staff` | Orders, menu availability, tables |
| `customer` | Browse menu, place orders, track status |

## API Routes

```
POST   /api/auth/register
POST   /api/auth/login
GET    /api/auth/me

GET    /api/restaurants                          (super_admin)
GET    /api/restaurants/:id                      (public)
PUT    /api/restaurants/:id                      (admin)
PATCH  /api/restaurants/:id/approve             (super_admin)
GET    /api/restaurants/:id/staff               (admin)
POST   /api/restaurants/:id/staff               (admin)

GET    /api/restaurants/:id/menu                (public)
POST   /api/restaurants/:id/menu                (admin/staff)
PUT    /api/restaurants/:id/menu/:itemId        (admin/staff)
DELETE /api/restaurants/:id/menu/:itemId        (admin)
PATCH  /api/restaurants/:id/menu/:itemId/toggle (admin/staff)

GET    /api/restaurants/:id/orders              (admin/staff)
POST   /api/restaurants/:id/orders              (authenticated)
PATCH  /api/restaurants/:id/orders/:orderId/status (admin/staff)

GET    /api/restaurants/:id/tables              (public)
POST   /api/restaurants/:id/tables              (admin)
PUT    /api/restaurants/:id/tables/:tableId     (admin/staff)

GET    /api/restaurants/:id/dashboard           (admin)
GET    /api/orders/:orderId                     (customer — own orders)
```

## Quick Start

### 1. Backend

```bash
cd backend
# Edit .env — set MONGO_URI and JWT_SECRET
npm install
npm run dev
```

### 2. Frontend

```bash
cd frontend
# Edit .env if backend runs on a different port
npm install
npm run dev
```

### 3. Create Super Admin (one-time, via MongoDB shell or seed script)

```js
db.users.insertOne({
  name: "Super Admin",
  email: "admin@restroone.com",
  password: "<bcrypt-hashed-password>",
  role: "super_admin",
  isActive: true
})
```

## Environment Variables

### server/.env
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/restroone
JWT_SECRET=change_this_in_production
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
STRIPE_SECRET_KEY=sk_test_...
```

### client/.env
```
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

## Key Features

- **Multi-tenancy** — each restaurant's data is fully isolated via `restaurant` field on all documents + `tenantGuard` middleware
- **QR Ordering** — each table gets a unique QR code linking to `/menu/:restaurantId?table=N`
- **Real-time** — Socket.io rooms per restaurant; kitchen sees new orders instantly, customers track status live
- **Billing** — auto tax calculation, discount support, invoice number generation
- **Analytics** — daily/weekly/monthly revenue charts, top items, order status breakdown
