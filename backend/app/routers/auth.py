from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..database import get_db
from ..models.user import User
from ..schemas.user import LoginRequest, LoginResponse, UserOut

router = APIRouter(prefix="/auth", tags=["auth"])

# Hardcoded users (as per assignment)
HARDCODED_USERS = [
    {"id": 1, "name": "Shreyas Wakhare", "email": "shreyas@kanban.com", "password": "password123"},
    {"id": 2, "name": "Arun Kumar",      "email": "arun@kanban.com",    "password": "password123"},
    {"id": 3, "name": "Priya Sharma",    "email": "priya@kanban.com",   "password": "password123"},
    {"id": 4, "name": "Rahul Mehta",     "email": "rahul@kanban.com",   "password": "password123"},
]

@router.post("/login", response_model=LoginResponse)
def login(req: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == req.email).first()
    if not user or user.password != req.password:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    token = f"token_{user.id}_{user.email}"
    return LoginResponse(token=token, user=UserOut.model_validate(user))

@router.get("/users", response_model=list[UserOut])
def get_users(db: Session = Depends(get_db)):
    return db.query(User).all()
