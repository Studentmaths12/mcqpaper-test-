# AL MCQ Test App (MVP)

This is a minimal scaffold for an A/L MCQ test web app:
- Backend: Node + Express + SQLite
- Frontend: React (Vite)

Run backend:
1. cd backend
2. npm install
3. node index.js
   - Server runs on http://localhost:4000

Run frontend:
1. cd frontend
2. npm install
3. npm run dev
   - Frontend runs on http://localhost:5173

Notes:
- This is an MVP. Swap SQLite for Postgres in production.
- Add authentication, rate limiting, and production build steps before deploying.