import os
from dotenv import load_dotenv

load_dotenv()

class Settings:
    PORT: int = int(os.getenv("PORT", "8000"))
    ENVIRONMENT: str = os.getenv("ENVIRONMENT", "development")
    GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "")
    BACKEND_API_URL: str = os.getenv("BACKEND_API_URL", "http://localhost:5000/api")
    SUPABASE_URL: str = os.getenv("SUPABASE_URL", "https://jrdwyezdihqmaatlwlzl.supabase.co")
    SUPABASE_SERVICE_ROLE_KEY: str = os.getenv("SUPABASE_SERVICE_ROLE_KEY", "")
    GEMINI_MODEL: str = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite")
    GEMINI_TIMEOUT_SECONDS: int = int(os.getenv("GEMINI_TIMEOUT_SECONDS", "30"))
    INTERNAL_API_SECRET: str = os.getenv("INTERNAL_API_SECRET", "sprintflow_internal_secure_key_2026")

settings = Settings()
