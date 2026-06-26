from pydantic import BaseModel

#Schema used when user sends login details. It uses as mendatory filed should be string
class LoginRequest(BaseModel):
    email: str
    password: str


class LoginResponse(BaseModel):
    access_token: str
    token_type: str
    role: str
    name: str

from typing import Optional


class TaskCreateRequest(BaseModel):
    title: str
    description: str
    assigned_to: int

#Schema used when returning task details from the API.
class TaskResponse(BaseModel):
    id: int
    title: str
    description: Optional[str]
    status: str
    assigned_to: int
    created_by: int

    class Config:
        from_attributes = True


class DocumentResponse(BaseModel):
    id: int
    title: str
    file_name: str
    file_path: str
    uploaded_by: int

    class Config:
        from_attributes = True