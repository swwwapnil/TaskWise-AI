import os
import shutil

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile, status
from sqlalchemy.orm import Session

from ..auth import get_current_user, require_role
from ..database import get_db
from ..models import ActivityLog, Document, User
from ..services.embedding_service import add_document_to_vector_db


router = APIRouter(
    prefix="/documents",
    tags=["Documents"]
)


UPLOAD_FOLDER = "app/uploads"


@router.post("/upload")
def upload_document(
    title: str = Form(...),
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("Admin"))
):
    # For this project, I am allowing only txt files because AI search reads text directly.
    if not file.filename.endswith(".txt"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only .txt files are allowed"
        )

    # Creating upload folder if it does not exist.
    os.makedirs(UPLOAD_FOLDER, exist_ok=True)

    safe_filename = os.path.basename(file.filename)
    file_path = os.path.join(UPLOAD_FOLDER, safe_filename)

    # Saving the uploaded file in the local uploads folder.
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    # Saving document details in MySQL.
    document = Document(
        title=title,
        filename=safe_filename,
        file_path=file_path,
        uploaded_by=current_user.id
    )

    db.add(document)
    db.commit()
    db.refresh(document)

    # Reading the file content so it can be added to AI search.
    with open(file_path, "r", encoding="utf-8") as uploaded_file:
        text_content = uploaded_file.read()

    # Creating embeddings and storing them in ChromaDB.
    add_document_to_vector_db(document.id, text_content)

    # Saving upload activity for basic tracking.
    activity = ActivityLog(
        user_id=current_user.id,
        action=f"Uploaded document '{safe_filename}'"
    )

    db.add(activity)
    db.commit()

    return {
        "message": "Document uploaded successfully",
        "document": {
            "id": document.id,
            "title": document.title,
            "filename": document.filename,
            "file_path": document.file_path,
            "uploaded_by": document.uploaded_by
        }
    }


@router.get("/")
def get_documents(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Showing uploaded documents to logged-in users.
    documents = db.query(Document).order_by(Document.uploaded_at.desc()).all()

    return {
        "count": len(documents),
        "documents": [
            {
                "id": document.id,
                "title": document.title,
                "filename": document.filename,
                "file_path": document.file_path,
                "uploaded_by": document.uploaded_by,
                "uploaded_at": document.uploaded_at
            }
            for document in documents
        ]
    }