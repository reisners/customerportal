from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime
import uuid
from pathlib import Path
import json

app = FastAPI(title="Customer Service API")

# CORS for local dev
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Models ---
class Document(BaseModel):
    id: str
    name: str
    uploadedDate: datetime
    url: str
    customerId: str

class CaseIn(BaseModel):
    subject: str = Field(..., min_length=1)
    description: Optional[str] = None
    type: str = Field(..., min_length=1)

class Case(BaseModel):
    caseId: str
    subject: str
    description: Optional[str] = None
    type: str
    status: str
    createdDate: datetime
    customerId: str


# --- File-based mocks for Salesforce (customer 123) ---
ROOT_DIR = Path(__file__).resolve().parents[2]
MOCKS_DIR = ROOT_DIR / "mocks" / "salesforce"
FILES_DIR = ROOT_DIR / "mocks" / "files"

# Serve static files for document downloads under /files/* from mocks/files
app.mount("/files", StaticFiles(directory=str(FILES_DIR)), name="files")

# Files helpers

def _cases_file_for_customer(customer_id: str) -> Path:
    return MOCKS_DIR / f"cases_{customer_id}.json"

def _documents_file_for_customer(customer_id: str) -> Path:
    return MOCKS_DIR / f"documents_{customer_id}.json"


def _ensure_mocks_dir():
    MOCKS_DIR.mkdir(parents=True, exist_ok=True)

# Serialization helpers

def _case_to_json_dict(case: Case) -> dict:
    # Support both Pydantic v1 and v2
    d = case.model_dump() if hasattr(case, "model_dump") else case.dict()
    cd = d.get("createdDate")
    if isinstance(cd, datetime):
        d["createdDate"] = cd.isoformat()
    return d


def _doc_to_json_dict(doc: Document) -> dict:
    d = doc.model_dump() if hasattr(doc, "model_dump") else doc.dict()
    ud = d.get("uploadedDate")
    if isinstance(ud, datetime):
        d["uploadedDate"] = ud.isoformat()
    return d

# IO helpers

def _load_cases_from_file(customer_id: str) -> List[Case]:
    path = _cases_file_for_customer(customer_id)
    if not path.exists():
        return []
    try:
        with path.open("r", encoding="utf-8") as f:
            data = json.load(f)
        return [Case(**item) for item in data]
    except Exception:
        # On any read/parse error, fall back to empty list
        return []


def _save_cases_to_file(customer_id: str, cases: List[Case]) -> None:
    _ensure_mocks_dir()
    path = _cases_file_for_customer(customer_id)
    serializable = [_case_to_json_dict(c) for c in cases]
    with path.open("w", encoding="utf-8") as f:
        json.dump(serializable, f, ensure_ascii=False, indent=2)


def _load_documents_from_file(customer_id: str) -> List[Document]:
    path = _documents_file_for_customer(customer_id)
    if not path.exists():
        return []
    try:
        with path.open("r", encoding="utf-8") as f:
            data = json.load(f)
        return [Document(**item) for item in data]
    except Exception:
        return []

# --- Routes ---
@app.get("/customer/{customer_id}/documents", response_model=List[Document])
async def get_documents(customer_id: str):
    # Read documents from file-based mocks under mocks/salesforce for all customers
    return _load_documents_from_file(customer_id)

@app.get("/customer/{customer_id}/cases", response_model=List[Case])
async def get_cases(customer_id: str):
    # Read cases from file-based mocks under mocks/salesforce for all customers
    return _load_cases_from_file(customer_id)

def _generate_sf_case_id(customer_id: str) -> str:
    # Determine next sequential sf-<number> based on existing cases for the customer from file
    existing_cases = _load_cases_from_file(customer_id)
    start = 1000
    nums = []
    for c in existing_cases:
        cid = c.caseId
        if isinstance(cid, str) and cid.startswith("sf-"):
            tail = cid[3:]
            try:
                nums.append(int(tail))
            except Exception:
                pass
    next_num = (max(nums) + 1) if nums else (start + 1)
    return f"sf-{next_num}"


@app.post("/customer/{customer_id}/cases", response_model=Case, status_code=201)
async def create_case(customer_id: str, payload: CaseIn):
    # Validate required subject handled by pydantic Field(...)
    generated_id = _generate_sf_case_id(customer_id)
    new_case = Case(
        caseId=generated_id,
        subject=payload.subject,
        description=payload.description,
        type=payload.type,
        status="Open",
        createdDate=datetime.utcnow(),
        customerId=customer_id,
    )
    # Persist to mocked Salesforce backend (file-based for all customers)
    existing = _load_cases_from_file(customer_id)
    existing.append(new_case)
    _save_cases_to_file(customer_id, existing)

    return new_case

@app.get("/")
async def root():
    return {"status": "ok", "message": "Customer Service API running"}
