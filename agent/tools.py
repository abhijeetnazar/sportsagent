import json
import os
import time
import requests
import feedparser
from datetime import datetime, timedelta
from config import logger

# TheSportsDB API Configuration
THESPORTSDB_BASE = "https://www.thesportsdb.com/api/v1/json"
THESPORTSDB_API_KEY = os.getenv("THESPORTSDB_API_KEY", "3")

# RSS Feed Configuration (Free, No Rate Limits)
RSS_FEEDS = {
    "NFL": "https://www.espn.com/espn/rss/nfl/news",
    "NBA": "https://www.espn.com/espn/rss/nba/news",
    "MLB": "https://www.espn.com/espn/rss/mlb/news",
    "NHL": "https://www.espn.com/espn/rss/nhl/news",
    "EPL": "https://www.espn.com/espn/rss/soccer/news",
    "Soccer": "https://www.espn.com/espn/rss/soccer/news",
    "La Liga": "https://www.espn.com/espn/rss/soccer/news",
    "Bundesliga": "https://www.espn.com/espn/rss/soccer/news",
    "Serie A": "https://www.espn.com/espn/rss/soccer/news",
    "Ligue 1": "https://www.espn.com/espn/rss/soccer/news",
    "MLS": "https://www.espn.com/espn/rss/soccer/news",
    "Champions League": "https://www.espn.com/espn/rss/soccer/news",
    "Cricket": "https://www.espn.com/espn/rss/cricket/news",
    "IPL": "https://www.espn.com/espn/rss/cricket/news",
    "ICC": "https://www.espn.com/espn/rss/cricket/news",
    "T20 World Cup": "https://www.espn.com/espn/rss/cricket/news",
    "ICC T20 World Cup": "https://www.espn.com/espn/rss/cricket/news",
    "Tennis": "https://www.espn.com/espn/rss/tennis/news",
    "Golf": "https://www.espn.com/espn/rss/golf/news",
    "F1": "https://www.espn.com/espn/rss/rpm/news",
    "UFC": "https://www.espn.com/espn/rss/mma/news",
}

# TheSportsDB League IDs and current seasons
# All IDs verified via lookupleague.php on 2026-02-14
THESPORTSDB_LEAGUES = {
    # American Football
    "NFL": {"sport": "American Football", "league_id": "4391", "current_season": "2026", "full_name": "NFL"},
    "NCAAF": {"sport": "American Football", "league_id": "4479", "current_season": "2025", "full_name": "NCAA Division 1"},
    # Basketball
    "NBA": {"sport": "Basketball", "league_id": "4387", "current_season": "2025-2026", "full_name": "NBA"},
    "WNBA": {"sport": "Basketball", "league_id": "4516", "current_season": "2025", "full_name": "WNBA"},
    "NCAAB": {"sport": "Basketball", "league_id": "4607", "current_season": "2025-2026", "full_name": "NCAA Division I Basketball Mens"},
    # Baseball
    "MLB": {"sport": "Baseball", "league_id": "4424", "current_season": "2026", "full_name": "MLB"},
    # Hockey
    "NHL": {"sport": "Ice Hockey", "league_id": "4380", "current_season": "2025-2026", "full_name": "NHL"},
    # Soccer
    "EPL": {"sport": "Soccer", "league_id": "4328", "current_season": "2025-2026", "full_name": "English Premier League"},
    "La Liga": {"sport": "Soccer", "league_id": "4335", "current_season": "2025-2026", "full_name": "Spanish La Liga"},
    "Bundesliga": {"sport": "Soccer", "league_id": "4331", "current_season": "2025-2026", "full_name": "German Bundesliga"},
    "Serie A": {"sport": "Soccer", "league_id": "4332", "current_season": "2025-2026", "full_name": "Italian Serie A"},
    "Ligue 1": {"sport": "Soccer", "league_id": "4334", "current_season": "2025-2026", "full_name": "French Ligue 1"},
    "MLS": {"sport": "Soccer", "league_id": "4346", "current_season": "2026", "full_name": "American Major League Soccer"},
    "Champions League": {"sport": "Soccer", "league_id": "4480", "current_season": "2025-2026", "full_name": "UEFA Champions League"},
    # Cricket
    "IPL": {"sport": "Cricket", "league_id": "4460", "current_season": "2026", "full_name": "Indian Premier League"},
    "ICC T20 World Cup": {"sport": "Cricket", "league_id": "5103", "current_season": "2026", "full_name": "ICC Mens T20 World Cup"},
    "ICC": {"sport": "Cricket", "league_id": "5103", "current_season": "2026", "full_name": "ICC Mens T20 World Cup"},
    "T20 World Cup": {"sport": "Cricket", "league_id": "5103", "current_season": "2026", "full_name": "ICC Mens T20 World Cup"},
    "Cricket": {"sport": "Cricket", "league_id": "4460", "current_season": "2026", "full_name": "Indian Premier League"},
    # Rugby
    "Six Nations": {"sport": "Rugby", "league_id": "4714", "current_season": "2026", "full_name": "Six Nations Championship"},
    "Top 14": {"sport": "Rugby", "league_id": "4430", "current_season": "2025-2026", "full_name": "French Top 14"},
    # Golf
    "PGA Tour": {"sport": "Golf", "league_id": "4425", "current_season": "2026", "full_name": "PGA Tour"},
    # Tennis
    "ATP": {"sport": "Tennis", "league_id": "4464", "current_season": "2026", "full_name": "ATP World Tour"},
    "WTA": {"sport": "Tennis", "league_id": "4517", "current_season": "2026", "full_name": "WTA Tour"},
    # MMA
    "UFC": {"sport": "Fighting", "league_id": "4443", "current_season": "2026", "full_name": "UFC"},
    # Racing
    "F1": {"sport": "Motorsport", "league_id": "4370", "current_season": "2026", "full_name": "Formula 1"},
}


