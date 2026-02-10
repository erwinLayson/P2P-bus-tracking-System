# P2P Bus Tracking System

A peer-to-peer (P2P) bus tracking system with a React/Vite client and a Node/Express server. It provides realtime bus locations, ETA, routing, and basic admin/driver/passenger features using REST APIs and WebSockets.

## Features

- Realtime bus location updates via WebSockets
- ETA calculations and route management
- Role-based sections for Admin, Driver, and Passenger
- Map integration and live bus markers

## Repository Structure

- `client/` — React frontend (Vite) with components, services, and pages
- `server/` — Node/Express backend with routes, controllers, models, and socket handlers

## Prerequisites

- Node.js (>=16) and npm/yarn
- MongoDB (local or cloud) for persistence

## Environment

Create `.env` files for `server/` and (optionally) `client/` if needed. Typical `server/.env` variables:

- `PORT` — server port (default: 5000)
- `MONGODB_URI` — MongoDB connection string
- `JWT_SECRET` — secret for auth tokens
- `SOCKET_PATH` or other socket configuration as required

Check `server/config` for any additional config keys referenced by the app.

## Quick Start

1. Start the server

```bash
cd server
npm install
# copy or create .env with required variables
npm run dev   # or `npm start` depending on package.json scripts
```

2. Start the client

```bash
cd client
npm install
npm run dev
```

Open the client at the port Vite prints (commonly http://localhost:5173) and ensure the server is running on the configured API port.

## Helpful Scripts (in `server/`)

- `npm run seedAdmin` — create initial admin user (see `server/scripts/seedAdmin.js`)
- `npm run seedLocations` — seed sample locations
- `node scripts/clearRoutes.js` — helper to clear/refresh route data

## Where to Look in Code

- API route definitions: `server/routes/`
- Request handlers: `server/controllers/` (e.g., `geocodeController.js`, `locationController.js`)
- Models / schema: `server/models/`
- Socket handlers: `server/socket/` (e.g., `busLocationHandler.js`, `passengerHandler.js`)
- Frontend entry: `client/src/main.jsx` and page components in `client/src/pages/`

## Development Notes

- Server uses REST + WebSockets; both must run for realtime features.
- If using a remote MongoDB, ensure network/URI allows connections from the server host.
- Check `server/config/db.js` for connection options and reconnection behavior.

## Contributing

Open issues or pull requests describing changes. For local development, run both client and server in dev mode.

## License & Credits

This README is a brief overview of the project. See repository files for authorship and license details.
