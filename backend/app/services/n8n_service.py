import httpx
from app.config import settings


async def trigger_n8n_workflow(resume_text: str, job_description: str) -> dict | None:
    """
    Trigger the n8n webhook workflow for resume tailoring.
    Falls back to direct OpenAI call if n8n is not available.
    Returns tailored resume data dict or None if n8n is unavailable.
    """
    try:
        async with httpx.AsyncClient(timeout=120.0) as client:
            response = await client.post(
                settings.N8N_WEBHOOK_URL,
                json={
                    "resume_text": resume_text,
                    "job_description": job_description,
                },
            )
            if response.status_code == 200:
                return response.json()
            return None
    except (httpx.ConnectError, httpx.TimeoutException):
        return None
