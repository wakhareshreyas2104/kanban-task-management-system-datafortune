from pydantic import BaseModel
from typing import Optional, List

class TaskBase(BaseModel):
    title: str
    description: Optional[str] = ""
    priority: Optional[str] = "medium"
    assignee_id: Optional[int] = None
    order: Optional[int] = 0

class TaskCreate(TaskBase):
    column_id: int

class TaskUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    priority: Optional[str] = None
    assignee_id: Optional[int] = None
    column_id: Optional[int] = None
    order: Optional[int] = None

class AssigneeOut(BaseModel):
    id: int
    name: str
    email: str
    class Config:
        from_attributes = True

class TaskOut(TaskBase):
    id: int
    column_id: int
    assignee: Optional[AssigneeOut] = None
    class Config:
        from_attributes = True
