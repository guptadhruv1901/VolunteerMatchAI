from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .api.matching_router import router as matching_router

app = FastAPI(
    title="VolunteerMatch AI - Python Matching Microservice",
    description="Deterministic weighted multi-factor matching, skill gap analysis, and explainability engine.",
    version="1.0.0"
)

# Enable CORS for internal Node.js backend and client dev servers
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(matching_router)

@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "VolunteerMatch AI Matching Microservice",
        "version": "1.0.0",
        "engine": "Python Deterministic Weighted Scorer"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
