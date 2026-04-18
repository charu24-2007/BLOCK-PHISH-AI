from fastapi import APIRouter, Request, HTTPException, Depends
from app.schemas.request_models import URLScanRequest, EmailScanRequest, SMSScanRequest, ScanResponse
from app.services.url_resolver import resolve_url
from app.services.threat_intel import query_threat_feeds
from app.services.redis_cache import get_cached_result, set_cached_result
import hashlib
import logging

router = APIRouter()
logger = logging.getLogger(__name__)

def get_url_hash(url: str):
    return hashlib.sha256(url.encode()).hexdigest()

@router.post("/url", response_model=ScanResponse)
async def scan_url(request: URLScanRequest, req: Request):
    url = request.url
    url_hash = get_url_hash(url)
    
    # 1. Check Redis Cache
    cached = await get_cached_result(url_hash)
    if cached:
        return cached

    # 2. Resolve URL and Redirects
    resolver_result = await resolve_url(url, request.follow_redirects)
    final_url = resolver_result["final_url"]
    
    # 3. Query Threat Intel
    threat_hits = await query_threat_feeds(final_url)
    
    # 4. Run Ensemble Prediction
    # Note: app.state.ensemble_model is loaded in main.py
    ensemble = req.app.state.ensemble_model
    prediction = await ensemble.predict_url(final_url, resolver_result["features"])
    
    response = ScanResponse(
        risk_score=prediction["risk_score"],
        verdict=prediction["verdict"],
        confidence=prediction["confidence"],
        explanation=prediction["explanation"],
        redirect_chain=resolver_result["redirect_chain"],
        threat_intel_hits=threat_hits
    )
    
    # 5. Cache result (5 min)
    await set_cached_result(url_hash, response.dict(), expire=300)
    
    return response

@router.post("/email", response_model=ScanResponse)
async def scan_email(request: EmailScanRequest, req: Request):
    ensemble = req.app.state.ensemble_model
    prediction = await ensemble.predict_email(request.subject, request.body, request.sender)
    
    return ScanResponse(
        risk_score=prediction["risk_score"],
        verdict=prediction["verdict"],
        confidence=prediction["confidence"],
        explanation=prediction["explanation"]
    )

@router.post("/sms", response_model=ScanResponse)
async def scan_sms(request: SMSScanRequest, req: Request):
    ensemble = req.app.state.ensemble_model
    prediction = await ensemble.predict_sms(request.message, request.sender_number)
    
    return ScanResponse(
        risk_score=prediction["risk_score"],
        verdict=prediction["verdict"],
        confidence=prediction["confidence"],
        explanation=prediction["explanation"]
    )
