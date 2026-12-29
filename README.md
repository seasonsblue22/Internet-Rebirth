# NexaStore

A clean, full-stack electronics storefront built as the working baseline for the Internet Rebirth technical event. NexaStore includes a responsive React shop, a REST API, JWT authentication, persistent carts, server-priced orders, and protected administrator tools.

## Technology

- **Frontend:** React 18, Vite, JavaScript, Tailwind CSS, React Router, Axios, Context API, Lucide React
- **Backend:** Node.js, Express, Mongoose, Zod, JWT, bcryptjs
- **Database:** MongoDB Community Server or MongoDB Atlas

## Repository structure

```text
client/
  src/components/    Shared layout, guards, and product cards
  src/context/       Authentication and cart state
  src/pages/         Store, account, checkout, orders, and admin pages
  src/services/      Axios API client
  src/styles.css     Responsive design system
server/
  src/config/        MongoDB connection
  src/controllers/   API business logic
  src/middleware/    Authentication and errors
  src/models/        Mongoose schemas
  src/routes/        REST API routes
  src/scripts/       Product seed and development admin setup
  src/utils/         Shared helpers
```

## Requirements

- Node.js 20 or newer and npm
- MongoDB 6 or newer, running locally or available through MongoDB Atlas

## Install and configure

From the repository root:

```bash
npm install
npm install --prefix server
npm install --prefix client
```

Copy the example environment files and set values for your environment:

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

On Windows PowerShell, use `Copy-Item server/.env.example server/.env` and `Copy-Item client/.env.example client/.env`.

Set these values in `server/.env`:

| Variable | Purpose |
| --- | --- |
| `PORT` | API port (default `5000`) |
| `MONGO_URI` | MongoDB connection string, for example `mongodb://127.0.0.1:27017/nexastore` |
| `JWT_SECRET` | A private random string of at least 32 characters |
| `CLIENT_URL` | Frontend origin allowed by CORS (default `http://localhost:5173`) |

Set `VITE_API_URL` in `client/.env` to the API base URL, normally `http://localhost:5000/api`.

Do not commit `.env` files or production secrets. The provided `.gitignore` excludes local environment files.

## Database and sample data

Start your local MongoDB service or create an Atlas cluster and put its connection string into `MONGO_URI`. Atlas users should allow network access from their development machine and URL-encode special characters in the database user's password.

Seed five categories and fifteen sample products:

```bash
npm run seed
```

The seed script replaces the product collection with its sample catalogue and upserts the five sample categories. Product images use Unsplash image URLs and need an internet connection in the browser.

## Development admin account

Create or update an administrator account in your development database with credentials you choose:

```bash
npm run admin:create -- "Store Admin" admin@example.com "choose-a-long-unique-password"
```

Use a password of at least 12 characters. This script refuses to run when `NODE_ENV=production`; it does not contain a default account or credentials. New public registrations always receive the regular user role.

## Run the application

With MongoDB running and both environment files set:

```bash
npm run dev
```

The Vite storefront is at `http://localhost:5173`; the API listens at `http://localhost:5000`. Run each process separately if preferred:

```bash
npm run dev --prefix server
npm run dev --prefix client
```

Create a production frontend bundle with `npm run build`. Run the API in production with `npm start --prefix server` after setting production environment variables.

## API

All routes are prefixed with `/api`. Successful responses use `{ "success": true, "data": ... }`; errors use `{ "success": false, "message": "..." }`. Authenticated routes accept `Authorization: Bearer <token>`.

| Method | Path | Access | Description |
| --- | --- | --- | --- |
| GET | `/health` | Public | API health check |
| POST | `/auth/register` | Public | Create a user account (name, email, password) |
| POST | `/auth/login` | Public | Sign in and receive a JWT |
| GET | `/auth/me` | User | Current account |
| GET | `/categories` | Public | List categories |
| GET | `/products` | Public | List products; optional `search`, `category`, `sort`, `featured`, `limit` |
| GET | `/products/:id` | Public | Product and related products |
| GET | `/cart` | User | Read the signed-in user's cart |
| POST | `/cart/items` | User | Add `{ productId, quantity }` |
| PUT | `/cart/items/:productId` | User | Set `{ quantity }` |
| DELETE | `/cart/items/:productId` | User | Remove a cart item |
| POST | `/orders` | User | Place order with `{ shippingAddress }` |
| GET | `/orders` | User | List own orders |
| GET | `/orders/:id` | Owner or admin | View an order |
| GET | `/admin/dashboard` | Admin | Product, order, user, and revenue totals |
| GET | `/admin/orders` | Admin | List recent orders |
| PATCH | `/admin/orders/:id/status` | Admin | Set a valid order status |
| POST | `/admin/products` | Admin | Create a product |
| PUT | `/admin/products/:id` | Admin | Update a product |
| DELETE | `/admin/products/:id` | Admin | Delete a product |

Checkout ignores client totals and prices: it reads current product prices, reserves available stock atomically, creates the order, and empties the cart. It uses a MongoDB transaction when available and a stock-reservation rollback flow on standalone local MongoDB. The payment step is simulated and does not collect card details. Cancelling an order from the admin view returns its items to stock.

## Implemented workflows

- Browse featured products, categories, searchable catalogue, product details, and related items.
- Register, sign in, sign out, and restore a valid session after refresh.
- Persist a signed-in user's cart in MongoDB; update quantities within stock limits.
- Check out with validated shipping details and simulated payment; server validates stock and calculates the total.
- Review customer orders, details, and status.
- Access a role-protected admin dashboard, manage products, review orders, and update order status.

## Verification

The source is organized for local execution. A successful build and end-to-end database workflow require installed npm packages and an available MongoDB instance. The original workspace had no application files; dependency installation in the current environment did not complete, so a production build and live MongoDB checkout could not be verified here.
