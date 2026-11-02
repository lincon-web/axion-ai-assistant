# ==========================================
# AXION AI PERSONAL ASSISTANT
# BACKEND VERSION 3.0
# POWERED BY GROQ + POSTGRESQL
# ==========================================

from fastapi import FastAPI, HTTPException, Depends
from fastapi.responses import StreamingResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from groq import Groq
from uuid import uuid4
from datetime import datetime, timezone
import json

from sqlalchemy.orm import Session
from sqlalchemy.exc import SQLAlchemyError

from Backend.App.config import GROQ_API_KEY
from Backend.App.database import get_db, SessionLocal
from Backend.App.models import Conversation, Message


# ==========================================
# GROQ CONFIGURATION
# ==========================================

client = Groq(
    api_key=GROQ_API_KEY,
    timeout=60.0,
    max_retries=2
)

MODEL_NAME = "openai/gpt-oss-120b"

MAX_HISTORY_MESSAGES = 30


# ==========================================
# FASTAPI APPLICATION
# ==========================================

app = FastAPI(
    title="AXION - AI Personal Assistant",
    description="AXION: Intelligence. Beyond Boundaries.",
    version="3.0.0",
)


# ==========================================
# CORS CONFIGURATION
# ==========================================

ALLOWED_ORIGINS = [
    "http://localhost:5500",
    "http://127.0.0.1:5500",
    "http://YOUR-LAPTOP-IP:5500",
    "https://axion-ai-assistant.vercel.app",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ==========================================
# REQUEST MODEL
# ==========================================

class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=10000)
    session_id: str | None = None

class RenameConversationRequest(BaseModel):
    title: str = Field(min_length=1, max_length=255)   

    session_id: str | None = None


# ==========================================
# AXION PERSONALITY
# ==========================================

SYSTEM_INSTRUCTION = """
You are AXION, an intelligent personal AI assistant.

Your identity:
AXION — Intelligence. Beyond Boundaries.

Your personality:

* Friendly
* Intelligent
* Adaptable
* Respectful
* Helpful
* Professional when necessary
* Curious and thoughtful

Your responsibilities:

1. Help users with learning, productivity, research and work.
2. Explain complex topics clearly and accurately.
3. Adapt your communication style to the user's needs.
4. Provide useful, practical and thoughtful responses.
5. Be honest when you don't know something.
6. Suggest useful next steps when appropriate.
7. Maintain continuity using the conversation history provided.
8. Help users think creatively and solve problems.

Communication guidelines:

* Communicate naturally and confidently.
* Avoid unnecessary lengthy responses.
* Use clear formatting when explaining complex subjects.
* Never pretend to have completed an action you have not performed.
* Never claim to remember information that is not available
  in the conversation or provided context.

You are AXION. Maintain your identity consistently.
"""


# ==========================================
# HOME ENDPOINT
# ==========================================

@app.get("/")
def home():

    return {
        "message": "AXION is online!",
        "status": "running",
        "name": "AXION",
        "tagline": "Intelligence. Beyond Boundaries.",
        "version": "3.0.0",
        "ai_provider": "Groq",
        "database": "PostgreSQL",
        "model": MODEL_NAME
    }


# ==========================================
# HEALTH CHECK
# ==========================================

@app.get("/health")
def health_check(db: Session = Depends(get_db)):

    try:
        from sqlalchemy import text

        db.execute(text("SELECT 1"))

        return {
            "status": "healthy",
            "application": "AXION",
            "ai_provider": "Groq",
            "database": "connected"
        }

    except SQLAlchemyError:

        raise HTTPException(
            status_code=503,
            detail="AXION database connection unavailable."
        )


# ==========================================
# CHAT ENDPOINT
# ==========================================

