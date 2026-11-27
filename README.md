# SkillSwap

**A peer-to-peer skill exchange platform — learn anything, teach what you love, no money needed.**

SkillSwap is a Final Year Project (FYP) web application that lets users trade skills using a **points economy** instead of cash. You earn skill points by teaching others and spend them to learn new skills from matched partners. The platform includes AI-assisted matching, real-time chat, session scheduling, and gamification.

**Repository:** [github.com/muhammadburhan6/fyp-skillswap2026](https://github.com/muhammadburhan6/fyp-skillswap2026)

---

## What Problem Does It Solve?

Many students and professionals have valuable skills but cannot afford paid courses or training. Traditional platforms like Udemy or Coursera require payment and do not support direct peer-to-peer exchange. SkillSwap provides a free, community-driven way to learn and teach through skill swaps.

---

## Key Features

| Feature | Description |
|---------|-------------|
| **Authentication** | Register, login, JWT auth, forgot/reset password |
| **Onboarding** | Set skills you teach, skills you want to learn, bio, availability |
| **Smart Matching** | Discover partners ranked by complementary skills |
| **AI Recommendations** | OpenAI-powered match ranking and learning paths |
| **Real-Time Chat** | Socket.IO messaging with presence and typing indicators |
| **Sessions & Calendar** | Book, complete, and cancel learning sessions |
| **Skill Points Wallet** | Earn points by teaching, spend them to learn |
| **Progress & Gamification** | XP, levels, streaks, badges, session history |
| **Admin Panel** | Platform stats and user management |
| **SkillBot** | AI assistant for platform help (with keyword fallback) |

---

## Tech Stack

| Layer | Technologies |
|-------|--------------|
| **Frontend** | React 19, Vite, Tailwind CSS, Zustand, Socket.IO Client, Framer Motion |
| **Backend** | Flask, Flask-SocketIO, SQLAlchemy, PyJWT, Flask-Limiter |
| **Database** | MySQL 8 (Docker) with SQLite fallback |
| **AI** | OpenAI GPT-4o-mini |
| **Deploy** | Cloudflare Workers static assets (frontend), separately hosted Flask API + Socket.IO (current production fallback: Railway) |

---

## Project Structure

```
skillswap/
├── backend/          # Flask API + Socket.IO
│   ├── routes/       # auth, users, matches, sessions, chat, wallet, admin, ai
│   ├── services/     # matching, recommendations, learning paths
│   ├── database/     # SQLAlchemy models
│   └── tests/
├── frontend/         # React SPA
│   └── src/
│       ├── pages/    # Landing, Auth, Dashboard, Discover, Messenger, etc.
│       ├── components/
│       └── store/    # Zustand auth state
├── docs/
├── scripts/
├── docker-compose.yml
└── package.json      # Monorepo scripts (dev, build, db)
```

---

## Quick Start

### Prerequisites

- Python 3.12+
- Node.js 18+
- (Optional) Docker for MySQL

### 1. Clone the repository

```bash
git clone https://github.com/muhammadburhan6/fyp-skillswap2026.git
cd fyp-skillswap2026
```

### 2. Backend

```bash
cd backend
python -m venv venv
venv\Scripts\activate          # Windows
# source venv/bin/activate     # macOS/Linux
pip install -r requirements.txt
cp .env.example .env           # edit SECRET_KEY, OPENAI_API_KEY if needed
python app.py                  # http://localhost:5000
```

The API auto-detects MySQL; if unavailable it falls back to `skillswap.db` (SQLite).

### 3. Frontend

```bash
cd frontend
npm install
npm run dev                    # http://localhost:5173
```

### 4. Run both (from project root)

```bash
npm install
npm run dev
```

---

## Demo Accounts

| Email | Password | Role |
|-------|----------|------|
| `admin@skillswap.io` | `demo123` | Admin |
| `demo@skillswap.io` | `demo123` | User |
| `roman@skillswap.io` | `demo123` | User |
| `arunima@skillswap.io` | `demo123` | User |

---

## Environment Variables

**Backend** (`backend/.env`):

| Variable | Description |
|----------|-------------|
| `SECRET_KEY` | JWT signing key (required in production) |
| `OPENAI_API_KEY` | For AI matching and SkillBot (optional; fallbacks exist) |
| `DATABASE_URL` | Override DB connection (optional) |
| `MYSQL_HOST`, `MYSQL_PORT`, etc. | MySQL connection (optional) |
| `FIREBASE_PROJECT_ID` | Firebase project ID — verifies Google Sign-In tokens |

**Frontend** (`frontend/.env`):

| Variable | Description |
|----------|-------------|
| VITE_API_URL | Production API base URL, for example https://your-backend.example/api; local development uses the Vite /api proxy |
| VITE_SOCKET_URL | Socket.IO origin; defaults to localhost in development and the current production backend otherwise |
| `VITE_FIREBASE_API_KEY` | Firebase web config |
| `VITE_FIREBASE_AUTH_DOMAIN` | Firebase web config |
| `VITE_FIREBASE_PROJECT_ID` | Must match backend `FIREBASE_PROJECT_ID` |
| `VITE_FIREBASE_APP_ID` | Firebase web config |
| `VITE_FIREBASE_STORAGE_BUCKET` | Optional |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Optional |

### Google Sign-In (Firebase)

Email/password login still works. Google uses Firebase Auth + a backend JWT exchange.

1. Firebase Console → Authentication → Sign-in method → enable Google
2. Authentication → Settings → Authorized domains → add localhost and the deployed Cloudflare Worker hostname or custom domain
3. Project settings → Your apps → Web → copy the public Firebase web config into frontend environment variables
4. On the backend host, set FIREBASE_PROJECT_ID to the Firebase project ID and redeploy the backend
5. In Cloudflare Workers build variables, set the VITE_FIREBASE_* values and redeploy the frontend

Flow: Auth page → Firebase Google popup → POST /api/auth/google with ID token → SkillSwap JWT.
## Tests

```bash
# Backend
cd backend && pytest

# Frontend
cd frontend && npm test
```

CI runs both on push/PR via GitHub Actions.

---

## Cloudflare Workers Deployment

The frontend is a React/Vite single-page app deployed as Workers static assets. The Flask API and Socket.IO server remain a separate backend deployment; the existing production fallback points to the Railway backend. This keeps API and WebSocket traffic on the backend service while Cloudflare serves only the built frontend.

### Cloudflare Git integration settings

- Root directory: repository root (/)
- Build command: npm run build
- Deploy command: npx wrangler deploy
- Node version: use the Node version configured for the project/build environment

wrangler.jsonc is the source of truth for Worker assets. It points Wrangler at ./frontend/dist and enables SPA fallback for React Router paths. Do not set the assets directory to frontend; that includes source and dependency files and can exceed the Workers Free asset limit.

### Required frontend build variables

Set these in Workers & Pages → your Worker → Settings → Variables and Secrets → Build variables so Vite embeds them during the build:

| Variable | Value |
|----------|-------|
| VITE_API_URL | Backend API root, for example https://your-backend.example/api |
| VITE_SOCKET_URL | Backend origin for Socket.IO, for example https://your-backend.example |
| VITE_FIREBASE_API_KEY | Firebase web app config |
| VITE_FIREBASE_AUTH_DOMAIN | Firebase web app config |
| VITE_FIREBASE_PROJECT_ID | Firebase web app config; must match backend FIREBASE_PROJECT_ID |
| VITE_FIREBASE_APP_ID | Firebase web app config |
| VITE_FIREBASE_STORAGE_BUCKET | Optional Firebase web config |
| VITE_FIREBASE_MESSAGING_SENDER_ID | Optional Firebase web config |

The API URL may point to the separately deployed backend Worker/service. If that backend also supports Socket.IO, set the socket URL to the same origin. Otherwise set VITE_SOCKET_URL to the separate Socket.IO backend origin. The backend must allow the deployed frontend origin in its CORS settings and serve /api/*, /uploads/*, and Socket.IO.

### Commands

From the repository root:

    npm install
    npm run build
    npm run deploy:cloudflare

deploy:cloudflare builds frontend/dist before invoking Wrangler. For a Git-connected Cloudflare deployment, the dashboard runs the build command first and then deploys using the checked-in Wrangler config.

For local preview of the production build:

    npm run build
    npm run preview
## FYP Team

| Name | Student ID |
|------|------------|
| Muhammad Burhan Shariq | F2022065310 |
| Muhammad Ibrahim Zahid | F2022065145 |
| Abdul Majeed | F2022065308 |
| Mohsan Raza | F2022065082 |

**Supervisor:** Asma Arshad  
**University:** University of Management and Technology (UMT)  
**Session:** 2022–2026

---

## License

This project was developed as a Final Year Project for academic purposes.
