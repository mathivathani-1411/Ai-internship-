# AI Based Internship Recommendation Search Engine

This repository contains a frontend (React/Vite) and a Python/FastAPI backend for an internship recommendation platform.

## Structure

- `frontend/` – React application built with Vite and Tailwind CSS.
- `backend/` – Python FastAPI service providing REST APIs.

## Setup Instructions

1. **Frontend**
   - `cd frontend`
   - `npm install`
   - `npm run dev` (runs on http://localhost:5173 by default)
   - the frontend expects the backend to be running at `http://localhost:5000/api`.

2. **Backend**
   - `cd backend`
   - create/activate Python virtual environment
   - `pip install -r requirements.txt`
   - `uvicorn app.main:app --reload --port 5000`
   - A default admin user (`admin@example.com` / `admin123`) is created automatically on startup.

Once both servers are running you can register/login users, post internships, and exercise the API from the frontend.

---
