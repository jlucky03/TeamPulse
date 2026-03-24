# TeamPulse

A **MERN stack** app for **remote team health** — pulse checks, sprint visibility, and shared resources.

---

## Features

| Feature | Description |
|--------|-------------|
| **Pulse System** | Daily mood + blockers so the team stays in sync remotely. |
| **Sprint Tracking** | Velocity and sprint metrics for planning and retrospectives. |
| **Resource Vault** | Shared files and links, powered by **Cloudinary**. |

---

## Tech Stack

| Layer | Tech |
|-------|------|
| **Database** | MongoDB |
| **Backend** | Node.js, Express |
| **Frontend** | React |
| **Real-time** | Socket.io |
| **Auth** | JWT |
| **Charts** | Recharts |
| **Media** | Cloudinary (Resource Vault) |

---

## Project Structure

```
TeamPulse/
├── server/              # Express API (Node.js, ES Modules)
│   ├── config/          # db.js (MongoDB connection)
│   ├── controllers/
│   ├── middleware/      # auth.js, errorMiddleware.js
│   ├── models/          # User, Team, Pulse (teamId-linked)
│   ├── routes/          # authRoutes, pulseRoutes, adminRoutes
│   ├── services/        # aiService.js (Groq/OpenAI)
│   └── index.js         # Entry point
├── client/              # React + Vite
│   └── src/
│       ├── components/  # ProtectedRoutes.jsx, …
│       ├── context/
│       ├── hooks/
│       ├── pages/
│       ├── services/    # api.js (Axios baseURL)
│       └── …
└── README.md
```

---

## Current Status

- **Server**: Express + MongoDB + JWT auth, User & Team models, auth routes.
- **Planned**: Pulse (mood/blockers), Sprint (velocity), Resource Vault (Cloudinary), React client, Socket.io, Recharts.

---

## Quick Start (Server)

```bash
cd server
npm install
# Set MONGO_URI and JWT_SECRET in .env
npm run dev   # or: node index.js
```

API base: `http://localhost:5000` (or `PORT` from `.env`).

---

## Environment (Server)

Create `server/.env` with:

- `MONGO_URI` — MongoDB connection string  
- `JWT_SECRET` — Secret for signing tokens  
- `PORT` — Optional (default 5000)

---

*TeamPulse — keep your remote team’s pulse in one place.*
