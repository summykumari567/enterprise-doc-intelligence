import os, tempfile, psycopg2
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv
from ingest import ingest_file
from query import answer_question

load_dotenv()

app = FastAPI(title="Enterprise Doc Intelligence API")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

def get_db():
    return psycopg2.connect(os.getenv("DATABASE_URL"))

def init_db():
    conn = get_db()
    cur = conn.cursor()
    cur.execute("""
        CREATE TABLE IF NOT EXISTS audit_logs (
            id SERIAL PRIMARY KEY,
            action VARCHAR(50),
            detail TEXT,
            user_name VARCHAR(100) DEFAULT 'admin',
            created_at TIMESTAMP DEFAULT NOW()
        )
    """)
    conn.commit(); cur.close(); conn.close()

def log_action(action, detail, user="admin"):
    try:
        conn = get_db()
        cur = conn.cursor()
        cur.execute("INSERT INTO audit_logs (action, detail, user_name) VALUES (%s, %s, %s)", (action, detail, user))
        conn.commit(); cur.close(); conn.close()
    except Exception as e:
        print(f"Audit log error: {e}")

try:
    init_db()
except Exception as e:
    print(f"DB init skipped: {e}")

@app.get("/health")
def health():
    return {"status": "ok"}

@app.post("/ingest")
async def ingest_documents(files: list[UploadFile] = File(...)):
    total = 0
    for upload in files:
        suffix = os.path.splitext(upload.filename)[1]
        with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp:
            tmp.write(await upload.read())
            tmp_path = tmp.name
        total += ingest_file(tmp_path, upload.filename)
        os.unlink(tmp_path)
        log_action("UPLOAD", upload.filename)
    return {"status": "success", "count": total}

class QueryRequest(BaseModel):
    question: str
    user: str = "admin"

@app.post("/query")
def query_documents(req: QueryRequest):
    if not req.question.strip():
        raise HTTPException(status_code=400, detail="Question cannot be empty.")
    result = answer_question(req.question)
    log_action("QUERY", req.question[:200], req.user)
    return result

@app.get("/audit-logs")
def get_audit_logs(limit: int = 50):
    try:
        conn = get_db()
        cur = conn.cursor()
        cur.execute("SELECT id, action, detail, user_name, created_at FROM audit_logs ORDER BY created_at DESC LIMIT %s", (limit,))
        rows = cur.fetchall()
        cur.close(); conn.close()
        return [{"id": r[0], "action": r[1], "file" if r[1]=="UPLOAD" else "query": r[2], "user": r[3], "time": r[4].strftime("%Y-%m-%d %H:%M") if r[4] else ""} for r in rows]
    except:
        return []