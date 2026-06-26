from fastapi import APIRouter, Depends

from ..auth import admin_required, user_required
from ..models import User


router = APIRouter(
    prefix="/test",
    tags=["RBAC Test"]
)

#This routes checks wheather the loged-in user has  ADMIN permission
@router.get("/admin")
def admin_test(current_user: User = Depends(admin_required)):
    return {
        "message": "Admin access granted",
        "user": current_user.name,
        "role": current_user.role.name
    }

#This checks weather the loggd-in user has valid JWT-token.
@router.get("/user")
def user_test(current_user: User = Depends(user_required)):
    return {
        "message": "User access granted",
        "user": current_user.name,
        "role": current_user.role.name
    }