import os
from fastapi import FastAPI, Depends, HTTPException, status, Path
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from . import models, schemas
from .database import engine, Base
from .deps import get_db, get_current_user_id
from .security import get_password_hash, verify_password, create_access_token

# Create tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="Standup Logs API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[os.getenv("CORS_ORIGIN", "http://localhost:5173"), "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# -------- Auth Endpoints --------
@app.post("/signup", response_model=schemas.Token, status_code=201)
def signup(payload: schemas.UserCreate, db: Session = Depends(get_db)):
    existing = db.query(models.User).filter(models.User.email == payload.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    user = models.User(email=payload.email, hashed_password=get_password_hash(payload.password))
    db.add(user)
    db.commit()
    db.refresh(user)
    token = create_access_token({"sub": str(user.id)})
    return {"access_token": token, "token_type": "bearer"}

@app.post("/login", response_model=schemas.Token)
def login(payload: schemas.UserLogin, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == payload.email).first()
    if not user or not verify_password(payload.password, user.hashed_password):
        raise HTTPException(status_code=400, detail="Incorrect email or password")
    token = create_access_token({"sub": str(user.id)})
    return {"access_token": token, "token_type": "bearer"}

# -------- Logs Endpoints (Protected) --------
@app.get("/logs", response_model=list[schemas.LogOut])
def list_logs(db: Session = Depends(get_db), user_id: int = Depends(get_current_user_id)):
    items = db.query(models.StandupLog).filter(models.StandupLog.user_id == user_id).order_by(models.StandupLog.created_at.desc()).all()
    return items

@app.post("/logs", response_model=schemas.LogOut, status_code=201)
def create_log(body: schemas.LogCreate, db: Session = Depends(get_db), user_id: int = Depends(get_current_user_id)):
    item = models.StandupLog(**body.dict(), user_id=user_id)
    db.add(item)
    db.commit()
    db.refresh(item)
    return item

@app.put("/logs/{log_id}", response_model=schemas.LogOut)
def update_log(
    body: schemas.LogUpdate,
    log_id: int = Path(..., ge=1),
    db: Session = Depends(get_db),
    user_id: int = Depends(get_current_user_id)
):
    item = db.query(models.StandupLog).filter(models.StandupLog.id == log_id, models.StandupLog.user_id == user_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Log not found")
    for k, v in body.dict(exclude_unset=True).items():
        setattr(item, k, v)
    db.commit()
    db.refresh(item)
    return item

@app.delete("/logs/{log_id}", status_code=204)
def delete_log(
    log_id: int = Path(..., ge=1),
    db: Session = Depends(get_db),
    user_id: int = Depends(get_current_user_id)
):
    item = db.query(models.StandupLog).filter(models.StandupLog.id == log_id, models.StandupLog.user_id == user_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Log not found")
    db.delete(item)
    db.commit()
    return None
