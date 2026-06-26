from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from ..auth import create_access_token, verify_password
from ..database import get_db
from ..models import ActivityLog, User
from ..schemas import LoginRequest


router = APIRouter(
    prefix="/auth",
    tags=["Authentication"]
)


@router.post("/login")
def login_user(
    request: LoginRequest,
    db: Session = Depends(get_db)
):
    # First checking if the user exists with this email.
    user = (
        db.query(User)
        .filter(User.email == request.email)
        .first()
    )

    # Keeping same message for wrong email or password.
    if user is None or not verify_password(request.password, user.password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )

    # Creating token after successful login.
    access_token = create_access_token({
        "user_id": user.id,
        "email": user.email,
        "role": user.role.name
    })

    # Saving login activity so we can track basic user actions.
    activity = ActivityLog(
        user_id=user.id,
        action=f"{user.email} logged in successfully"
    )

    db.add(activity)
    db.commit()

    return {
        "access_token": access_token,
        "token_type": "bearer",
        "role": user.role.name,
        "name": user.name
    }