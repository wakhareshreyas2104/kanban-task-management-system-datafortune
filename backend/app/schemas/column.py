from pydantic import BaseModel
from typing import Optional, List
from .task import TaskOut

class ColumnBase(BaseModel):
    title: str
    order: Optional[int] = 0

class ColumnCreate(ColumnBase):
    pass

class ColumnUpdate(BaseModel):
    title: Optional[str] = None
    order: Optional[int] = None

class ColumnOut(ColumnBase):
    id: int
    tasks: List[TaskOut] = []
    class Config:
        from_attributes = True
