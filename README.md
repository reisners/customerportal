Customer Portal: React Frontend + FastAPI Backend

Overview
This project provides a minimal customer portal with:
- Documents view listing all documents for a given customer id (GET /customer/{id}/documents)
- Tickets overview listing cases (tickets) from a mocked Salesforce backend (GET /customer/{id}/cases)
- New case form to create a case (subject required, description optional) and upload it via POST /customer/{id}/cases, storing locally and forwarding to the mocked Salesforce backend

Project Structure
- backend/
  - app/main.py: FastAPI application with in-memory data stores
  - requirements.txt: Python dependencies
  - README.md: Backend-specific run instructions
- frontend/
  - Vite + React app with routes and pages

Prerequisites
- Node.js 18+
- Python 3.10+

Running the Backend
1. Create and activate a virtual environment (recommended)
   python -m venv .venv
   source .venv/bin/activate   # Windows: .venv\Scripts\activate
2. Install dependencies
   pip install -r backend/requirements.txt
3. Start the backend (port 8000)
   uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload --app-dir backend
4. Open API docs
   http://localhost:8000/docs

Running the Frontend
1. Install dependencies
   cd frontend
   npm install
2. Start the dev server (port 5173)
   npm run dev
3. Open the app
   http://localhost:5173

Configuration
- The frontend uses VITE_API_BASE to target the backend (defaults to http://localhost:8000). To override:
  In frontend/.env.local
  VITE_API_BASE=http://localhost:8000

Using the App
- Use the "Customer ID" field in the header to select a customer (default 1). Navigation links preserve the selected customer id.
- Documents page: Lists documents from GET /customer/{id}/documents.
- Tickets page: Lists tickets from GET /customer/{id}/cases.
- New Case page: Fill in subject (required), description (optional), select a type, and submit. On success, it redirects to Tickets.

Notes
- Data is in-memory and resets on backend restart, except for customer 123 where some data is file-backed.
- For customer id 123, mocked Salesforce cases are persisted to JSON files under mocks/salesforce/cases_123.json. GET /customer/123/cases reads from this file, and POST /customer/123/cases appends to it.
- For customer id 123, documents are served from mocks/salesforce/documents_123.json. GET /customer/123/documents reads from this file.
- For all other customers, POST /customer/{id}/cases stores the case locally and forwards it to the in-memory mocked Salesforce store used for GET cases.
