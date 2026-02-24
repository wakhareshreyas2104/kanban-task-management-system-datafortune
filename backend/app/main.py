from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .database import engine, SessionLocal, Base
from .models import user, task, column
from .routers import auth, tasks, columns, websocket

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Kanban Task Management API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(tasks.router)
app.include_router(columns.router)
app.include_router(websocket.router)

# Seed default data on startup
def seed_data():
    db = SessionLocal()
    try:
        # Seed users if empty
        if db.query(user.User).count() == 0:
            users = [
                user.User(name="Shreyas Wakhare", email="shreyas@kanban.com", password="password123"),
                user.User(name="Arun Kumar",      email="arun@kanban.com",    password="password123"),
                user.User(name="Priya Sharma",    email="priya@kanban.com",   password="password123"),
                user.User(name="Rahul Mehta",     email="rahul@kanban.com",   password="password123"),
            ]
            db.add_all(users)
            db.commit()

        # Seed columns if empty
        if db.query(column.Column_).count() == 0:
            cols = [
                column.Column_(title="To Do",       order=0),
                column.Column_(title="In Progress",  order=1),
                column.Column_(title="In Review",    order=2),
                column.Column_(title="Done",         order=3),
            ]
            db.add_all(cols)
            db.commit()

            # Seed sample tasks
            col_list = db.query(column.Column_).order_by(column.Column_.order).all()
            sample_tasks = [
                task.Task(title="Setup project structure", priority="high",   column_id=col_list[0].id, order=0),
                task.Task(title="Design login screen",     priority="medium", column_id=col_list[0].id, order=1),
                task.Task(title="Build Kanban board UI",   priority="high",   column_id=col_list[1].id, order=0),
                task.Task(title="Implement drag & drop",   priority="high",   column_id=col_list[1].id, order=1),
                task.Task(title="API integration",         priority="medium", column_id=col_list[2].id, order=0),
                task.Task(title="Write unit tests",        priority="low",    column_id=col_list[3].id, order=0),
            ]
            db.add_all(sample_tasks)
            db.commit()
    finally:
        db.close()

seed_data()

@app.get("/")
def root():
    return {"message": "Kanban Task Management API is running 🚀"}
