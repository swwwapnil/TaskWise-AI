import os

from fastapi import (
    APIRouter, Depends, File, Form,
    HTTPException, UploadFile
)
from sqlalchemy.orm import Session

from ..auth import get_current_user, require_role
from ..database import get_db
from ..models import ActivityLog, Document, User
from ..services.embedding_service import add_document_to_vector_db


router = APIRouter(
    prefix="/documents",
    tags=["Documents"]
)

MAX_FILE_SIZE = 16 * 1024


@router.post("/upload")
def upload_document(
    title: str = Form(...),
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("Admin"))
):
    # Validate file type.
    if not file.filename or not file.filename.lower().endswith(".txt"):
        raise HTTPException(
            status_code=400,
            detail="Only .txt files are allowed"
        )

    # Read file directly into memory.
    content = file.file.read(MAX_FILE_SIZE + 1)

    if len(content) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=413,
            detail="Maximum file size is 16 KB"
        )

    try:
        text_content = content.decode("utf-8-sig")
    except UnicodeDecodeError:
        raise HTTPException(
            status_code=400,
            detail="Invalid text file encoding"
        )

    if not text_content.strip():
        raise HTTPException(
            status_code=400,
            detail="Document cannot be empty"
        )

    safe_filename = os.path.basename(file.filename)

    # Save document metadata in TiDB.
    document = Document(
        title=title,
        file_name=safe_filename,
        file_path="qdrant",
        uploaded_by=current_user.id
    )

    try:
        db.add(document)
        db.flush()

        document.file_path = (
            f"qdrant://documents/{document.id}"
        )

        # Store embeddings in Qdrant Cloud.
        add_document_to_vector_db(
            document.id,
            text_content
        )

        activity = ActivityLog(
            user_id=current_user.id,
            action=f"Uploaded document '{safe_filename}'"
        )

        db.add(activity)
        db.commit()
        db.refresh(document)

    except Exception:
        db.rollback()

        raise HTTPException(
            status_code=500,
            detail="Document processing failed"
        )

    return {
        "message": "Document uploaded successfully",
        "document": {
            "id": document.id,
            "title": document.title,
            "filename": document.file_name,
            "file_path": document.file_path,
            "uploaded_by": document.uploaded_by
        }
    }


@router.get("/")
def get_documents(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    documents = db.query(Document).order_by(
        Document.created_at.desc()
    ).all()

    return {
        "count": len(documents),
        "documents": [
            {
                "id": document.id,
                "title": document.title,
                "filename": document.file_name,
                "file_path": document.file_path,
                "uploaded_by": document.uploaded_by,
                "uploaded_at": document.created_at
            }
            for document in documents
        ]
    }