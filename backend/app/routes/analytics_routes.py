from fastapi import APIRouter, Depends
from sqlalchemy import func
from sqlalchemy.orm import Session

from ..auth import require_role
from ..database import get_db
from ..models import SearchLog, Task, User


router = APIRouter(
    prefix="/analytics",
    tags=["Analytics"]
)


@router.get("/")
def get_analytics(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role("Admin"))
):
    # Getting task numbers for the admin dashboard.
    total_tasks = db.query(Task).count()

    completed_tasks = (
        db.query(Task)
        .filter(Task.status == "completed")
        .count()
    )

    pending_tasks = (
        db.query(Task)
        .filter(Task.status == "pending")
        .count()
    )

    # Finding the most searched queries from search logs.
    most_searched_queries = (
        db.query(
            SearchLog.query,
            func.count(SearchLog.query).label("count")
        )
        .group_by(SearchLog.query)
        .order_by(func.count(SearchLog.query).desc())
        .limit(5)
        .all()
    )

    search_data = []

    # Converting database result into a simple list for frontend.
    for item in most_searched_queries:
        search_data.append({
            "query": item.query,
            "count": item.count
        })

    return {
        "total_tasks": total_tasks,
        "completed_tasks": completed_tasks,
        "pending_tasks": pending_tasks,
        "most_searched_queries": search_data
    }