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
- Data is stored in-memory for this mock except for customer 123 where some data is file-backed.
- For customer id 123:
  - Cases are persisted to mocks/salesforce/cases_123.json. GET /customer/123/cases reads from this file; POST /customer/123/cases appends to it.
  - Documents are read from mocks/salesforce/documents_123.json. GET /customer/123/documents reads from this file.
- CORS is enabled for all origins for local development.
