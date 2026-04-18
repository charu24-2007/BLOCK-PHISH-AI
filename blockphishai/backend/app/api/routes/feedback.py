from fastapi import APIRouter
from pydantic import BaseModel

router = APIRouter()

class FeedbackRequest(BaseModel):
    scan_id: str
    correct_verdict: str
    user_comments: str = ""

@router.post("/")
async def submit_feedback(fb: FeedbackRequest):
    # Logic to store feedback in DB for retraining
    return {"status": "success", "message": "Feedback received"}
