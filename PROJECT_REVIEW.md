# ShopEase project review and enhancements

This archive is an enhancement of the supplied ShopEase project, not a claim of a production deployment.

## Added in this revision
- Admin-only contact-message inbox: searchable list and delete action.
- Admin API routes for contact messages, protected by the existing admin authentication middleware.
- README API documentation updated.

## Included functionality from the original archive
- React/Vite storefront, routes and responsive styling.
- Express API, PostgreSQL schema/seed data, auth, catalog, persistent cart, checkout/order history.
- Admin catalog/category/order management and dashboard metrics.
- Image upload endpoint, validation, security middleware, tests, environment example and Windows setup documentation.

## Verification performed in this packaging session
- Checked the archive contents and reviewed relevant backend/frontend files.
- Backend JavaScript syntax checks were run on the route/controller/server files.
- A real database integration run and frontend production build were **not** performed here. These require installing npm dependencies and configuring PostgreSQL locally.
- Cash-on-delivery is a demo checkout only. No real payment processing, email sending, delivery dispatch, or live stock fulfillment is integrated.

## Suggested local verification
Follow README setup, then in separate terminals run `npm.cmd run dev` for backend and frontend. Check API health at `http://localhost:4000/api/health`, open the Vite site at `http://localhost:5173`, register a customer, and create the admin using the secure CLI procedure in README. Test product, cart, order, and admin operations.
