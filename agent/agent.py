import os
import json
from google.adk.agents import Agent
from app.tools import (
    get_sports_list,
    get_leagues,
    get_upcoming_events,
    get_event_details,
    get_league_scoreboard,
    get_teams,
    get_league_news,
)
from app.config import AGENT_CONFIG
from typing import Dict, Optional

from ag_ui_adk import ADKAgent, add_adk_fastapi_endpoint
from dotenv import load_dotenv
from fastapi import FastAPI
from google.adk.agents import LlmAgent
from google.adk.agents.callback_context import CallbackContext
from google.adk.models.llm_request import LlmRequest
from google.adk.models.llm_response import LlmResponse
from google.adk.tools import ToolContext
from google.genai import types
from pydantic import BaseModel, Fiel
# --- Agent Core ---

def load_config():
    return AGENT_CONFIG

def create_agent():
    """Creates and configures the sports agent."""
    config = load_config()

    agent = Agent(
        name=config["name"],
        description=config["description"],
        model="gemini-3-flash-preview",
        instruction=config["instructions"],
        tools=[
            get_sports_list,
            get_leagues,
            get_upcoming_events,
            get_event_details,
            get_league_scoreboard,
            get_teams,
            get_league_news,
        ]
    )
    return agent


# Create root_agent at module level for ADK web UI
from google.adk.runners import Runner
from google.adk.sessions import InMemorySessionService
from google.genai import types

bot = create_agent()

# Create ADK middleware agent instance
sports_agent = ADKAgent(
    adk_agent=bot,
    user_id="sports-bot",
    session_timeout_seconds=3600,
    use_in_memory_services=True,
)

# Create FastAPI app
app = FastAPI(title="ADK Middleware Sports Agent")

# Add the ADK endpoint
add_adk_fastapi_endpoint(app, sports_agent, path="/")


if __name__ == "__main__":
    import os

    import uvicorn

    if not os.getenv("GOOGLE_API_KEY"):
        print("Warning: GOOGLE_API_KEY environment variable not set!")
        print("   Set it with: export GOOGLE_API_KEY='your-key-here'")
        print("   Get a key from: https://makersuite.google.com/app/apikey")
        print()

    port = int(os.getenv("PORT", 8000))
    uvicorn.run(app, host="0.0.0.0", port=port)
