import os
from openai import OpenAI
from pinecone import Pinecone
from dotenv import load_dotenv

load_dotenv()

client = OpenAI(api_key=os.getenv("OPENAI_API_KEY"))
pc = Pinecone(api_key=os.getenv("PINECONE_API_KEY"))
index = pc.Index(os.getenv("PINECONE_INDEX", "doc-intelligence"))

def embed_query(text):
    return client.embeddings.create(input=[text], model="text-embedding-3-small").data[0].embedding

def answer_question(question):
    vec = embed_query(question)
    results = index.query(vector=vec, top_k=5, include_metadata=True)
    context = "\n\n---\n\n".join(m["metadata"]["text"] for m in results["matches"])

    response = client.chat.completions.create(
        model="gpt-4-turbo",
        messages=[
            {"role": "system", "content": f"Answer using ONLY this context. If not found, say so.\n\nCONTEXT:\n{context}"},
            {"role": "user", "content": question}
        ],
        temperature=0.2,
        max_tokens=800
    )
    return {"answer": response.choices[0].message.content, "sources": [m["metadata"]["text"] for m in results["matches"]]}