from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from ..auth import get_current_user
from ..database import get_db
from ..models import ActivityLog, SearchLog, User
from ..services.embedding_service import search_documents


router = APIRouter(
    prefix="/search",
    tags=["Search"]
)


@router.get("/")
def search_knowledge_base(
    query: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Searching the uploaded document chunks using semantic search.
    results = search_documents(query)

    # Saving the searched query so it can be shown later in analytics.
    search_log = SearchLog(
        user_id=current_user.id,
        query=query
    )

    # Saving search activity for basic user action tracking.
    activity_log = ActivityLog(
        user_id=current_user.id,
        action=f"Searched for '{query}'"
    )

    db.add(search_log)
    db.add(activity_log)
    db.commit()

    documents = results.get("documents", [[]])[0]
    metadatas = results.get("metadatas", [[]])[0]

    unique_results = []
    unique_metadatas = []

    # Removing duplicate answers before sending them to frontend.
    for index, document in enumerate(documents):
        if document not in unique_results:
            unique_results.append(document)
            unique_metadatas.append(metadatas[index])

    return {
        "query": query,
        "results": unique_results,
        "metadatas": unique_metadatas
    }