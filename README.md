# Standup App Submission

## Project Structure
- `/client` → React app (Login/Signup, Standup form, Logs list, Edit log)
- `/server` → FastAPI backend with JWT auth and SQLite via SQLAlchemy
- `README.md` → Setup instructions

## Quick Start

### Backend
```bash
cd server
python -m venv .venv && source .venv/bin/activate  # Windows: .venv\Scripts\activate
pip install -r requirements.txt
# (optional) cp .env.example .env and edit values
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### Frontend
```bash
cd client
npm install
npm run dev
```

Open the frontend (default Vite port 5173). Sign up, then create/list/edit/delete logs.

## Notes
- Auth middleware protects all `/logs` routes (Bearer token).
- Database defaults to SQLite file `standup.db`. Change `DATABASE_URL` in `.env` if needed.
- API docs available at `http://localhost:8000/docs` when backend is running.
