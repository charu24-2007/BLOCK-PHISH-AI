from fastapi import APIRouter
from app.services.threat_intel import query_threat_feeds

router = APIRouter()

@router.get("/{indicator}")
async def get_threat_intel(indicator: str):
    hits = await query_threat_feeds(indicator)
    return {"indicator": indicator, "hits": hits}
