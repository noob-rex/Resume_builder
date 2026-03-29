import uuid
import os

from fastapi import APIRouter, File, Form, UploadFile, HTTPException
from fastapi.responses import FileResponse

from app.config import settings
from app.services.pdf_parser import parse_resume
from app.services.ai_service import tailor_resume
from app.services.n8n_service import trigger_n8n_workflow
from app.services.pdf_generator import generate_pdf, generate_latex

router = APIRouter()

# In-memory store for job results (use DB in production)
job_store: dict[str, dict] = {}


@router.post("/tailor")
async def tailor_resume_endpoint(
    resume_file: UploadFile = File(...),
    job_description: str = Form(...),
    use_n8n: bool = Form(False),
):
    """Upload resume + job description, get a tailored resume back."""
    # Validate file type
    allowed_extensions = (".pdf", ".docx", ".txt")
    if not resume_file.filename.lower().endswith(allowed_extensions):
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file type. Allowed: {', '.join(allowed_extensions)}",
        )

    # Validate file size (max 10MB)
    file_bytes = await resume_file.read()
    if len(file_bytes) > 10 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="File too large. Max 10MB.")

    if not job_description.strip():
        raise HTTPException(status_code=400, detail="Job description cannot be empty.")

    # Parse resume text
    try:
        resume_text = parse_resume(file_bytes, resume_file.filename)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception:
        raise HTTPException(status_code=500, detail="Failed to parse resume file.")

    if not resume_text.strip():
        raise HTTPException(
            status_code=400,
            detail="Could not extract text from resume. Try a different file format.",
        )

    # Tailor resume via n8n or direct AI call
    tailored_data = None
    if use_n8n:
        tailored_data = await trigger_n8n_workflow(resume_text, job_description)

    if tailored_data is None:
        try:
            tailored_data = await tailor_resume(resume_text, job_description)
        except Exception as e:
            raise HTTPException(
                status_code=500,
                detail=f"AI processing failed: {str(e)}",
            )

    # Generate PDF and LaTeX
    try:
        pdf_filename = generate_pdf(tailored_data)
        tex_filename = generate_latex(tailored_data)
    except Exception:
        raise HTTPException(status_code=500, detail="Failed to generate resume files.")

    # Store result
    job_id = uuid.uuid4().hex[:12]
    job_store[job_id] = {
        "tailored_data": tailored_data,
        "pdf_filename": pdf_filename,
        "tex_filename": tex_filename,
    }

    return {
        "job_id": job_id,
        "tailored_data": tailored_data,
        "pdf_url": f"/api/download/{job_id}",
        "tex_url": f"/api/download/{job_id}/tex",
    }


@router.get("/download/{job_id}")
async def download_pdf(job_id: str):
    """Download the tailored resume PDF."""
    if job_id not in job_store:
        raise HTTPException(status_code=404, detail="Job not found.")

    pdf_filename = job_store[job_id]["pdf_filename"]
    filepath = os.path.join(settings.OUTPUT_DIR, pdf_filename)

    if not os.path.exists(filepath):
        raise HTTPException(status_code=404, detail="PDF file not found.")

    return FileResponse(
        filepath,
        media_type="application/pdf",
        filename="tailored_resume.pdf",
    )


@router.get("/download/{job_id}/tex")
async def download_tex(job_id: str):
    """Download the tailored resume as a LaTeX (.tex) file for Overleaf."""
    if job_id not in job_store:
        raise HTTPException(status_code=404, detail="Job not found.")

    tex_filename = job_store[job_id]["tex_filename"]
    filepath = os.path.join(settings.OUTPUT_DIR, tex_filename)

    if not os.path.exists(filepath):
        raise HTTPException(status_code=404, detail="LaTeX file not found.")

    return FileResponse(
        filepath,
        media_type="application/x-tex",
        filename="tailored_resume.tex",
    )


@router.get("/result/{job_id}")
async def get_result(job_id: str):
    """Get the tailored resume data for a previous job."""
    if job_id not in job_store:
        raise HTTPException(status_code=404, detail="Job not found.")

    return {
        "tailored_data": job_store[job_id]["tailored_data"],
        "pdf_url": f"/api/download/{job_id}",
    }