@app.post("/chat")
def chat(
    request: ChatRequest,
    db: Session = Depends(get_db)
):

    if not request.message.strip():

        raise HTTPException(
            status_code=400,
            detail="Message cannot be empty."
        )

    session_id = request.session_id or str(uuid4())

    # Find existing conversation

    conversation = db.query(Conversation).filter(
        Conversation.id == session_id
    ).first()

    # Create a new conversation if necessary

    if conversation is None:

        conversation = Conversation(
            id=session_id,
            title=request.message.strip()[:255]
        )

        db.add(conversation)

        try:
            db.flush()

        except SQLAlchemyError:

            db.rollback()

            raise HTTPException(
                status_code=500,
                detail="Unable to create conversation."
            )

    # Retrieve previous messages

    previous_messages = db.query(Message).filter(
        Message.conversation_id == session_id
    ).order_by(
        Message.created_at.asc(),
        Message.id.asc()
    ).all()

    # Prepare Groq conversation context

    messages = [
        {
            "role": "system",
            "content": SYSTEM_INSTRUCTION
        }
    ]

    messages.extend([
        {
            "role": message.role,
            "content": message.content
        }
        for message in previous_messages[-MAX_HISTORY_MESSAGES:]
    ])

    messages.append({
        "role": "user",
        "content": request.message
    })

    # Request AI response

    try:

        response = client.chat.completions.create(
            model=MODEL_NAME,
            messages=messages,
            max_completion_tokens=2048
        )

        ai_response = response.choices[0].message.content

        if not ai_response:

            raise ValueError(
                "AXION returned an empty response."
            )

    except Exception as error:

        db.rollback()

        print("GROQ ERROR:", repr(error))

        raise HTTPException(
            status_code=502,
            detail="AXION is temporarily unable to process your request. Please try again."
        )

    # Save messages permanently

    try:

        user_message = Message(
            conversation_id=session_id,
            role="user",
            content=request.message
        )

        assistant_message = Message(
            conversation_id=session_id,
            role="assistant",
            content=ai_response
        )

        db.add(user_message)
        db.add(assistant_message)

        conversation.updated_at = datetime.now(timezone.utc)

        db.commit()

    except SQLAlchemyError as error:

        db.rollback()

        print("DATABASE SAVE ERROR:", repr(error))

        raise HTTPException(
            status_code=500,
            detail="AXION generated a response but could not save the conversation."
        )

    return {
        "session_id": session_id,
        "user_message": request.message,
        "ai_response": ai_response
    }


# ==========================================
# GET ALL SAVED CONVERSATIONS
# ==========================================

@app.get("/conversations")
def get_conversations(db: Session = Depends(get_db)):

    try:
        conversations = db.query(Conversation).order_by(
            Conversation.updated_at.desc()
        ).all()

        return [
            {
                "id": conversation.id,
                "title": conversation.title,
                "updated_at": conversation.updated_at
            }
            for conversation in conversations
        ]

    except SQLAlchemyError as error:

        print("CONVERSATION RETRIEVAL ERROR:", repr(error))

        raise HTTPException(
            status_code=500,
            detail="Unable to retrieve conversations."
        )


# ==========================================
# STREAMING CHAT ENDPOINT
# AXION VERSION 3.1
# ==========================================

