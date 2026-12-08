# BILLE Cosmetics

A responsive cosmetics storefront with a product catalog, shopping bag, checkout, and account pages.

## Open the storefront in a browser

For a quick preview, open `frontend/index.html` in a browser. The homepage and shop use a built-in demo catalog when the API is unavailable, so you can browse products and use the local shopping bag without configuring a database. Product and editorial photography is loaded from Unsplash and requires an internet connection.

## Run the full application

1. Install Node.js and MongoDB.
2. Run `npm install`.
3. Copy `.env.example` to `.env` and set `MONGODB_URI` and `JWT_SECRET`.
4. Optionally run `npm run seed` to create the demo products and administrator account.
5. Run `npm start`.
6. Visit `http://localhost:8080`.

The API and persistent account, cart, and order features require the full application and a MongoDB connection. Without those, the storefront remains available in browser demo mode.
