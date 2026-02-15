# SportsAgent — AI-Powered Sports Dashboard

A multi-service AI sports assistant that provides real-time scores, schedules, news, standings, team rosters, and league information across 20+ leagues. Built with Google Gemini, CopilotKit, and TheSportsDB.

---

## What It Does

Ask questions in natural language and get rich, interactive responses:

- **"Show me NBA games"** — Upcoming schedule with dates and matchups
- **"EPL standings"** — Full league table with points and positions
- **"NFL news"** — Latest headlines from ESPN
- **"Teams in La Liga"** — All teams with badges and details
- **"Roster for Manchester City"** — Full player list
- **"Tell me about the Champions League"** — League history, badges, social links
- **"ICC T20 World Cup scores"** — Live and final scoreboard

The dashboard renders dynamic widgets (scoreboard cards, standings tables, news feeds, etc.) alongside the AI chat sidebar.

---

## Supported Leagues

| Sport | Leagues |
|-------|---------|
| American Football | NFL, NCAAF |
| Basketball | NBA, WNBA, NCAAB |
| Baseball | MLB |
| Ice Hockey | NHL |
| Soccer | EPL, La Liga, Bundesliga, Serie A, Ligue 1, MLS, Champions League |
| Cricket | IPL, ICC T20 World Cup |
| Rugby | Six Nations, Top 14 |
| Golf | PGA Tour |
| Tennis | ATP, WTA |
| Fighting | UFC |
| Motorsport | F1 |

---

## Architecture

```
+------------------+     +------------------+     +------------------+
|   Frontend       |     |   Chatbot UI     |     |   Open WebUI     |
|   (Next.js)      |     |   (Next.js)      |     |                  |
|   Port 3000      |     |   Port 3001      |     |   Port 8080      |
+--------+---------+     +--------+---------+     +--------+---------+
         |                         |                        |
         |   CopilotKit            |   CopilotKit           |   OpenAI API
         v                         v                        v
+------------------+                              +------------------+
|   Backend        |<-----------------------------|  OpenAI Adapter   |
|   (FastAPI)      |                              |  (FastAPI)        |
|   Port 8000      |                              |  Port 8001        |
+--------+---------+                              +------------------+
         |
         +---> Google Gemini API (AI reasoning)
         +---> TheSportsDB API (sports data)
         +---> ESPN RSS Feeds (news)
```

### Services

| Service | Tech Stack | Purpose |
|---------|-----------|---------|
| **Backend** | Python, FastAPI, Google ADK, Gemini | AI agent with 10 sports data tools |
| **Frontend** | Next.js, React, CopilotKit, Tailwind | Dashboard with interactive widgets |
| **Chatbot UI** | Next.js, React, CopilotKit | Full-screen chat interface |
| **OpenAI Adapter** | Python, FastAPI, httpx | Translates OpenAI API format for Open WebUI |
| **Open WebUI** | Pre-built Docker image | Alternative chat UI |

---

## Quick Start

### Prerequisites

- **Docker Desktop** with Docker Compose
- **Google API Key** for Gemini — [Get one here](https://makersuite.google.com/app/apikey)

### 1. Clone and Configure

```bash
git clone <your-repo-url> sportsagent
cd sportsagent
```

Edit `.env` and set your Google API key:

```env
GOOGLE_API_KEY=your-key-here
```

### 2. Build and Run

```bash
docker-compose up --build -d
```

### 3. Open the Dashboard

- **Dashboard:** http://localhost:3000
- **Chatbot:** http://localhost:3001
- **Open WebUI:** http://localhost:8080

---

## Deployment Guides

| Guide | Description |
|-------|-------------|
| [Local Deployment](LOCAL_DEPLOYMENT.md) | Docker Compose and manual development setup |
| [Google Cloud Run Deployment](GOOGLE_CLOUD_RUN_DEPLOYMENT.md) | Deploy each service to Cloud Run with step-by-step instructions |

---

## Tech Stack

- **AI Model:** Google Gemini 3 Flash (via Google ADK)
- **Agent Framework:** Google ADK + ag-ui-adk (AG-UI protocol)
- **Frontend Framework:** CopilotKit (React SDK for AI copilots)
- **Web Framework:** Next.js 16, FastAPI
- **Sports Data:** TheSportsDB (free tier), ESPN RSS Feeds
- **UI:** Tailwind CSS, glass-morphism design, Recharts
- **Deployment:** Docker, Docker Compose, Google Cloud Run

---

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `GOOGLE_API_KEY` | Yes | Google Gemini API key |
| `BACKEND_URL` | Yes | Backend URL (Docker: `http://backend:8000`) |
| `NEXT_PUBLIC_COPILOT_RUNTIME_URL` | Yes | CopilotKit endpoint (`/api/copilotkit`) |
| `BACKEND_PORT` | No | Backend port (default: `8000`) |
| `FRONTEND_PORT` | No | Frontend port (default: `3000`) |
| `ADAPTER_PORT` | No | OpenAI adapter port (default: `8001`) |
| `OPEN_WEBUI_PORT` | No | Open WebUI port (default: `8080`) |
| `ADK_BACKEND_URL` | No | Backend URL for adapter (default: `http://backend:8000`) |
| `THESPORTSDB_API_KEY` | No | TheSportsDB key (default: `3`, free tier) |

---

## Project Structure

```
sportsagent/
+-- docker-compose.yml            # Orchestrates all 5 services
+-- .env                          # Environment configuration
+-- README.md                     # This file
+-- LOCAL_DEPLOYMENT.md           # Local deployment guide
+-- GOOGLE_CLOUD_RUN_DEPLOYMENT.md # Cloud Run deployment guide
|
+-- agent/                        # Backend service
|   +-- Dockerfile                # Python 3.11 container
|   +-- Dockerfile.adapter        # OpenAI adapter container
|   +-- agent_new.py              # Main entry point (Gemini agent)
|   +-- tools.py                  # 10 sports data tools
|   +-- config.py                 # Config loader
|   +-- openai_adapter.py         # OpenAI API translation layer
|   +-- instructions.md           # Agent system prompt
|   +-- agent_config.json         # Agent metadata
|   +-- requirements.txt          # Backend dependencies
|   +-- requirements-adapter.txt  # Adapter dependencies
|
+-- frontend/                     # Dashboard UI
|   +-- Dockerfile                # Next.js container
|   +-- app/page.tsx              # Main dashboard page
|   +-- app/api/copilotkit/       # CopilotKit API route
|   +-- components/widgets/       # Widget components
|   +-- lib/types.ts              # TypeScript types
|
+-- chatbot-ui/                   # Chat-only UI
    +-- Dockerfile                # Next.js container
    +-- app/page.tsx              # Full-screen chat page
    +-- app/api/copilotkit/       # CopilotKit API route
```

---

## API Limitations

This project uses TheSportsDB's free tier (API key `3`), which has known limitations:

- **~15 events** returned per season query (the backend works around this with round-by-round scanning)
- **Some endpoints broken** in free tier (return wrong league data) — the backend detects and avoids these
- **~30 requests/minute** rate limit with automatic retry and backoff
- **Standings** only available for soccer leagues (EPL, La Liga, Bundesliga, Serie A, Ligue 1, MLS)
- **No live scores** in free tier

News is powered by ESPN RSS feeds which are free with no rate limits.

---

## License

This project is for educational and personal use. TheSportsDB free tier data is subject to their [terms of use](https://www.thesportsdb.com/terms.php).
