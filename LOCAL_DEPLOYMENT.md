# Local Deployment Guide

This guide covers two ways to run SportsAgent locally: **Docker Compose** (recommended) and **manual setup** (for development).

---

## Prerequisites

- **Docker Desktop** (v20+) with Docker Compose v2
- **Google API Key** for Gemini — get one at [Google AI Studio](https://makersuite.google.com/app/apikey)
- **Git** to clone the repository
- Ports available: `3000`, `3001`, `8000`, `8001`, `8080`

For manual development setup, you also need:
- **Python 3.11+**
- **Node.js 20+** with npm

---

## Option 1: Docker Compose (Recommended)

### Step 1: Clone the Repository

```bash
git clone <your-repo-url> sportsagent
cd sportsagent
```

### Step 2: Configure Environment Variables

Copy or edit the `.env` file in the project root:

```bash
cp .env.example .env   # if an example exists, otherwise edit .env directly
```

Set the required values in `.env`:

```env
# REQUIRED: Your Google Gemini API key
GOOGLE_API_KEY=your-google-api-key-here

# Backend
BACKEND_PORT=8000
BACKEND_URL=http://backend:8000

# Frontend Dashboard
FRONTEND_PORT=3000
NEXT_PUBLIC_COPILOT_RUNTIME_URL=/api/copilotkit

# OpenAI-compatible Adapter (for Open WebUI)
ADAPTER_PORT=8001
ADK_BACKEND_URL=http://backend:8000

# Open WebUI
OPEN_WEBUI_PORT=8080
OPENAI_API_BASE_URL=http://openai-adapter:8001/v1
OPENAI_API_KEY=dummy-key-not-used

# TheSportsDB (free tier key)
THESPORTSDB_API_KEY=3

# NewsAPI (optional, not used — ESPN RSS feeds are used instead)
NEWSAPI_KEY=
```

> **Note:** The `BACKEND_URL`, `ADK_BACKEND_URL`, and `OPENAI_API_BASE_URL` use Docker service names (`backend`, `openai-adapter`) for inter-container communication. Do not change these for Docker deployment.

### Step 3: Build and Start All Services

```bash
docker-compose up --build -d
```

This builds and starts 5 services:

| Service | Container | Port | URL |
|---------|-----------|------|-----|
| Backend (Python/FastAPI) | `betting-agent` | 8000 | http://localhost:8000 |
| Frontend Dashboard (Next.js) | `betting-ui` | 3000 | http://localhost:3000 |
| Chatbot UI (Next.js) | `betting-chatbot` | 3001 | http://localhost:3001 |
| OpenAI Adapter (Python) | `openai-adapter` | 8001 | http://localhost:8001 |
| Open WebUI | `open-webui` | 8080 | http://localhost:8080 |

### Step 4: Verify Services

Wait about 30-60 seconds for all services to initialize, then:

```bash
# Check all containers are running
docker-compose ps

# Check backend logs
docker logs betting-agent

# Check frontend logs
docker logs betting-ui
```

Open in your browser:
- **Dashboard:** http://localhost:3000
- **Chatbot:** http://localhost:3001
- **Open WebUI:** http://localhost:8080

### Step 5: Open WebUI Setup (First Time)

1. Open http://localhost:8080
2. Create an admin account (local only, stored in Docker volume)
3. The `sports-agent` model should appear automatically
4. Start chatting about sports

### Common Docker Commands

```bash
# Stop all services
docker-compose down

# Restart with rebuild (after code changes)
docker-compose up --build -d

# View logs for a specific service
docker logs -f betting-agent       # Backend
docker logs -f betting-ui          # Frontend
docker logs -f openai-adapter      # Adapter
docker logs -f open-webui          # Open WebUI

# Remove all containers and volumes (clean start)
docker-compose down -v
```

---

## Option 2: Manual Setup (Development)

Run each service in a separate terminal. This is useful for development with hot-reloading.

### Step 1: Set Environment Variables

Create a `.env` file in the project root (or export variables in each terminal):

```env
GOOGLE_API_KEY=your-google-api-key-here
BACKEND_URL=http://localhost:8000
NEXT_PUBLIC_COPILOT_RUNTIME_URL=/api/copilotkit
```

### Step 2: Start the Backend

```bash
cd agent
pip install -r requirements.txt
```

Set the API key and start:

```bash
# Linux/macOS
export GOOGLE_API_KEY=your-google-api-key-here
uvicorn agent_new:app --host 0.0.0.0 --port 8000 --reload

# Windows (PowerShell)
$env:GOOGLE_API_KEY="your-google-api-key-here"
uvicorn agent_new:app --host 0.0.0.0 --port 8000 --reload

# Windows (CMD)
set GOOGLE_API_KEY=your-google-api-key-here
uvicorn agent_new:app --host 0.0.0.0 --port 8000 --reload
```

The backend runs at http://localhost:8000.

### Step 3: Start the Frontend Dashboard

In a new terminal:

```bash
cd frontend
npm install
```

```bash
# Linux/macOS
BACKEND_URL=http://localhost:8000 npm run dev

# Windows (PowerShell)
$env:BACKEND_URL="http://localhost:8000"; npm run dev

# Windows (CMD)
set BACKEND_URL=http://localhost:8000 && npm run dev
```

The dashboard runs at http://localhost:3000.

### Step 4: Start the Chatbot UI (Optional)

In a new terminal:

```bash
cd chatbot-ui
npm install
```

```bash
# Linux/macOS
BACKEND_URL=http://localhost:8000 PORT=3001 npm run dev

# Windows (PowerShell)
$env:BACKEND_URL="http://localhost:8000"; $env:PORT="3001"; npm run dev
```

The chatbot runs at http://localhost:3001.

### Step 5: Start the OpenAI Adapter (Optional)

Only needed if you want to use Open WebUI.

```bash
cd agent
pip install -r requirements-adapter.txt
```

```bash
# Linux/macOS
export ADK_BACKEND_URL=http://localhost:8000
python openai_adapter.py

# Windows (PowerShell)
$env:ADK_BACKEND_URL="http://localhost:8000"
python openai_adapter.py
```

The adapter runs at http://localhost:8001.

### Step 6: Start Open WebUI (Optional)

Only needed if you want the Open WebUI interface. Requires Docker:

```bash
docker run -d \
  -p 8080:8080 \
  -e OPENAI_API_BASE_URL=http://host.docker.internal:8001/v1 \
  -e OPENAI_API_KEY=dummy-key-not-used \
  -v open-webui:/app/backend/data \
  --name open-webui \
  ghcr.io/open-webui/open-webui:main
```

> **Note:** Use `host.docker.internal` instead of `localhost` so the container can reach the adapter running on your host machine.

---

## Service Architecture

```
Browser
  |
  +---> Frontend Dashboard (port 3000)
  |       |
  |       +---> /api/copilotkit ---> CopilotRuntime
  |                                    |
  |                                    +---> HttpAgent ---> Backend (port 8000)
  |
  +---> Chatbot UI (port 3001)
  |       |
  |       +---> /api/copilotkit ---> CopilotRuntime
  |                                    |
  |                                    +---> HttpAgent ---> Backend (port 8000)
  |
  +---> Open WebUI (port 8080)
          |
          +---> OpenAI Adapter (port 8001)
                  |
                  +---> Backend (port 8000)

Backend (port 8000)
  +---> TheSportsDB API (sports data, free tier)
  +---> ESPN RSS Feeds (news, free)
  +---> Google Gemini API (AI inference)
```

---

## Troubleshooting

### "GOOGLE_API_KEY environment variable not set"
Set your Google API key in `.env` or export it before starting the backend.

### Frontend shows blank page or connection error
- Ensure the backend is running on port 8000
- Check that `BACKEND_URL` is set correctly (`http://backend:8000` for Docker, `http://localhost:8000` for manual)
- Check frontend logs: `docker logs betting-ui` or terminal output

### TheSportsDB rate limiting (429 errors)
The free tier allows ~30 requests/minute. The backend has built-in retry logic with exponential backoff. If you see frequent 429 errors, wait 1-2 minutes between queries.

### Open WebUI shows "No models available"
- Ensure the OpenAI adapter is running on port 8001
- Check adapter logs: `docker logs openai-adapter`
- Verify `OPENAI_API_BASE_URL` points to the adapter

### Port already in use
Change the port in `.env` (e.g., `FRONTEND_PORT=3002`) and restart.

### Docker build fails
```bash
# Clean Docker cache and rebuild
docker-compose down
docker system prune -f
docker-compose up --build -d
```
