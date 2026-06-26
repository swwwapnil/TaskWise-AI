from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from ..auth import admin_required, get_current_user
from ..database import get_db
from ..models import ActivityLog, Task, User
from ..schemas import TaskCreateRequest


router = APIRouter(
    prefix="/tasks",
    tags=["Tasks"]
)


@router.post("/")
def create_task(
    request: TaskCreateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(admin_required)
):
    assigned_user = db.query(User).filter(User.id == request.assigned_to).first()

    if not assigned_user:
        raise HTTPException(
            status_code=404,
            detail="Assigned user not found"
        )

    task = Task(
        title=request.title,
        description=request.description,
        assigned_to=request.assigned_to,
        created_by=current_user.id,
        status="pending"
    )

    db.add(task)
    db.commit()
    db.refresh(task)

    log = ActivityLog(
        user_id=current_user.id,
        action="Task Created",
        details=f"Task '{task.title}' assigned to user ID {request.assigned_to}"
    )

    db.add(log)
    db.commit()

    return {
        "message": "Task created successfully",
        "task": {
            "id": task.id,
            "title": task.title,
            "description": task.description,
            "status": task.status,
            "assigned_to": task.assigned_to,
            "created_by": task.created_by
        }
    }


@router.get("/")
def get_tasks(
    status: str | None = None,
    assigned_to: int | None = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    query = db.query(Task)

    if current_user.role.name == "User":
        query = query.filter(Task.assigned_to == current_user.id)

    if status:
        query = query.filter(Task.status == status)

    if assigned_to:
        query = query.filter(Task.assigned_to == assigned_to)

    tasks = query.all()

    return {
        "count": len(tasks),
        "tasks": tasks
    }


@router.put("/{task_id}/complete")
def complete_task(
    task_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    task = db.query(Task).filter(Task.id == task_id).first()

    if not task:
        raise HTTPException(
            status_code=404,
            detail="Task not found"
        )

    if current_user.role.name == "User" and task.assigned_to != current_user.id:
        raise HTTPException(
            status_code=403,
            detail="You can only complete your own task"
        )

    task.status = "completed"

    log = ActivityLog(
        user_id=current_user.id,
        action="Task Completed",
        details=f"Task ID {task.id} marked as completed"
    )

    db.add(log)
    db.commit()
    db.refresh(task)

    return {
        "message": "Task marked as completed",
        "task_id": task.id,
        "status": task.status
    }