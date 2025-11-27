Backend - Customer Service API

Prerequisites:
- Python 3.10+
- pip

Setup:
1. Create a virtual environment (recommended)
   python -m venv .venv
   source .venv/bin/activate   # Windows: .venv\Scripts\activate
2. Install dependencies
   pip install -r backend/requirements.txt
3. Run the server (reload for dev)
   uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload --app-dir backend

API Endpoints:
- GET /customer/{id}/documents
- GET /customer/{id}/cases
- POST /customer/{id}/cases

Notes:
- Data is file-backed for all customers. The backend reads from and writes to JSON files under mocks/salesforce using the pattern:
  - Documents: mocks/salesforce/documents_<customerId>.json
  - Cases: mocks/salesforce/cases_<customerId>.json
- Static files download: /files/* is served directly by the backend from the local folder mocks/files. Put your PDFs there and reference them with URLs like "/files/your-file.pdf" in the documents JSON.
- If a file does not exist or cannot be parsed, the backend returns an empty list for GET endpoints and will create/update the file on POST /customer/{id}/cases.
- CORS is enabled for all origins for local development.
