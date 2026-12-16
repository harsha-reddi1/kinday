from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.api.v1 import circulars, pairing, family, routines, calendar, kids

app = FastAPI(
    title=settings.PROJECT_NAME,
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

# CORS configuration (allows localhost, Vercel previews, and GitHub Pages origin)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        *settings.CORS_ORIGINS,
        "https://harsha-reddi1.github.io",
        "https://kinday.vercel.app",
    ],
    allow_origin_regex=r"https://.*\.vercel\.app",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API Routers
app.include_router(family.router, prefix=settings.API_V1_STR)
app.include_router(routines.router, prefix=settings.API_V1_STR)
app.include_router(calendar.router, prefix=settings.API_V1_STR)
app.include_router(kids.router, prefix=settings.API_V1_STR)
app.include_router(circulars.router, prefix=settings.API_V1_STR)
app.include_router(pairing.router, prefix=settings.API_V1_STR)


@app.get("/health")
@app.get("/api/health")
def health_check():
    return {
        "status": "healthy",
        "service": "kinDay Backend Service",
        "version": "1.0.0",
        "ai_model": settings.GEMINI_MODEL,
    }