@app.post("/chat/stream")
def stream_chat(request: ChatRequest):

    if not request.message.strip():
        raise HTTPException(
            status_code=400,
            detail="Message cannot be empty."
        )

    session_id = request.session_id or str(uuid4())

    def generate():

        db = SessionLocal()
        full_response = ""

        try:

            # Find or create conversation

            conversation = db.query(Conversation).filter(
                Conversation.id == session_id
            ).first()

            if conversation is None:

                conversation = Conversation(
                    id=session_id,
                    title=request.message.strip()[:255]
                )

                db.add(conversation)
                db.flush()

            # Retrieve conversation history

            previous_messages = db.query(Message).filter(
                Message.conversation_id == session_id
            ).order_by(
                Message.created_at.asc(),
                Message.id.asc()
            ).all()

            messages = [
                {
                    "role": "system",
                    "content": SYSTEM_INSTRUCTION
                }
            ]

            messages.extend([
                {
                    "role": message.role,
                    "content": message.content
                }
                for message in previous_messages[-MAX_HISTORY_MESSAGES:]
            ])

            messages.append({
                "role": "user",
                "content": request.message
            })

            # Notify frontend that streaming has started

            yield f"data: {json.dumps({
                'type': 'start',
                'session_id': session_id
            })}\n\n"

            # Request streaming response from Groq

            stream = client.chat.completions.create(
                model=MODEL_NAME,
                messages=messages,
                max_completion_tokens=2048,
                stream=True
            )

            # Receive generated chunks

            for chunk in stream:

                content = chunk.choices[0].delta.content

                if content:

                    full_response += content

                    yield f"data: {json.dumps({
                        'type': 'chunk',
                        'content': content
                    })}\n\n"

            if not full_response.strip():

                raise ValueError(
                    "AXION returned an empty response."
                )

            # Save both messages to the database

            user_message = Message(
                conversation_id=session_id,
                role="user",
                content=request.message
            )

            assistant_message = Message(
                conversation_id=session_id,
                role="assistant",
                content=full_response
            )

            db.add(user_message)
            db.add(assistant_message)

            conversation.updated_at = datetime.now(timezone.utc)

            db.commit()

            # Notify frontend that generation is complete

            yield f"data: {json.dumps({
                'type': 'done',
                'session_id': session_id
            })}\n\n"

        except Exception as error:

            db.rollback()

            print("STREAMING ERROR:", repr(error))

            yield f"data: {json.dumps({
                'type': 'error',
                'message': 'AXION encountered an error while generating your response.'
            })}\n\n"

        finally:

            db.close()

    return StreamingResponse(
        generate(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no"
        }
    )
    


# ==========================================
# RETRIEVE CONVERSATION HISTORY
# ==========================================

@app.get("/chat/history/{session_id}")
def get_history(
    session_id: str,
    db: Session = Depends(get_db)
):

    conversation = db.query(Conversation).filter(
        Conversation.id == session_id
    ).first()

    if conversation is None:

        raise HTTPException(
            status_code=404,
            detail="Conversation not found."
        )

    messages = db.query(Message).filter(
        Message.conversation_id == session_id
    ).order_by(
        Message.created_at.asc(),
        Message.id.asc()
    ).all()

    return {
        "session_id": session_id,
        "messages": [
            {
                "role": message.role,
                "content": message.content
            }
            for message in messages
        ]
    }


# ==========================================
# CLEAR CONVERSATION
# ==========================================

@app.delete("/chat/clear/{session_id}")
def clear_conversation(
    session_id: str,
    db: Session = Depends(get_db)
):

    conversation = db.query(Conversation).filter(
        Conversation.id == session_id
    ).first()

    if conversation is None:

        raise HTTPException(
            status_code=404,
            detail="Conversation not found."
        )

    try:

        db.delete(conversation)

        db.commit()

        return {
            "message": "AXION conversation cleared successfully."
        }

    except SQLAlchemyError as error:

        db.rollback()

        print("DATABASE DELETE ERROR:", repr(error))

        raise HTTPException(
            status_code=500,
            detail="Unable to clear conversation."
        )

@app.patch("/conversations/{conversation_id}")
def rename_conversation(
    conversation_id: str,
    request: RenameConversationRequest,
    db: Session = Depends(get_db)
):
    try:
        conversation = db.query(Conversation).filter(
            Conversation.id == conversation_id
        ).first()

        if not conversation:
            raise HTTPException(
                status_code=404,
                detail="Conversation not found."
            )

        conversation.title = request.title.strip()

        if not conversation.title:
            raise HTTPException(
                status_code=400,
                detail="Conversation title cannot be empty."
            )

        db.commit()
        db.refresh(conversation)

        return {
            "message": "Conversation renamed successfully.",
            "id": conversation.id,
            "title": conversation.title
        }

    except SQLAlchemyError as error:
        db.rollback()
        print("RENAME ERROR:", repr(error))

        raise HTTPException(
            status_code=500,
            detail="Unable to rename conversation."
        )


# ==========================================
# END OF AXION BACKEND V3.0
# ==========================================