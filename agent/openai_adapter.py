"""
OpenAI API Adapter for ADK Sports Agent

This service provides an OpenAI-compatible API endpoint that translates
requests from Open WebUI to the ADK agent backend format (ag-ui-adk).

Architecture:
  Open WebUI → OpenAI Adapter (this service) → ADK Agent Backend (ag-ui-adk) → Gemini LLM
"""

import os
import json
import time
import uuid
import httpx
from typing import AsyncIterator, Dict, List, Optional
from fastapi import FastAPI, Request
from fastapi.responses import StreamingResponse, JSONResponse
from pydantic import BaseModel
from dotenv import load_dotenv

load_dotenv()

# Configuration
ADK_BACKEND_URL = os.getenv("ADK_BACKEND_URL", "http://localhost:8000")
ADAPTER_PORT = int(os.getenv("ADAPTER_PORT", "8001"))

app = FastAPI(
    title="OpenAI Adapter for Sports Agent",
    description="OpenAI-compatible API adapter for ADK Sports Agent",
    version="1.0.0"
)

# ==================== Models ====================

class Message(BaseModel):
    role: str
    content: str
    name: Optional[str] = None


class ChatCompletionRequest(BaseModel):
    model: str
    messages: List[Message]
    temperature: Optional[float] = 0.7
    top_p: Optional[float] = 1.0
    max_tokens: Optional[int] = None
    stream: Optional[bool] = False
    user: Optional[str] = None


class Model(BaseModel):
    id: str
    object: str = "model"
    created: int
    owned_by: str


# ==================== Endpoints ====================

@app.get("/")
async def root():
    """Health check endpoint"""
    return {
        "status": "online",
        "service": "OpenAI Adapter for Sports Agent",
        "backend_url": ADK_BACKEND_URL,
        "version": "1.0.0"
    }


@app.get("/v1/models")
async def list_models():
    """List available models (OpenAI-compatible)"""
    return {
        "object": "list",
        "data": [
            {
                "id": "sports-agent",
                "object": "model",
                "created": int(time.time()),
                "owned_by": "adk-sports-bot"
            }
        ]
    }


@app.post("/v1/chat/completions")
async def chat_completions(request: ChatCompletionRequest):
    """
    OpenAI-compatible chat completions endpoint.
    Translates OpenAI format to ag-ui-adk format and streams responses.
    """
    try:
        # Generate unique IDs for this conversation
        thread_id = str(uuid.uuid4())
        run_id = str(uuid.uuid4())

        # Transform OpenAI messages to ag-ui-adk format
        adk_messages = []
        for idx, msg in enumerate(request.messages):
            if msg.role == "user":
                adk_messages.append({
                    "role": "user",
                    "id": request.user or "openwebui-user",
                    "content": msg.content
                })
            elif msg.role == "assistant":
                # Assistant messages also need an ID for conversation history
                adk_messages.append({
                    "role": "assistant",
                    "id": f"assistant-{idx}",
                    "content": msg.content
                })

        # Prepare ag-ui-adk request
        adk_request = {
            "threadId": thread_id,
            "runId": run_id,
            "state": {},
            "messages": adk_messages,
            "tools": [],
            "context": [],
            "forwardedProps": {}
        }

        # Handle streaming vs non-streaming
        if request.stream:
            return StreamingResponse(
                stream_adk_response(adk_request, request.model),
                media_type="text/event-stream"
            )
        else:
            return await get_adk_response(adk_request, request.model)

    except Exception as e:
        return JSONResponse(
            status_code=500,
            content={
                "error": {
                    "message": str(e),
                    "type": "server_error",
                    "code": 500
                }
            }
        )


# ==================== ADK Communication ====================

