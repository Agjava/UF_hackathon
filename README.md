# AI Chat Fullstack Prototype

This workspace contains a minimal fullstack prototype:

- frontend: Vite + React app at `frontend/` with sidebar, navbar, and chat UI styled with a color scheme inspired by Aeronix.
- backend_node: Simple Express server at `backend_node/` with a mock `/api/chat` endpoint.
- backend_fastapi: FastAPI alternative backend at `backend_fastapi/` with a mock `/api/chat` endpoint.

Quick start

1. Frontend

cd frontend
npm install
npm run dev

2. Node backend

cd backend_node
npm install
node index.js

3. FastAPI backend

cd backend_fastapi
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 3002

The frontend expects the backend to be available at relative path `/api/chat`. When running frontend with Vite, use a proxy or run backend on the same host and port via a reverse proxy.

Notes

This is a starting point. Next steps could include adding conversation persistence, authentication, improved responsive UI, and connecting to a real LLM API.