def _thesportsdb_get(endpoint: str, params: dict = None) -> dict:
    """Shared helper for TheSportsDB API GET requests with retry on 429."""
    url = f"{THESPORTSDB_BASE}/{THESPORTSDB_API_KEY}/{endpoint}"
    logger.info(f"TheSportsDB GET {url} params={params}")
    for attempt in range(3):
        try:
            resp = requests.get(url, params=params or {}, timeout=15)
            if resp.status_code == 429:
                wait = 2 * (attempt + 1)
                logger.warning(f"TheSportsDB rate limited (429), retrying in {wait}s (attempt {attempt+1}/3)")
                time.sleep(wait)
                continue
            resp.raise_for_status()
            return resp.json()
        except requests.exceptions.HTTPError as e:
            logger.error(f"TheSportsDB HTTP error: {e}")
            return {"error": str(e)}
        except Exception as e:
            logger.error(f"TheSportsDB request error: {e}")
            return {"error": str(e)}
    return {"error": "Rate limited after 3 retries"}


# Season cache to avoid redundant lookupleague.php calls
_season_cache = {}


def _get_current_season(league_id: str) -> str:
    """Fetch current season dynamically from lookupleague.php, cached for the session."""
    if league_id in _season_cache:
        return _season_cache[league_id]
    data = _thesportsdb_get(f"lookupleague.php?id={league_id}")
    leagues = data.get("leagues", [])
    if leagues and leagues[0]:
        season = leagues[0].get("strCurrentSeason", "")
        if season:
            _season_cache[league_id] = season
            return season
    return ""


def _validate_response(data: dict, expected_league: str) -> bool:
    """Check if response data matches expected league (detect free tier fallback bug).

    The free tier sometimes returns English League 1 data regardless of the league ID passed.
    Returns False if this bug is detected.
    """
    events = data.get("events") or data.get("teams") or []
    if not events:
        return True  # Empty is OK
    first = events[0] if isinstance(events, list) else events
    actual_league = first.get("strLeague", "")
    if actual_league and "English League 1" in actual_league and expected_league != "English League 1":
        logger.warning(f"Free tier bug detected: expected '{expected_league}', got '{actual_league}'")
        return False
    return True


def _get_teams_for_league(league_info: dict) -> list:
    """Fetch teams for a league using the working search_all_teams.php endpoint."""
    full_name = league_info.get("full_name", "")
    if not full_name:
        return []
    data = _thesportsdb_get("search_all_teams.php", params={"l": full_name})
    if "error" in data:
        return []
    return data.get("teams", []) or []


# NewsAPI helper removed - now using RSS feeds (free, no API key needed)


def _transform_status(status: str) -> str:
    """Transform TheSportsDB status to ESPN-compatible format."""
    if not status:
        return "Scheduled"

    status_lower = status.lower()

    # Check for live/in-progress indicators
    if any(keyword in status_lower for keyword in ['live', 'progress', '1h', '2h', 'ht', 'halftime', 'quarter', 'period', 'inning']):
        return "In Progress"

    # Check for finished/final indicators
    if any(keyword in status_lower for keyword in ['final', 'finished', 'ft', 'complete', 'end']):
        return "Final"

    # Check for postponed/cancelled
    if 'postponed' in status_lower:
        return "Postponed"
    if any(keyword in status_lower for keyword in ['cancel', 'abandoned']):
        return "Cancelled"

    # Default to scheduled
    return "Scheduled"