async def get_adk_response(adk_request: Dict, model: str) -> JSONResponse:
    """
    Send non-streaming request to ADK backend and return full response.
    ADK backend returns SSE format, so we need to parse it.
    """
    async with httpx.AsyncClient(timeout=120.0) as client:
        try:
            # Collect all message content from SSE stream
            assistant_message = ""

            async with client.stream(
                "POST",
                f"{ADK_BACKEND_URL}/",
                json=adk_request,
                headers={"Content-Type": "application/json"}
            ) as response:
                response.raise_for_status()

                buffer = ""
                async for chunk in response.aiter_text():
                    buffer += chunk

                    # Process complete SSE messages
                    while "\n\n" in buffer:
                        message, buffer = buffer.split("\n\n", 1)

                        if message.startswith("data: "):
                            data_str = message[6:].strip()

                            try:
                                data = json.loads(data_str)

                                # Extract content based on event type from ag-ui-adk
                                if data.get("type") == "TEXT_MESSAGE_CONTENT":
                                    # This is the main message content from the agent
                                    if "delta" in data:
                                        assistant_message += data["delta"]
                                elif data.get("type") == "MESSAGE_TEXT":
                                    if "delta" in data:
                                        assistant_message += data["delta"]
                                    elif "text" in data:
                                        assistant_message += data["text"]

                            except json.JSONDecodeError:
                                continue

            # Build OpenAI response
            return JSONResponse(content={
                "id": f"chatcmpl-{uuid.uuid4().hex[:29]}",
                "object": "chat.completion",
                "created": int(time.time()),
                "model": model,
                "choices": [
                    {
                        "index": 0,
                        "message": {
                            "role": "assistant",
                            "content": assistant_message or "I apologize, but I couldn't generate a response."
                        },
                        "finish_reason": "stop"
                    }
                ]
            })

        except httpx.HTTPError as e:
            return JSONResponse(
                status_code=500,
                content={
                    "error": {
                        "message": f"ADK backend error: {str(e)}",
                        "type": "backend_error",
                        "code": 500
                    }
                }
            )


async def stream_adk_response(adk_request: Dict, model: str) -> AsyncIterator[str]:
    """
    Stream responses from ADK backend and convert to OpenAI SSE format.
    """
    chat_id = f"chatcmpl-{uuid.uuid4().hex[:29]}"
    created = int(time.time())

    try:
        async with httpx.AsyncClient(timeout=120.0) as client:
            async with client.stream(
                "POST",
                f"{ADK_BACKEND_URL}/",
                json=adk_request,
                headers={"Content-Type": "application/json"}
            ) as response:
                response.raise_for_status()

                buffer = ""
                async for chunk in response.aiter_text():
                    buffer += chunk

                    # Process complete SSE messages
                    while "\n\n" in buffer:
                        message, buffer = buffer.split("\n\n", 1)

                        # Parse SSE message
                        if message.startswith("data: "):
                            data_str = message[6:].strip()

                            # Skip [DONE] messages
                            if data_str == "[DONE]":
                                continue

                            try:
                                data = json.loads(data_str)

                                # Extract content from ag-ui-adk events
                                content = ""

                                # Handle TEXT_MESSAGE_CONTENT events from ag-ui-adk
                                if data.get("type") == "TEXT_MESSAGE_CONTENT":
                                    # This is the main message content from the agent
                                    if "delta" in data:
                                        content = data["delta"]
                                # Fallback for other potential formats
                                elif "delta" in data and isinstance(data["delta"], str):
                                    content = data["delta"]
                                elif "text" in data:
                                    content = data["text"]

                                # Only send if there's actual content
                                if content:
                                    # Build OpenAI-compatible chunk
                                    chunk_data = {
                                        "id": chat_id,
                                        "object": "chat.completion.chunk",
                                        "created": created,
                                        "model": model,
                                        "choices": [
                                            {
                                                "index": 0,
                                                "delta": {"content": content},
                                                "finish_reason": None
                                            }
                                        ]
                                    }

                                    yield f"data: {json.dumps(chunk_data)}\n\n"

                            except json.JSONDecodeError:
                                # Skip malformed JSON
                                continue

                # Send final chunk with finish_reason
                final_chunk = {
                    "id": chat_id,
                    "object": "chat.completion.chunk",
                    "created": created,
                    "model": model,
                    "choices": [
                        {
                            "index": 0,
                            "delta": {},
                            "finish_reason": "stop"
                        }
                    ]
                }
                yield f"data: {json.dumps(final_chunk)}\n\n"
                yield "data: [DONE]\n\n"

    except httpx.HTTPError as e:
        error_chunk = {
            "error": {
                "message": f"ADK backend error: {str(e)}",
                "type": "backend_error",
                "code": "adk_connection_failed"
            }
        }
        yield f"data: {json.dumps(error_chunk)}\n\n"


# ==================== Error Handlers ====================

@app.exception_handler(Exception)
async def general_exception_handler(request: Request, exc: Exception):
    """Handle general exceptions in OpenAI format"""
    return JSONResponse(
        status_code=500,
        content={
            "error": {
                "message": str(exc),
                "type": "server_error",
                "code": 500
            }
        }
    )


# ==================== Main ====================

if __name__ == "__main__":
    import uvicorn

    print(f"🚀 Starting OpenAI Adapter on port {ADAPTER_PORT}")
    print(f"📡 ADK Backend: {ADK_BACKEND_URL}")
    print(f"🔗 OpenAI API Base URL: http://localhost:{ADAPTER_PORT}/v1")

    uvicorn.run(
        app,
        host="0.0.0.0",
        port=ADAPTER_PORT,
        log_level="info"
    )
