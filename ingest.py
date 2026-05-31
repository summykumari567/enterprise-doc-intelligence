import os, fitz, docx, hashlib
from openai import OpenAI
from pinecone import Pinecone
from dotenv import load_dotenv

load_dotenv()

client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))
pc = Pinecone(api_key=os.getenv("PINECONE_API_KEY"))
index = pc.Index(os.getenv("PINECONE_INDEX", "doc-intelligence"))

CHUNK_SIZE = 500

def extract_text(path):
    if path.endswith(".pdf"):
        doc = fitz.open(path)
        return "\n".join(p.get_text() for p in doc)
    elif path.endswith(".docx"):
        doc = docx.Document(path)
        return "\n".join(p.text for p in doc.paragraphs if p.text.strip())
    else:
        with open(path, "r", encoding="utf-8", errors="ignore") as f:
            return f.read()

def chunk_text(text):
    words = text.split()
    chunks, current, count = [], [], 0
    for word in words:
        current.append(word)
        count += len(word) + 1
        if count >= CHUNK_SIZE:
            chunks.append(" ".join(current))
            current, count = [], 0
    if current:
        chunks.append(" ".join(current))
    return chunks

def embed(texts):
    res = client.embeddings.create(input=texts, model="text-embedding-3-small")
    return [r.embedding for r in res.data]

def ingest_file(path, filename):
    chunks = chunk_text(extract_text(path))
    if not chunks:
        return 0
    embeddings = embed(chunks)
    vectors = [
        {
            "id": hashlib.md5(f"{filename}-{i}".encode()).hexdigest(),
            "values": emb,
            "metadata": {"filename": filename, "chunk": i, "text": chunk}
        }
        for i, (chunk, emb) in enumerate(zip(chunks, embeddings))
    ]
    index.upsert(vectors=vectors)
    return len(vectors)