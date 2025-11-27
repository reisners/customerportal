# Customer Portal: React Frontend + FastAPI Backend

## Overview
This project provides a minimal customer portal with:
- Documents view listing all documents for a given customer id (GET /customer/{id}/documents)
- Tickets overview listing cases (tickets) from a mocked Salesforce backend (GET /customer/{id}/cases)
- New case form to create a case (subject required, description optional) and upload it via POST /customer/{id}/cases, which persists to a JSON file under mocks/salesforce

## Architecture
The architecture of this project is quite straightforward:
A single page app provides the user interface that makes REST API calls to the backend.
The backend is a microservice that handles REST API calls. In the actual implementation, this microservice would relay requests to the Salesforce system.
In this prototype, the Salesforce backend is mocked. The mocked data is stored in local JSON files, from where the FastAPI app reads and serves it.
In the case of the new case form, the data coming in from the frontend is persisted in a JSON file.

### Authentication
The aspects of authentication and authorization are not covered in the protoype, but they would have to be addressed in a real-world implementation.
One would typically use an authentication server (following standards like OAuth2 or OpenID Connect). Possibly, the SalesForce system can act as the authentication server, 
or a third-party solution like KeyCloak can be used.
An authentication server like KeyCloak is also capable of presenting a login page to the user, which can be integrated into the frontend.
The frontend forwards unauthenticated requests first to this login page where the user is taken through the authentication process
(including handling of forgotten passwords). After successful authentication, the frontend receives an access token from the authentication server and forwards it with each request.
This architecture also allows fine-grained authorization of users for specific functionality, e.g. only allow users with a specific role to access the Documents page.
Depending on how the portal and the authentication server are hosted, CORS headers may be necessary for this integration to work.

### Frontend Design

#### Header
The frontend shows a header bar with navigation links to the Documents, Tickets, and New Case pages, and a customer ID field.
Normally, the customer ID field would be populated with the customer ID from the authentication system, which is not within the scope of this protoype.
The customer ID is also reflected in the URL, so that the user can bookmark the page and return to it later.

#### Document Download
The download links in the Documents page target the backend, which serves the actual document files from the local folder mocks/files.

## Project Planning

Several tasks need to be completed to turn this prototype into a production-ready customer portal:
1. Setup a CI/CD pipeline for the frontend and backend (e.g. GitHub Actions)
1. Setup a cloud deployment of frontend and backend with production and stage environments
1. Add automated tests for all existing backend endpoints, including file downloads (this then becomes an ongoing effort that goes with any futher changes to the backend)
1. Add authentication and authorization via tokens to the backend
1. Add a login flow to the frontend
1. Integrate the actual Salesforce system
1. Add CSS styling to the frontend

(Tasks 1 and 2 may be more efficient with external consulting since there is not much experience with the initial setup of CI/CD pipelines and cloud deployments)

# Technical Details

## Project Structure
- backend/
  - app/main.py: FastAPI application with file-backed mock data under mocks/salesforce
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
- All data is read from and written to JSON files under mocks/salesforce for every customer.
- File patterns:
  - Documents: mocks/salesforce/documents_<customerId>.json
  - Cases: mocks/salesforce/cases_<customerId>.json
- If a file does not exist or cannot be parsed, GET endpoints return an empty list. POST /customer/{id}/cases will create/update the corresponding cases_<id>.json file.
- Document downloads: The backend serves static files under /files/* from the local folder mocks/files. Place your PDFs there and reference them in the documents JSON using URLs like "/files/<filename>.pdf".
