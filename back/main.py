import os
from pathlib import Path

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from groq import AsyncGroq

from database import clear_history, get_history, init_db, save_exchange
from models import Candidate, ChatRequest
from prompt import build_system_prompt

load_dotenv()
MODEL = os.getenv("GROQ_MODEL", "openai/gpt-oss-120b")
client = AsyncGroq()  # reads GROQ_API_KEY

data_file = Path(__file__).parent / "candidate.json"
candidate = Candidate.model_validate_json(data_file.read_text(encoding="utf-8"))

init_db()

app = FastAPI(title="AI Portfolio Chatbot")
app.add_middleware(
    CORSMiddleware,
    allow_origins=[os.getenv("FRONTEND_URL", "http://localhost:5173")],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def health():
    return {"status": "ok"}


@app.post("/chat")
async def chat(request: ChatRequest):
    system = build_system_prompt(candidate, request.job_description)
    messages = [{"role": "system", "content": system}]
    messages += get_history(request.session_id)
    messages.append({"role": "user", "content": request.message})

    async def generate():
        answer = ""
        try:
            stream = await client.chat.completions.create(
                model=MODEL, messages=messages, temperature=0.2, stream=True
            )
            async for chunk in stream:
                if chunk.choices and chunk.choices[0].delta.content:
                    text = chunk.choices[0].delta.content
                    answer += text
                    yield text
            save_exchange(request.session_id, request.message, answer)
        except Exception as error:
            print("Groq error:", error)
            yield "\n[Sorry, something went wrong. Please try again.]"

    return StreamingResponse(generate(), media_type="text/plain")


@app.get("/history/{session_id}")
def history(session_id: str):
    return get_history(session_id)


@app.delete("/history/{session_id}")
def delete_history(session_id: str):
    clear_history(session_id)
    return {"status": "cleared"}
