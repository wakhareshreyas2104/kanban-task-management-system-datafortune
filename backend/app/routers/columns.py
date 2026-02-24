from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from ..database import get_db
from ..models.column import Column_
from ..schemas.column import ColumnCreate, ColumnUpdate, ColumnOut

router = APIRouter(prefix="/columns", tags=["columns"])

@router.get("/", response_model=List[ColumnOut])
def get_columns(db: Session = Depends(get_db)):
    return db.query(Column_).order_by(Column_.order).all()

@router.post("/", response_model=ColumnOut)
def create_column(col: ColumnCreate, db: Session = Depends(get_db)):
    db_col = Column_(**col.model_dump())
    db.add(db_col)
    db.commit()
    db.refresh(db_col)
    return db_col

@router.put("/{col_id}", response_model=ColumnOut)
def update_column(col_id: int, col: ColumnUpdate, db: Session = Depends(get_db)):
    db_col = db.query(Column_).filter(Column_.id == col_id).first()
    if not db_col:
        raise HTTPException(status_code=404, detail="Column not found")
    for key, value in col.model_dump(exclude_unset=True).items():
        setattr(db_col, key, value)
    db.commit()
    db.refresh(db_col)
    return db_col

@router.delete("/{col_id}")
def delete_column(col_id: int, db: Session = Depends(get_db)):
    db_col = db.query(Column_).filter(Column_.id == col_id).first()
    if not db_col:
        raise HTTPException(status_code=404, detail="Column not found")
    db.delete(db_col)
    db.commit()
    return {"message": "Column deleted"}
