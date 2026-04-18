from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
import time
import logging

from app.api.routes import scan, feedback, threat_intel, health
from app.models.ensemble import EnsembleClassifier

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Rate limiter setup
limiter = Limiter(key_func=get_remote_address)
app = FastAPI(title="BlockPhishAI API", version="1.0.0")
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Request logging middleware
@app.middleware("http")
async def log_requests(request: Request, call_next):
    start_time = time.time()
    response = await call_next(request)
    process_time = (time.time() - start_time) * 1000
    formatted_process_time = "{0:.2f}".format(process_time)
    logger.info(f"rid={request.scope.get('root_path')} ms={formatted_process_time} method={request.method} path={request.url.path}")
    return response

# Startup event: Load ML models
@app.on_event("startup")
async def startup_event():
    logger.info("Loading ML models into memory...")
    app.state.ensemble_model = EnsembleClassifier()
    # In a real scenario, this would load weights from disk
    logger.info("Models loaded successfully.")

# Route Mounting
app.include_router(scan.router, prefix="/api/scan", tags=["Scan"])
app.include_router(feedback.router, prefix="/api/feedback", tags=["Feedback"])
app.include_router(threat_intel.router, prefix="/api/threat_intel", tags=["Threat Intel"])
app.include_router(health.router, prefix="/health", tags=["Health"])

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
