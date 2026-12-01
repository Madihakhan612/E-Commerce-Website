# ShopEase

ShopEase is a responsive e-commerce demo with a PostgreSQL-backed catalog, persistent signed-in carts, and cash-on-delivery checkout. It does not collect payments, send email, or dispatch real orders.

## Features and stack

- **Storefront:** React, Vite, Tailwind CSS, React Router, Axios, Lucide; search, category and price filters, sorting, product ratings and availability.
- **Customer:** registration, login, cart, shipping form, order history and status. Sign in to add products to a cart.
- **Admin:** live dashboard, product/category management, image uploads, order status updates, user details and searchable lists. Delivered order value is a demo metric, not verified cash receipts.
- **API and security:** Express, PostgreSQL, JWT in HttpOnly cookies, bcryptjs, Helmet, origin checks, rate limits, Zod and parameterized SQL. Orders use a transaction and row locks to prevent overselling; prices are stored in cents and snapshotted at checkout.
- **Contact and newsletter:** submissions are stored in PostgreSQL; no email service is configured.

## Structure

```text
frontend/     Vite app, React pages, design system and bundled product photos
backend/      Express entry point, routes, controllers, middleware, DB config,
              upload storage, admin utility and integration tests
database/     Schema and sample catalog
```

## Local setup on Windows (PowerShell)

Install Node.js 22.12+ with npm and PostgreSQL 16 or later using the official Windows installers. Keep the PostgreSQL command-line tools selected. Open PowerShell in the unzipped `ShopEase` folder. If `psql` isn't on PATH, add the installed version's `bin` directory for this terminal (example for PostgreSQL 17):

```powershell
$env:Path += ';C:\Program Files\PostgreSQL\17\bin'
psql --version
node --version
```

### 1. Create a database and a non-superuser login

```powershell
psql -h localhost -U postgres -d postgres
```

At the `psql` prompt, run the following. `\password` prompts without putting the password in the command history. For easy URL configuration use a long randomly generated alphanumeric password, or percent-encode reserved URL characters later.

```sql
CREATE ROLE shopease_app LOGIN;
\password shopease_app
CREATE DATABASE ecommerce_db OWNER shopease_app;
\q
```

Back in PowerShell, from the project root:

```powershell
psql -h localhost -U shopease_app -d ecommerce_db -v ON_ERROR_STOP=1 -f .\database\database.sql
```

Run the seed file once on a fresh database.

### 2. Configure and launch the API

```powershell
Set-Location .\backend
Copy-Item .env.example .env
npm.cmd ci
node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"
notepad .env
```

In `.env`, replace `REPLACE_ME` with your database password (URL-encoded if necessary) and set `JWT_SECRET` to the generated value. Leave `CLIENT_ORIGIN=http://localhost:5173`, `PORT=4000` and `NODE_ENV=development`. Save and close Notepad. Do not commit `.env` or reuse the JWT secret elsewhere.

```powershell
npm.cmd run dev
```

### 3. Run the storefront

From the project root in a second terminal:

```powershell
Set-Location .\frontend
npm.cmd ci
npm.cmd run dev
```

Open `http://localhost:5173`. Keep the hostname `localhost` consistent. Vite forwards API and upload requests to port 4000. Use `npm.cmd run build` in `frontend` for a production bundle.

### 4. Create an admin securely

Open another PowerShell in the backend folder. Enter a unique admin email and use a unique password (at least 12 characters, at most 72 UTF-8 bytes). The utility receives the password via stdin, not command-line arguments. For this PowerShell example use an ASCII password.

```powershell
$adminEmail = Read-Host 'Admin email'
$securePassword = Read-Host 'Admin password' -AsSecureString
$ptr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($securePassword)
try {
    [Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr) | node .\utils\admin.js $adminEmail
} finally {
    [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr)
    $securePassword.Dispose()
}
```

Log in through the storefront, open **My account**, then **Admin dashboard**. Public registration cannot grant admin access, and the CLI will not overwrite an existing account.

## API overview

All endpoints start with `/api`. Browser write requests must use the configured origin. Private calls require a session cookie.

| Endpoints | Use |
|---|---|
| `GET /health` | API and database health |
| `POST /auth/register`, `/auth/login`, `/auth/logout` | Authentication |
| `GET /users/me` | Signed-in profile |
| `GET /products`, `/products/:id`, `/categories` | Catalog; filters include `q`, `category`, `min`, `max` (cents), `sort`, `page`, `section` |
| `GET /cart`, `PUT /cart/:id` | Persistent cart; quantity zero removes an item |
| `GET /orders`, `GET /orders/:id`, `POST /orders` | History, details, demo checkout |
| `POST /contact`, `/newsletter` | Store submissions |\n| `GET /admin/contact-messages`, `DELETE /admin/contact-messages/:id` | Admin-only searchable contact inbox and message deletion |
| `GET /admin/dashboard`, `/admin/users`, `/admin/users/:id` | Admin metrics and users |
| `GET/POST /admin/products`, `PUT/DELETE /admin/products/:id` | Catalog management; deletion archives a product |
| `GET/POST /admin/categories`, `PUT/DELETE /admin/categories/:id` | Category management; categories attached to products are protected |
| `GET /admin/orders`, `PATCH /admin/orders/:id` | Search/filter orders and change status |
| `POST /admin/uploads` | Multipart field `image`; JPEG/PNG/WebP up to 5 MB, normalized to WebP |

## Verification and troubleshooting

- Check API connectivity with `Invoke-RestMethod http://localhost:4000/api/health`.
- Run `npm.cmd test` from the backend with `TEST_API`, `TEST_ADMIN_EMAIL`, and `TEST_ADMIN_PASSWORD` set for a **disposable** seeded instance. The test creates accounts and orders. It skips when test credentials aren't set.
- `ECONNREFUSED` or password errors: verify PostgreSQL is running, the port and database name are correct, and the environment credentials match the database role.
- `Origin not allowed`: match the browser's exact scheme, hostname and port to `CLIENT_ORIGIN`. Don't open the HTML directly from disk.
- Missing dependencies: re-run `npm.cmd ci` in the affected package. Default local ports are 5173 and 4000; if you change the API port, also change the Vite proxy target.
- Category deletion is blocked if any product still references it, including archived products. Move active products to a different category before removing an unused category.
- Build the frontend before serving it from Express. For external deployment, use a trusted TLS reverse proxy, set `NODE_ENV=production` and `CLIENT_ORIGIN` to the HTTPS storefront origin, preserve the uploads directory, and back up PostgreSQL. Configure trusted proxy handling and shared rate limiting for your deployment topology. The local demo has no real fulfillment, email delivery or payment integration. Review privacy, monitoring and upload retention before public use.

## Sample images

The six seed photos are bundled in the storefront. They were sourced from Unsplash; their original image IDs are listed in `frontend/public/products/credits.txt`.

## Frontend source organization (updated)

The frontend is organized into individual modules for easier learning and maintenance:
- `src/Shell.jsx`: navigation, layout, and routes
- `src/shared.jsx`: API client, shared context, hooks, and small reusable helpers
- `src/pages/`: each route/page is in its own JSX file
- `src/components/`: reusable UI components are in separate files
- `src/admin.jsx`: admin dashboard and management views
- `src/main.jsx`: application entry point only

