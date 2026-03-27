from fastapi import FastAPI, Response
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import create_engine, Column, Integer, String, Float
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker

DATABASE_URL = "sqlite:///./students.db"
engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

class Student(Base):
    __tablename__ = "students"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String)
    grade = Column(Float)
    subject = Column(String)

Base.metadata.create_all(bind=engine)

db = SessionLocal()
if not db.query(Student).first():
    db.add_all([
        Student(name="An", grade=9.5, subject="Toan"),
        Student(name="Bình", grade=8.0, subject="Ly")
    ])
    db.commit()

app = FastAPI()
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_credentials=True, allow_methods=["*"], allow_headers=["*"])

@app.get("/login")
def login(response: Response):
    # Intentionally vulnerable for lab: cookie readable by JavaScript.
    # lax: hop le tren http://localhost (Chrome thuong tu choi SameSite=None + Secure=False)
    response.set_cookie(key="session_id", value="SECRET_STUDENT_TOKEN_999", samesite="lax", secure=False)
    return {"status": "Logged in!"}

@app.get("/api/search")
def search(subject: str):
    results = db.query(Student).filter(Student.subject.contains(subject)).all()
    return {
        "msg": f"Ket qua cho mon: {subject}",
        "data": [{"name": s.name, "grade": s.grade, "subject": s.subject} for s in results],
    }


@app.get("/search")
def search_alias(subject: str):
    return search(subject)
