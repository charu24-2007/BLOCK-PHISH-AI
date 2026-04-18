from pydantic import BaseModel, HttpUrl
from typing import Optional, List, Dict, Any

class URLScanRequest(BaseModel):
    url: str
    follow_redirects: bool = True

class EmailScanRequest(BaseModel):
    subject: str
    body: str
    sender: str
    headers: Optional[Dict[str, str]] = None

class SMSScanRequest(BaseModel):
    message: str
    sender_number: str

class ScanResponse(BaseModel):
    risk_score: int
    verdict: str
    confidence: float
    explanation: List[str]
    redirect_chain: Optional[List[str]] = None
    threat_intel_hits: List[Any] = []
