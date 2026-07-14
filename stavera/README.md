# Stavera — STaff VERified Always
### Nigeria's Trusted Platform for Verified Domestic & Corporate Staff

---

## Project Structure

```
stavera/          → React + Vite frontend
stavera-backend/  → Node.js + Express + MongoDB backend
```

---

## Frontend (React + Vite)

### Pages
| Route | Page |
|---|---|
| `/` | Home — hero, features, worker preview, AI chat |
| `/browse` | Browse Workers — searchable, filterable directory |
| `/employers` | For Employers — job posting form + pricing |
| `/workers` | For Workers — registration form + salary table |
| `/how-it-works` | How It Works — step-by-step + FAQ |

### Tech Stack
- React 18 + React Router v6
- Vite 5 (build tool)
- Plain CSS (no framework — fully custom)
- Anthropic Claude API (Vera AI assistant)

### Setup & Run
```bash
cd stavera
npm install
npm run dev        # → http://localhost:5173
npm run build      # production build
npm run preview    # preview production build
```

---

## Backend (Node.js + Express + MongoDB)

### API Endpoints

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Register employer or worker |
| POST | `/api/auth/login` | Public | Login and receive JWT |
| GET | `/api/auth/me` | Protected | Get current user |
| PUT | `/api/auth/change-password` | Protected | Change password |
| GET | `/api/workers` | Public | Get all verified workers (filterable) |
| GET | `/api/workers/:id` | Public | Get single worker + reviews |
| PUT | `/api/workers/profile` | Worker | Update worker profile |
| POST | `/api/workers/verify-nin` | Worker | Submit NIN for verification |
| POST | `/api/workers/:id/reviews` | Employer | Leave a review for a worker |
| GET | `/api/jobs` | Public | Get all open jobs |
| GET | `/api/jobs/:id` | Public | Get single job |
| POST | `/api/jobs` | Employer | Post a new job |
| PUT | `/api/jobs/:id` | Employer | Update own job |
| DELETE | `/api/jobs/:id` | Employer | Delete own job |
| POST | `/api/jobs/:id/apply` | Worker | Apply to a job |
| GET | `/api/jobs/employer/my-jobs` | Employer | Get all my posted jobs |
| GET | `/api/jobs/worker/my-applications` | Worker | Get all my applications |
| GET | `/api/health` | Public | Health check |

### Models
- **User** — shared model for employers and workers (role field distinguishes)
- **Job** — job listings with embedded applications array
- **Review** — worker reviews with auto-updating average rating

### Tech Stack
- Node.js + Express 4
- MongoDB + Mongoose
- JWT (jsonwebtoken) for auth
- bcryptjs for password hashing
- helmet + cors + express-rate-limit for security
- express-validator for input validation

### Setup & Run
```bash
cd stavera-backend
npm install

# Copy environment variables
cp .env.example .env
# Edit .env and add your MongoDB URI and JWT secret

npm run dev        # development with nodemon → port 5000
npm start          # production
```

### Environment Variables
See `.env.example` for the full list. Required:
- `MONGODB_URI` — MongoDB Atlas connection string
- `JWT_SECRET` — Long random string for JWT signing
- `CLIENT_URL` — Frontend URL for CORS (default: http://localhost:5173)

---

## Deployment

### Frontend → Vercel
```bash
cd stavera
npm run build
# Deploy /dist folder to Vercel
# Set VITE_API_URL env var to your backend URL
```

### Backend → Render / Railway
```bash
# Connect GitHub repo to Render
# Set all .env variables in Render dashboard
# Start command: node server.js
# Build command: npm install
```

### Database → MongoDB Atlas
1. Create account at cloud.mongodb.com
2. Create a free M0 cluster
3. Add your server IP to the allowlist
4. Copy the connection string to MONGODB_URI in .env

---

## Brand
- **Name:** Stavera (STaff VERified Always)
- **Tagline:** Trusted Staff for Every Space
- **Colors:** Indigo #4F46E5 · Coral #FF4D4D · Yellow #FFD23F
- **Font:** Plus Jakarta Sans
- **Domain:** stavera.ng (register on NiRA)

---

*Built for Nigeria. Scaling across Africa.*
*© 2025 Stavera Technologies*