def _transform_event_to_espn_format(event: dict, sport: str, league: str) -> dict:
    """Transform TheSportsDB event to ESPN-compatible format."""
    event_id = event.get("idEvent", "")
    home_team = event.get("strHomeTeam", "TBD")
    away_team = event.get("strAwayTeam", "TBD")
    home_score = event.get("intHomeScore", "—") or "—"
    away_score = event.get("intAwayScore", "—") or "—"
    status = _transform_status(event.get("strStatus", ""))
    date = event.get("dateEvent", "")
    time = event.get("strTime", "")

    # Combine date and time for full timestamp
    full_date = f"{date} {time}" if time else date

    return {
        "event_id": event_id,
        "name": f"{away_team} @ {home_team}",
        "short_name": f"{away_team} @ {home_team}",
        "date": full_date,
        "start_time": full_date,  # Add for widget compatibility
        "status": status,
        "home_team": home_team,
        "away_team": away_team,
        "home_score": str(home_score),
        "away_score": str(away_score),
        "sport": sport,  # Add sport for links
        "league": league,  # Add league for context
    }


def _transform_team_to_espn_format(team: dict) -> dict:
    """Transform TheSportsDB team to ESPN-compatible format."""
    return {
        "id": team.get("idTeam", ""),
        "name": team.get("strTeam", "Unknown"),
        "abbreviation": team.get("strTeamShort", ""),
        "logo": team.get("strBadge", "") or team.get("strLogo", ""),
        "stadium": team.get("strStadium", ""),
        "stadium_capacity": team.get("intStadiumCapacity", ""),
        "formed_year": team.get("intFormedYear", ""),
        "website": team.get("strWebsite", ""),
    }


# ---------------------------------------------------------------------------
# Tool 1: List all sports / leagues
# ---------------------------------------------------------------------------
def get_sports_list() -> str:
    """
    Returns the list of all supported sports and leagues available via TheSportsDB.
    No parameters needed.
    """
    try:
        report = "--- Available Sports & Leagues ---\n"
        sports_list = []
        for name, info in THESPORTSDB_LEAGUES.items():
            entry = {"name": name, "sport": info["sport"], "league_id": info["league_id"]}
            sports_list.append(entry)
            report += f"  {name} — sport: {info['sport']}, league_id: {info['league_id']}\n"

        return json.dumps({"report": report, "data": {"sports": sports_list}})
    except Exception as e:
        logger.error(f"get_sports_list error: {e}")
        return json.dumps({"error": f"Failed to list sports: {str(e)}"})


# ---------------------------------------------------------------------------
# Tool 2: Get leagues for a sport
# ---------------------------------------------------------------------------
def get_leagues(sport: str) -> str:
    """
    Returns the available leagues for a given sport.
    Args:
        sport: The sport name (e.g. 'Soccer', 'Basketball', 'American Football', 'Ice Hockey').
    """
    try:
        matching = []
        report = f"--- Leagues for {sport} ---\n"
        for name, info in THESPORTSDB_LEAGUES.items():
            if info["sport"].lower() == sport.lower():
                matching.append({"name": name, "sport": info["sport"], "league_id": info["league_id"]})
                report += f"  {name} — league_id: {info['league_id']}\n"

        if not matching:
            valid = sorted(set(i["sport"] for i in THESPORTSDB_LEAGUES.values()))
            report = f"No leagues found for sport '{sport}'. Valid sports: {', '.join(valid)}.\n"

        return json.dumps({"report": report, "data": {"sport": sport, "leagues": matching}})
    except Exception as e:
        logger.error(f"get_leagues error: {e}")
        return json.dumps({"error": f"Failed to fetch leagues: {str(e)}"})


