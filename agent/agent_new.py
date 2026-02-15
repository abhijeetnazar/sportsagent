"""Sports Dashboard Agent with FastAPI endpoint - Compatible with CopilotKit."""

from __future__ import annotations

import os
from typing import Dict, Optional
from dotenv import load_dotenv
from fastapi import FastAPI
from ag_ui_adk import ADKAgent, add_adk_fastapi_endpoint
from google.adk.agents import LlmAgent
from google.adk.agents.callback_context import CallbackContext
from google.adk.models.llm_request import LlmRequest
from google.adk.models.llm_response import LlmResponse
from google.adk.tools import ToolContext
from tools import (
    get_sports_list,
    get_leagues,
    get_upcoming_events,
    get_event_details,
    get_league_scoreboard,
    get_teams,
    get_league_news,
    get_league_standings,
    get_team_roster,
    get_league_info,
)
from config import AGENT_CONFIG

load_dotenv()

# ---------- Fix: Force-save partial LRO function-call events to session ------
# In SSE streaming mode, the ADK Runner skips appending events with
# partial=True. For LongRunningFunctionTool (HITL) calls, the model's
# FunctionCall arrives in a partial streaming chunk and is never saved to the
# session. When the tool response comes back later, the session has no
# matching FunctionCall, causing:
#   "No function call event found for function responses ids"
#
# Fix: Patch _finalize_model_response_event to clear the partial flag ONLY on
# long-running (HITL) function call events so they get saved to session.
import google.adk.flows.llm_flows.base_llm_flow as _blf

_original_finalize = _blf._finalize_model_response_event

def _patched_finalize(llm_request, llm_response, model_response_event):
    """Clear partial flag only on LRO function call events."""
    event = _original_finalize(llm_request, llm_response, model_response_event)

    # Only clear partial for long-running (HITL) tool function calls
    if event.partial and event.get_function_calls():
        lro_ids = set(getattr(event, 'long_running_tool_ids', []) or [])
        if lro_ids:
            # Check if any function call is for an LRO tool
            for fc in event.get_function_calls():
                if getattr(fc, 'id', None) in lro_ids:
                    event.partial = False
                    break

    return event

_blf._finalize_model_response_event = _patched_finalize
# Also patch the class method since it wraps the module function
_blf.BaseLlmFlow._finalize_model_response_event = lambda self, req, resp, evt: _patched_finalize(req, resp, evt)
# ---------- End fix ----------------------------------------------------------


def load_config():
    return AGENT_CONFIG

config = load_config()

# Sports agent configuration
sports_agent = LlmAgent(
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
        get_league_standings,
        get_team_roster,
        get_league_info,
    ]
)

# Create ADK middleware agent instance
adk_sports_agent = ADKAgent(
    adk_agent=sports_agent,
    user_id="sports_user",
    session_timeout_seconds=3600,
    use_in_memory_services=True,
)

# Create FastAPI app
app = FastAPI(title="Sports Dashboard Agent")

# Add the ADK endpoint
add_adk_fastapi_endpoint(app, adk_sports_agent, path="/")

if __name__ == "__main__":
    import uvicorn

    if not os.getenv("GOOGLE_API_KEY"):
        print("Warning: GOOGLE_API_KEY environment variable not set!")
        print("   Set it with: export GOOGLE_API_KEY='your-key-here'")
        print("   Get a key from: https://makersuite.google.com/app/apikey")
        print()

    port = int(os.getenv("PORT", 8000))
    uvicorn.run(app, host="0.0.0.0", port=port)