# ---------------------------------------------------------------------------
# Tool 3: Upcoming events (games)
# ---------------------------------------------------------------------------
def get_upcoming_events(sport: str, league: str) -> str:
    """
    Fetches upcoming and in-progress events (games) for a sport/league from TheSportsDB.
    Uses eventsseason.php (works in free tier) instead of broken eventsnextleague.php.
    Falls back to team-based eventslast.php for recent games.
    Args:
        sport: The sport name (e.g. 'Soccer', 'Basketball', 'American Football').
        league: The league name (e.g. 'NFL', 'NBA', 'EPL', 'La Liga').
    """
    try:
        league_info = THESPORTSDB_LEAGUES.get(league)
        if not league_info:
            return json.dumps({"error": f"Unknown league: {league}. Use get_sports_list() to see available leagues."})

        league_id = league_info["league_id"]
        season = _get_current_season(league_id) or league_info["current_season"]
        today = datetime.now().strftime("%Y-%m-%d")
        events = []

        # eventsseason.php is the main free-tier endpoint but caps at ~15 results.
        # eventsnext.php and eventsnextleague.php are BROKEN (return English League 1 data).
        # eventsround.php works and returns 1 event per round — use as supplement.
        seasons_to_try = [season]

        # Also try adjacent season formats if current season yields nothing
        # e.g. if season is "2026", also try "2025-2026" and "2025"
        # if "2025-2026", also try "2026" and "2025"
        if "-" in season:
            parts = season.split("-")
            seasons_to_try.append(parts[-1])
            seasons_to_try.append(parts[0])
        else:
            prev_year = str(int(season) - 1) if season.isdigit() else ""
            if prev_year:
                seasons_to_try.append(f"{prev_year}-{season}")
                seasons_to_try.append(prev_year)

        seen_ids = set()
        all_season_events = []  # Cache raw events for Strategy 2 analysis
        matched_season = season  # Track which season format yielded data
        for s in seasons_to_try:
            data = _thesportsdb_get(f"eventsseason.php?id={league_id}&s={s}")
            if "error" not in data and _validate_response(data, league_info.get("full_name", league)):
                events_raw = data.get("events", []) or []
                if events_raw:
                    all_season_events = events_raw  # Cache for potential Strategy 2 use
                    matched_season = s
                for ev in events_raw:
                    eid = ev.get("idEvent", "")
                    event_date = ev.get("dateEvent", "")
                    if event_date >= today and eid not in seen_ids:
                        seen_ids.add(eid)
                        events.append(_transform_event_to_espn_format(ev, sport, league))
            if events:
                break  # Got results, no need to try more seasons

        # Strategy 2: If eventsseason.php returned PAST events but no FUTURE events,
        # the 15-result cap may have excluded upcoming matches for active tournaments.
        # Scan rounds via eventsround.php to find upcoming games.
        # SKIP if eventsseason returned NO events at all (no season data exists).
        if not events and all_season_events:
            logger.info(f"eventsseason.php had {len(all_season_events)} past events but no future events for {league}, scanning rounds")
            # Analyze cached past events to estimate where future rounds start
            round_numbers = set()
            last_event_date = ""
            first_event_date = ""
            for ev in all_season_events:
                r = ev.get("intRound", "")
                d = ev.get("dateEvent", "")
                try:
                    r_int = int(r)
                    round_numbers.add(r_int)
                    if not first_event_date and d:
                        first_event_date = d
                    if d:
                        last_event_date = d
                except (ValueError, TypeError):
                    pass

            last_round = max(round_numbers) if round_numbers else 0

            # Detect preseason/special rounds: if all events share the same high round
            # number (e.g. NBA preseason at R500), regular season starts at R1
            all_same_round = len(round_numbers) == 1 and last_round > 50
            if all_same_round:
                # Preseason detected — regular season uses rounds 1+
                # Estimate current round based on weeks since season start
                logger.info(f"Preseason round {last_round} detected, scanning regular season from R1")
                try:
                    last_dt = datetime.strptime(last_event_date, "%Y-%m-%d")
                    today_dt = datetime.strptime(today, "%Y-%m-%d")
                    weeks_since = max(0, (today_dt - last_dt).days // 7)
                    # Regular season typically starts ~2 weeks after preseason
                    start_round = max(1, weeks_since - 2)
                except (ValueError, TypeError):
                    start_round = 1
            else:
                # Normal league: estimate rounds to skip based on event density
                skip_rounds = 0
                if last_event_date and first_event_date and last_round > 1:
                    try:
                        last_dt = datetime.strptime(last_event_date, "%Y-%m-%d")
                        first_dt = datetime.strptime(first_event_date, "%Y-%m-%d")
                        today_dt = datetime.strptime(today, "%Y-%m-%d")
                        span_days = max(1, (last_dt - first_dt).days + 1)
                        rounds_per_day = last_round / span_days
                        gap_days = (today_dt - last_dt).days
                        if gap_days > 0:
                            skip_rounds = int(gap_days * rounds_per_day * 0.8)
                    except (ValueError, TypeError):
                        pass
                skip_rounds = min(skip_rounds, 50)
                start_round = max(1, last_round + skip_rounds)

            logger.info(f"Round scan: last_round={last_round}, starting at round {start_round}")
            fail_streak = 0  # Counts empty rounds AND rate-limit errors
            for r in range(start_round, start_round + 25):
                rd = _thesportsdb_get(f"eventsround.php?id={league_id}&r={r}&s={matched_season}")
                if "error" in rd:
                    fail_streak += 1
                    # Stop sooner if we have plenty of events, tolerate more if few
                    max_errors = 1 if len(events) >= 10 else 3
                    if fail_streak >= max_errors:
                        break
                    continue
                round_events = rd.get("events", []) or []
                if not round_events:
                    fail_streak += 1
                    # Stop sooner if we have plenty of events
                    max_empty = 2 if len(events) >= 10 else 5
                    if fail_streak >= max_empty:
                        break
                    continue
                fail_streak = 0
                for ev in round_events:
                    eid = ev.get("idEvent", "")
                    event_date = ev.get("dateEvent", "")
                    if event_date and event_date >= today and eid not in seen_ids:
                        seen_ids.add(eid)
                        events.append(_transform_event_to_espn_format(ev, sport, league))
                if len(events) >= 20:
                    break

        # Sort: Live games first, then by date ascending (soonest first)
        def sort_key(game):
            status = game.get("status", "").lower()
            is_live = "progress" in status or "live" in status
            date_str = game.get("date", "")
            return (not is_live, date_str)

        events.sort(key=sort_key)
        events = events[:20]  # Limit results

        report = f"--- Upcoming Events: {league} ---\n"
        for event in events:
            report += f"  [{event['event_id']}] {event['away_team']} @ {event['home_team']} — {event['status']} — {event['date']}\n"

        if not events:
            report += "  No upcoming events found. The season may not have started or data may be limited in the free tier.\n"

        return json.dumps({
            "report": report,
            "data": {"sport": sport, "league": league, "events": events}
        })
    except Exception as e:
        logger.error(f"get_upcoming_events error: {e}")
        return json.dumps({"error": f"Failed to fetch upcoming events: {str(e)}"})


# ---------------------------------------------------------------------------
# Tool 4: Single event detail
# ---------------------------------------------------------------------------
def get_event_details(sport: str, league: str, event_id: str) -> str:
    """
    Fetches full details for a single event including teams, scores, venue, and broadcast info.
    Validates the returned event matches the expected sport/league (free tier may return wrong events).
    Args:
        sport: The sport name (e.g. 'Soccer', 'Basketball').
        league: The league name (e.g. 'NFL', 'NBA').
        event_id: The TheSportsDB event ID string.
    """
    try:
        data = _thesportsdb_get(f"lookupevent.php?id={event_id}")
        if "error" in data:
            return json.dumps({"error": data["error"]})

        events = data.get("events", [])
        if not events:
            return json.dumps({"error": f"No event found with ID {event_id}"})

        event = events[0]

        # Validate the returned event matches expectations (free tier bug detection)
        league_info = THESPORTSDB_LEAGUES.get(league, {})
        expected_league_name = league_info.get("full_name", league)
        actual_league = event.get("strLeague", "")
        if actual_league and "English League 1" in actual_league and league != "English League 1":
            logger.warning(f"lookupevent.php returned wrong event: expected '{expected_league_name}', got '{actual_league}'")
            return json.dumps({
                "error": f"Event details not available in free tier. The API returned data for '{actual_league}' instead of '{expected_league_name}'.",
                "report": f"--- Event {event_id} ---\nEvent detail lookup is limited in the free API tier. Please use the scoreboard or events list for {league} game details.\n",
                "data": {}
            })

        # Extract key info
        home_team = event.get("strHomeTeam", "TBD")
        away_team = event.get("strAwayTeam", "TBD")
        home_score = event.get("intHomeScore", "—") or "—"
        away_score = event.get("intAwayScore", "—") or "—"
        status = _transform_status(event.get("strStatus", ""))
        venue = event.get("strVenue", "Unknown venue")
        date = event.get("dateEvent", "")
        event_time = event.get("strTime", "")

        report = f"--- Event {event_id}: {away_team} @ {home_team} ---\n"
        report += f"Status: {status}\n"
        report += f"Score: {away_team} {away_score} — {home_team} {home_score}\n"
        report += f"Venue: {venue}\n"
        report += f"Date: {date} {event_time}\n"

        return json.dumps({
            "report": report,
            "data": {
                "event_id": event_id,
                "home_team": home_team,
                "away_team": away_team,
                "home_score": str(home_score),
                "away_score": str(away_score),
                "status": status,
                "venue": venue,
                "date": f"{date} {event_time}",
                "full_event": event,
            }
        })
    except Exception as e:
        logger.error(f"get_event_details error: {e}")
        return json.dumps({"error": f"Failed to fetch event details: {str(e)}"})


# ---------------------------------------------------------------------------
# Tool 5: League scoreboard (live + final scores)
# ---------------------------------------------------------------------------
def get_league_scoreboard(sport: str, league: str) -> str:
    """
    Fetches a combined scoreboard for a league showing live and recently completed games.
    Uses team-based eventslast.php (works in free tier) instead of broken eventsnextleague/eventspastleague.
    Args:
        sport: The sport name (e.g. 'Soccer', 'Basketball', 'American Football').
        league: The league name (e.g. 'NFL', 'NBA', 'EPL').
    """
    try:
        league_info = THESPORTSDB_LEAGUES.get(league)
        if not league_info:
            return json.dumps({"error": f"Unknown league: {league}. Use get_sports_list() to see available leagues."})

        league_id = league_info["league_id"]
        season = _get_current_season(league_id) or league_info["current_season"]

        scoreboard = []
        seen_ids = set()

        # Strategy 1: Get teams and fetch last event for each
        teams = _get_teams_for_league(league_info)
        for team in teams[:15]:  # Limit to 15 teams to stay within rate limits
            team_id = team.get("idTeam", "")
            if not team_id:
                continue
            last_data = _thesportsdb_get(f"eventslast.php?id={team_id}")
            if "error" not in last_data:
                for ev in (last_data.get("results", []) or []):
                    eid = ev.get("idEvent", "")
                    if eid and eid not in seen_ids:
                        seen_ids.add(eid)
                        transformed = _transform_event_to_espn_format(ev, sport, league)
                        transformed["status_detail"] = transformed.get("status", "")
                        scoreboard.append(transformed)
            time.sleep(0.5)  # Rate limit protection

        # Strategy 2: Supplement with season events if we have few results
        if len(scoreboard) < 5:
            data = _thesportsdb_get(f"eventsseason.php?id={league_id}&s={season}")
            if "error" not in data and _validate_response(data, league_info.get("full_name", league)):
                events_raw = data.get("events", []) or []
                for ev in events_raw:
                    eid = ev.get("idEvent", "")
                    if eid and eid not in seen_ids:
                        seen_ids.add(eid)
                        transformed = _transform_event_to_espn_format(ev, sport, league)
                        transformed["status_detail"] = transformed.get("status", "")
                        scoreboard.append(transformed)

        # Sort: Live first, then most recent date first
        def sort_key(game):
            status = game.get("status", "").lower()
            is_live = "progress" in status or "live" in status
            date_str = game.get("date", "")
            return (not is_live, date_str)

        scoreboard.sort(key=sort_key, reverse=True)
        scoreboard = scoreboard[:20]

        report = f"--- Scoreboard: {league} ---\n"
        for game in scoreboard:
            report += f"  {game['away_team']} {game['away_score']} @ {game['home_team']} {game['home_score']} [{game['status']}]\n"

        if not scoreboard:
            report += "  No recent games found. The season may not have started or data may be limited in the free tier.\n"

        return json.dumps({
            "report": report,
            "data": {"sport": sport, "league": league, "scoreboard": scoreboard}
        })
    except Exception as e:
        logger.error(f"get_league_scoreboard error: {e}")
        return json.dumps({"error": f"Failed to fetch scoreboard: {str(e)}"})


# ---------------------------------------------------------------------------
# Tool 6: Teams in a league
# ---------------------------------------------------------------------------
def get_teams(sport: str, league: str) -> str:
    """
    Fetches all teams belonging to a specific league with enhanced details.
    Args:
        sport: The sport name (e.g. 'Soccer', 'Basketball').
        league: The league name (e.g. 'NFL', 'NBA', 'EPL').
    """
    try:
        # Find league info
        league_info = THESPORTSDB_LEAGUES.get(league)
        if not league_info:
            return json.dumps({"error": f"Unknown league: {league}. Use get_sports_list() to see available leagues."})

        # Use search_all_teams.php (works in free tier) instead of lookup_all_teams.php (broken)
        full_name = league_info.get("full_name", league)
        data = _thesportsdb_get("search_all_teams.php", params={"l": full_name})
        if "error" in data:
            return json.dumps({"error": data["error"]})

        teams_raw = data.get("teams", []) or []
        teams = []
        report = f"--- Teams: {league} ---\n"

        for team in teams_raw:
            transformed = _transform_team_to_espn_format(team)
            teams.append(transformed)
            report += f"  [{transformed['abbreviation']}] {transformed['name']}"
            if transformed['stadium']:
                report += f" — Stadium: {transformed['stadium']}"
            report += "\n"

        return json.dumps({
            "report": report,
            "data": {"sport": sport, "league": league, "teams": teams}
        })
    except Exception as e:
        logger.error(f"get_teams error: {e}")
        return json.dumps({"error": f"Failed to fetch teams: {str(e)}"})


# ---------------------------------------------------------------------------
# Tool 7: League news
# ---------------------------------------------------------------------------
def get_league_news(sport: str, league: str) -> str:
    """
    Fetches the latest news articles for a sport/league from ESPN RSS feeds.
    Free, no API key required, no rate limits.
    Args:
        sport: The sport name (e.g. 'Soccer', 'Basketball').
        league: The league name (e.g. 'NFL', 'NBA', 'EPL').
    """
    try:
        logger.info(f"Fetching news for {league} via RSS feeds")

        # Get RSS feed URL for this league
        feed_url = RSS_FEEDS.get(league, RSS_FEEDS.get(sport, "https://www.espn.com/espn/rss/news"))

        logger.info(f"Using RSS feed: {feed_url}")

        # Parse RSS feed
        feed = feedparser.parse(feed_url)

        if not feed.entries:
            logger.warning(f"No articles found in RSS feed for {league}")
            return json.dumps({
                "report": f"--- News: {league} ---\nNo recent news articles available.",
                "data": {"sport": sport, "league": league, "articles": []}
            })

        articles = []
        report = f"--- {sport} News: {league} ---\n"
        report += f"Source: ESPN RSS Feed\n\n"

        # Process up to 15 articles
        for entry in feed.entries[:15]:
            article = {
                "headline": entry.get("title", ""),
                "description": entry.get("summary", "")[:200] if entry.get("summary") else "",
                "published": entry.get("published", ""),
                "link": entry.get("link", ""),
                "source": "ESPN",
            }
            articles.append(article)
            report += f"  • {article['headline']}\n"

        logger.info(f"Successfully fetched {len(articles)} news articles for {league}")

        return json.dumps({
            "report": report,
            "data": {"sport": sport, "league": league, "articles": articles}
        })
    except Exception as e:
        logger.error(f"get_league_news error: {e}")
        return json.dumps({
            "error": f"Failed to fetch news: {str(e)}",
            "report": f"--- News: {league} ---\nError fetching news articles.",
            "data": {"sport": sport, "league": league, "articles": []}
        })


# ---------------------------------------------------------------------------
# Tool 8: League standings (NEW)
# ---------------------------------------------------------------------------
def get_league_standings(sport: str, league: str) -> str:
    """
    Fetches the current league standings table from TheSportsDB.
    Args:
        sport: The sport name (e.g. 'Soccer', 'Basketball').
        league: The league name (e.g. 'EPL', 'NBA', 'NFL').
    """
    try:
        logger.info(f"get_league_standings called with sport='{sport}', league='{league}'")

        # Find league ID
        league_info = THESPORTSDB_LEAGUES.get(league)
        if not league_info:
            logger.error(f"League '{league}' not found in THESPORTSDB_LEAGUES")
            return json.dumps({"error": f"Unknown league: {league}. Use get_sports_list() to see available leagues."})

        league_id = league_info["league_id"]
        season = _get_current_season(league_id) or league_info["current_season"]
        logger.info(f"Fetching standings for {league} (ID: {league_id}, Season: {season})")

        data = _thesportsdb_get(f"lookuptable.php?l={league_id}&s={season}")
        if "error" in data:
            return json.dumps({"error": data["error"]})

        table_raw = data.get("table", []) or []
        standings = []

        if not table_raw:
            logger.warning(f"No standings data returned for {league} (ID: {league_id}, Season: {season})")

            # Helpful error message
            available_leagues = "EPL, La Liga, Bundesliga, Serie A, Ligue 1, Champions League, and other soccer leagues"
            return json.dumps({
                "error": f"No standings data available for {league}",
                "report": f"--- Standings: {league} ---\n"
                         f"TheSportsDB does not have standings/table data for {league} in their free tier.\n\n"
                         f"Standings are primarily available for: {available_leagues}.\n\n"
                         f"For {league}, you can check scores, upcoming games, teams, and news instead.\n",
                "data": {"sport": sport, "league": league, "season": season, "standings": []}
            })

        logger.info(f"Found {len(table_raw)} teams in standings for {league}")
        report = f"--- {sport} - {league} Standings ({season}) ---\n"
        report += "Pos | Team | Played | Won | Draw | Lost | GD | Points\n"
        report += "-" * 60 + "\n"

        for entry in table_raw:
            # Extract all available fields from TheSportsDB
            standing = {
                "position": entry.get("intRank", "") or entry.get("rank", ""),
                "team": entry.get("strTeam", "") or entry.get("name", ""),
                "team_badge": entry.get("strBadge", "") or entry.get("strTeamBadge", ""),
                "played": entry.get("intPlayed", "0") or "0",
                "won": entry.get("intWin", "0") or "0",
                "drawn": entry.get("intDraw", "0") or "0",
                "lost": entry.get("intLoss", "0") or "0",
                "goal_difference": entry.get("intGoalDifference", "0") or "0",
                "goals_for": entry.get("intGoalsFor", "0") or "0",
                "goals_against": entry.get("intGoalsAgainst", "0") or "0",
                "points": entry.get("intPoints", "0") or "0",
                "team_id": entry.get("idTeam", "") or entry.get("teamid", ""),
                "form": entry.get("strForm", ""),
            }
            standings.append(standing)
            report += f"{standing['position']:3} | {standing['team']:20} | {standing['played']:6} | {standing['won']:3} | {standing['drawn']:4} | {standing['lost']:4} | {standing['goal_difference']:3} | {standing['points']:6}\n"

        logger.info(f"Successfully fetched standings for {league} with {len(standings)} teams")
        return json.dumps({
            "report": report,
            "data": {"sport": sport, "league": league, "season": season, "standings": standings, "league_id": league_id}
        })
    except Exception as e:
        logger.error(f"get_league_standings error: {e}")
        return json.dumps({"error": f"Failed to fetch standings: {str(e)}"})


# ---------------------------------------------------------------------------
# Tool 9: Team roster (NEW)
# ---------------------------------------------------------------------------
def get_team_roster(sport: str, league: str, team_id: str) -> str:
    """
    Fetches the player roster for a specific team from TheSportsDB.
    Args:
        sport: The sport name (e.g. 'Soccer', 'Basketball').
        league: The league name (e.g. 'NBA', 'EPL').
        team_id: The TheSportsDB team ID string.
    """
    try:
        data = _thesportsdb_get(f"lookup_all_players.php?id={team_id}")
        if "error" in data:
            return json.dumps({"error": data["error"]})

        players_raw = data.get("player", []) or []
        roster = []
        report = f"--- Team Roster (Team ID: {team_id}) ---\n"

        for player in players_raw:
            entry = {
                "player_id": player.get("idPlayer", ""),
                "name": player.get("strPlayer", "Unknown"),
                "position": player.get("strPosition", ""),
                "number": player.get("strNumber", ""),
                "nationality": player.get("strNationality", ""),
                "birth_date": player.get("dateBorn", ""),
                "height": player.get("strHeight", ""),
                "weight": player.get("strWeight", ""),
                "thumbnail": player.get("strThumb", "") or player.get("strCutout", ""),
            }
            roster.append(entry)
            report += f"  #{entry['number']} {entry['name']} — {entry['position']} ({entry['nationality']})\n"

        return json.dumps({
            "report": report,
            "data": {"sport": sport, "league": league, "team_id": team_id, "roster": roster}
        })
    except Exception as e:
        logger.error(f"get_team_roster error: {e}")
        return json.dumps({"error": f"Failed to fetch team roster: {str(e)}"})


# ---------------------------------------------------------------------------
# Tool 10: League info (metadata)
# ---------------------------------------------------------------------------
def get_league_info(sport: str, league: str) -> str:
    """
    Fetches detailed league metadata from TheSportsDB lookupleague.php (works in free tier).
    Returns league name, country, current season, founded year, badge, trophy, description, social links, etc.
    Args:
        sport: The sport name (e.g. 'Soccer', 'Basketball').
        league: The league name (e.g. 'EPL', 'NBA', 'NFL').
    """
    try:
        league_info = THESPORTSDB_LEAGUES.get(league)
        if not league_info:
            return json.dumps({"error": f"Unknown league: {league}. Use get_sports_list() to see available leagues."})

        league_id = league_info["league_id"]
        data = _thesportsdb_get(f"lookupleague.php?id={league_id}")
        if "error" in data:
            return json.dumps({"error": data["error"]})

        leagues = data.get("leagues", [])
        if not leagues:
            return json.dumps({"error": f"No league data found for {league} (ID: {league_id})"})

        lg = leagues[0]

        # Truncate description to 500 chars
        description = lg.get("strDescriptionEN", "") or ""
        if len(description) > 500:
            description = description[:500].rsplit(" ", 1)[0] + "..."

        league_data = {
            "league_id": league_id,
            "name": lg.get("strLeague", "") or league_info.get("full_name", league),
            "alternate_name": lg.get("strLeagueAlternate", "") or "",
            "sport": lg.get("strSport", "") or sport,
            "country": lg.get("strCountry", "") or "",
            "formed_year": lg.get("intFormedYear", "") or "",
            "current_season": lg.get("strCurrentSeason", "") or league_info.get("current_season", ""),
            "gender": lg.get("strGender", "") or "",
            "badge": lg.get("strBadge", "") or lg.get("strLogo", "") or "",
            "logo": lg.get("strLogo", "") or "",
            "trophy": lg.get("strTrophy", "") or "",
            "description": description,
            "website": lg.get("strWebsite", "") or "",
            "facebook": lg.get("strFacebook", "") or "",
            "twitter": lg.get("strTwitter", "") or "",
            "youtube": lg.get("strYoutube", "") or "",
            "total_teams": lg.get("intTeams", "") or "",
        }

        report = f"--- League Info: {league_data['name']} ---\n"
        report += f"Sport: {league_data['sport']}\n"
        report += f"Country: {league_data['country']}\n"
        report += f"Current Season: {league_data['current_season']}\n"
        if league_data['formed_year']:
            report += f"Founded: {league_data['formed_year']}\n"
        if league_data['total_teams']:
            report += f"Total Teams: {league_data['total_teams']}\n"
        if description:
            report += f"\n{description}\n"

        return json.dumps({
            "report": report,
            "data": {"league_info": league_data}
        })
    except Exception as e:
        logger.error(f"get_league_info error: {e}")
        return json.dumps({"error": f"Failed to fetch league info: {str(e)}"})
