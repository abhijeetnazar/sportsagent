// @ts-nocheck
"use client";

import { WidgetGrid } from "@/components/widget-grid";
import { AgentState, WidgetEntry } from "@/lib/types";
import { pushWidget, removeWidget, generateWidgetId } from "@/lib/widget-utils";
import {
  useCoAgent,
  useCopilotChat,
  useRenderToolCall,
  useHumanInTheLoop,
} from "@copilotkit/react-core";
import { CopilotKitCSSProperties, CopilotSidebar } from "@copilotkit/react-ui";
import { useState, useEffect, useCallback, useRef } from "react";

const THEME_COLOR = "#0f172a";

// ---- Module-level widget persistence (survives component re-mounts) ----
const _dismissedWidgetIds = new Set<string>();
const _addWidgetRef: { current: ((entry: WidgetEntry) => void) | null } = {
  current: null,
};

function WidgetSync({ entry }: { entry: WidgetEntry }) {
  useEffect(() => {
    _addWidgetRef.current?.(entry);
  }, [entry.id]);
  return null;
}
// ---- End module-level ----

export default function SportsPage() {
  return (
    <main
      style={
        { "--copilot-kit-primary-color": THEME_COLOR } as CopilotKitCSSProperties
      }
    >
      <CopilotSidebar
        clickOutsideToClose={false}
        defaultOpen={true}
        labels={{
          title: "Sports Dashboard",
          initial: "Hi! I'm your AI sports assistant. I can help you check live scores, browse upcoming games, read league news, view league standings, explore team rosters, and more across 20+ leagues worldwide.",
        }}
        suggestions={[
          {
            title: "🏟️ Upcoming Games",
            message: "Show me upcoming games",
          },
          {
            title: "📊 Live Scores",
            message: "Check the latest scores",
          },
          {
            title: "🏆 League Standings",
            message: "Show me league standings",
          },
          {
            title: "📰 Sports News",
            message: "Show me the latest sports news",
          },
        ]}
      >
        <MainContent />
      </CopilotSidebar>
    </main>
  );
}

// Helper to unwrap the tool result from various wrapper formats
function unwrapResult(result: any): any {
  if (!result) return null;
  let raw = result;
  if (typeof raw === "object" && raw !== null && typeof raw.result === "string") {
    raw = raw.result;
  } else if (typeof raw === "object" && raw !== null && typeof raw.output === "string") {
    raw = raw.output;
  }
  if (typeof raw === "string") {
    try {
      return JSON.parse(raw);
    } catch {
      const jsonMatch = raw.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        try {
          return JSON.parse(jsonMatch[0]);
        } catch {
          return null;
        }
      }
      return null;
    }
  }
  if (typeof raw === "object") return raw;
  return null;
}

// Reusable HITL option card component with custom input support
function HitlOptionCard({
  title,
  options,
  status,
  respond,
  accentColor,
  customPlaceholder,
  layout = "wrap",
}: {
  title: string;
  options: { label: string; value: string }[];
  status: string;
  respond?: (result: any) => void;
  accentColor: string;
  customPlaceholder: string;
  layout?: "wrap" | "column" | "row";
}) {
  const [customValue, setCustomValue] = useState("");
  const [selected, setSelected] = useState<string | null>(null);
  const isActive = status === "executing";

  const handleSelect = (value: string, label: string) => {
    if (!isActive || !respond) return;
    setSelected(label);
    respond(JSON.stringify({ selection: value }));
  };

  const handleCustomSubmit = () => {
    if (!isActive || !respond || !customValue.trim()) return;
    setSelected(customValue.trim());
    respond(JSON.stringify({ selection: customValue.trim() }));
  };

  if (status === "complete" || selected) {
    return (
      <div style={{ padding: "8px 14px", background: `rgba(${accentColor},0.15)`, borderRadius: 12, border: `1px solid rgba(${accentColor},0.3)`, color: `rgb(${accentColor})`, fontSize: 13, fontWeight: 500 }}>
        Selected: <strong>{selected || "done"}</strong>
      </div>
    );
  }

  const layoutStyle: React.CSSProperties =
    layout === "column" ? { display: "flex", flexDirection: "column", gap: 6 } :
      layout === "row" ? { display: "flex", flexDirection: "row", gap: 8, flexWrap: "wrap" } :
        { display: "flex", flexWrap: "wrap", gap: 8 };

  return (
    <div style={{ padding: 16, background: "linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%)", borderRadius: 16, border: "1px solid rgba(102, 126, 234, 0.2)", boxShadow: "0 4px 12px rgba(0, 0, 0, 0.08)" }}>
      <p style={{ color: "#374151", fontWeight: 600, marginBottom: 12, fontSize: 14 }}>{title}</p>
      <div style={layoutStyle}>
        {options.map((opt) => (
          <button
            key={opt.value}
            onClick={() => handleSelect(opt.value, opt.label)}
            disabled={!isActive}
            style={{
              padding: layout === "column" ? "8px 14px" : "6px 14px",
              borderRadius: layout === "column" ? 12 : 20,
              border: `1.5px solid rgba(${accentColor},0.3)`,
              background: `white`,
              color: `rgb(${accentColor})`,
              fontSize: 13, fontWeight: 500,
              cursor: isActive ? "pointer" : "default",
              textAlign: "left", transition: "all 0.2s",
              opacity: isActive ? 1 : 0.5,
              boxShadow: "0 2px 4px rgba(0, 0, 0, 0.05)",
            }}
            onMouseEnter={(e) => { if (isActive) { e.currentTarget.style.background = `rgb(${accentColor})`; e.currentTarget.style.color = "#fff"; e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 4px 8px rgba(0, 0, 0, 0.1)"; } }}
            onMouseLeave={(e) => { e.currentTarget.style.background = "white"; e.currentTarget.style.color = `rgb(${accentColor})`; e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "0 2px 4px rgba(0, 0, 0, 0.05)"; }}
          >
            {opt.label}
          </button>
        ))}
      </div>
      <div style={{ marginTop: 10, display: "flex", gap: 6 }}>
        <input
          type="text"
          value={customValue}
          onChange={(e) => setCustomValue(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleCustomSubmit()}
          placeholder={customPlaceholder}
          disabled={!isActive}
          style={{
            flex: 1, padding: "6px 12px", borderRadius: 10,
            border: `1px solid rgba(${accentColor},0.3)`,
            background: "rgba(255,255,255,0.8)", color: "#374151",
            fontSize: 13, outline: "none",
            opacity: isActive ? 1 : 0.5,
          }}
        />
        <button
          onClick={handleCustomSubmit}
          disabled={!isActive || !customValue.trim()}
          style={{
            padding: "6px 14px", borderRadius: 10,
            background: isActive && customValue.trim() ? `rgb(${accentColor})` : `rgba(${accentColor},0.3)`,
            color: isActive && customValue.trim() ? "white" : `rgb(${accentColor})`,
            border: `1px solid rgba(${accentColor},0.3)`,
            fontSize: 13, fontWeight: 600,
            cursor: isActive && customValue.trim() ? "pointer" : "default",
            transition: "all 0.2s",
          }}
        >
          Go
        </button>
      </div>
    </div>
  );
}

function MainContent() {
  // Shared state with the agent
  const { state, setState } = useCoAgent<AgentState>({
    name: "SportsBot",
    initialState: {
      favorite_leagues: [
        "football/nfl",
        "basketball/nba",
        "baseball/mlb",
      ],
    },
  });

  const { appendMessage } = useCopilotChat();

  // Widget stack state
  const [widgetStack, setWidgetStack] = useState<WidgetEntry[]>([]);

  // Keep a ref to the current stack so clearAll can read it synchronously
  const widgetStackRef = useRef(widgetStack);
  widgetStackRef.current = widgetStack;

  const addWidget = useCallback((entry: WidgetEntry) => {
    if (_dismissedWidgetIds.has(entry.id)) return;
    setWidgetStack((prev) => pushWidget(prev, entry));
  }, []);

  // Keep module-level ref in sync so WidgetSync (module-level) can call addWidget
  _addWidgetRef.current = addWidget;

  const removeWidgetById = useCallback((id: string) => {
    _dismissedWidgetIds.add(id);           // synchronous — blocks re-adds immediately
    setWidgetStack((prev) => removeWidget(prev, id));
  }, []);

  const clearAll = useCallback(() => {
    // Synchronously mark every current widget as dismissed BEFORE the state update,
    // so any concurrent WidgetSync effects are blocked immediately.
    widgetStackRef.current.forEach((w) => _dismissedWidgetIds.add(w.id));
    setWidgetStack([]);
  }, []);

  // ============================
  // Human-in-the-Loop hooks (3 total)
  // ============================

  // HITL 1: League selection (for upcoming games)
  useHumanInTheLoop(
    {
      name: "select_league",
      description: "Present league options for the user to pick from when they want to see games but haven't specified which league. Call this ONLY when no specific league was provided.",
      parameters: [
        { name: "message", type: "string", description: "A prompt message to display to the user", required: false },
      ],
      render: ({ status, args, respond }) => (
        <HitlOptionCard
          title={args?.message || "🏟️ Which league would you like to see games for?"}
          options={[
            { label: "🏈 NFL", value: "American Football/NFL" },
            { label: "🏀 NBA", value: "Basketball/NBA" },
            { label: "⚾ MLB", value: "Baseball/MLB" },
            { label: "🏒 NHL", value: "Ice Hockey/NHL" },
            { label: "⚽ EPL", value: "Soccer/EPL" },
            { label: "⚽ La Liga", value: "Soccer/La Liga" },
            { label: "⚽ Bundesliga", value: "Soccer/Bundesliga" },
            { label: "⚽ Serie A", value: "Soccer/Serie A" },
            { label: "⚽ MLS", value: "Soccer/MLS" },
            { label: "⚽ Champions League", value: "Soccer/Champions League" },
            { label: "🏏 IPL Cricket", value: "Cricket/IPL" },
            { label: "🏏 ICC T20", value: "Cricket/ICC T20 World Cup" },
            { label: "🏈 NCAAF", value: "American Football/NCAAF" },
            { label: "🏀 NCAAB", value: "Basketball/NCAAB" },
            { label: "🏀 WNBA", value: "Basketball/WNBA" },
            { label: "🏎️ F1", value: "Motorsport/F1" },
            { label: "🥊 UFC", value: "Fighting/UFC" },
            { label: "🎾 ATP Tennis", value: "Tennis/ATP" },
            { label: "🎾 WTA Tennis", value: "Tennis/WTA" },
            { label: "⛳ PGA Golf", value: "Golf/PGA Tour" },
            { label: "🏉 Six Nations", value: "Rugby/Six Nations" },
          ]}
          status={status}
          respond={respond}
          accentColor="99,102,241"
          customPlaceholder="✏️ Type sport/league (e.g. Soccer/EPL)"
          layout="wrap"
        />
      ),
    },
    [],
  );

  // HITL 2: League selection for scores
  useHumanInTheLoop(
    {
      name: "select_league_for_scores",
      description: "Present league options for the user to pick from when they want to check scores but haven't specified which league. Call this ONLY when no specific league was provided.",
      parameters: [
        { name: "message", type: "string", description: "A prompt message to display to the user", required: false },
      ],
      render: ({ status, args, respond }) => (
        <HitlOptionCard
          title={args?.message || "📊 Which league's scores do you want to check?"}
          options={[
            { label: "🏈 NFL Scores", value: "American Football/NFL" },
            { label: "🏀 NBA Scores", value: "Basketball/NBA" },
            { label: "⚾ MLB Scores", value: "Baseball/MLB" },
            { label: "🏒 NHL Scores", value: "Ice Hockey/NHL" },
            { label: "⚽ EPL Scores", value: "Soccer/EPL" },
            { label: "⚽ La Liga Scores", value: "Soccer/La Liga" },
            { label: "⚽ Bundesliga Scores", value: "Soccer/Bundesliga" },
            { label: "⚽ Serie A Scores", value: "Soccer/Serie A" },
            { label: "⚽ Champions League", value: "Soccer/Champions League" },
            { label: "🏏 IPL Scores", value: "Cricket/IPL" },
            { label: "🏏 ICC T20 Scores", value: "Cricket/ICC T20 World Cup" },
            { label: "🏎️ F1 Results", value: "Motorsport/F1" },
            { label: "🥊 UFC Results", value: "Fighting/UFC" },
          ]}
          status={status}
          respond={respond}
          accentColor="16,185,129"
          customPlaceholder="✏️ Type sport/league (e.g. Basketball/NBA)"
          layout="wrap"
        />
      ),
    },
    [],
  );

  // HITL 3: Event selection
  useHumanInTheLoop(
    {
      name: "select_event",
      description: "Present options for the user to pick a league to browse events from when they haven't specified which one. Call this ONLY when no specific event was provided.",
      parameters: [
        { name: "message", type: "string", description: "A prompt message to display to the user", required: false },
      ],
      render: ({ status, args, respond }) => (
        <HitlOptionCard
          title={args?.message || "🎯 Which league would you like to browse events for?"}
          options={[
            { label: "🏈 Browse NFL Games", value: "American Football/NFL" },
            { label: "🏀 Browse NBA Games", value: "Basketball/NBA" },
            { label: "⚾ Browse MLB Games", value: "Baseball/MLB" },
            { label: "🏒 Browse NHL Games", value: "Ice Hockey/NHL" },
            { label: "⚽ Browse EPL Matches", value: "Soccer/EPL" },
            { label: "⚽ Browse La Liga Matches", value: "Soccer/La Liga" },
            { label: "⚽ Browse Champions League", value: "Soccer/Champions League" },
            { label: "🏏 Browse IPL Matches", value: "Cricket/IPL" },
            { label: "🏎️ Browse F1 Races", value: "Motorsport/F1" },
            { label: "🥊 Browse UFC Events", value: "Fighting/UFC" },
          ]}
          status={status}
          respond={respond}
          accentColor="251,146,60"
          customPlaceholder="✏️ Type sport/league (e.g. Ice Hockey/NHL)"
          layout="wrap"
        />
      ),
    },
    [],
  );

  // ============================
  // useRenderToolCall hooks (8 total)
  // ============================

  // 1. get_upcoming_events -> league-events widget
  useRenderToolCall(
    {
      name: "get_upcoming_events",
      description: "Get upcoming events for a league.",
      parameters: [
        { name: "sport", type: "string", required: true },
        { name: "league", type: "string", required: true },
      ],
      render: ({ status, result }) => {
        if (status === "complete" && result) {
          try {
            const parsed = unwrapResult(result);
            const data = parsed?.data || parsed;
            if (data && (data.events || data.league)) {
              const id = generateWidgetId("league-events", `${data.sport || ""}/${data.league || "events"}`);
              return (
                <WidgetSync
                  entry={{ id, type: "league-events", data, timestamp: Date.now() }}
                />
              );
            }
          } catch (e) {
            console.error("Failed to parse upcoming events result", e);
          }
        }
        return null;
      },
    },
    [],
  );

  // 2. get_event_details -> event-card widget (with error-info fallback)
  useRenderToolCall(
    {
      name: "get_event_details",
      description: "Get details for a single event.",
      parameters: [
        { name: "sport", type: "string", required: true },
        { name: "league", type: "string", required: true },
        { name: "event_id", type: "string", required: true },
      ],
      render: ({ status, result }) => {
        if (status === "complete" && result) {
          try {
            const parsed = unwrapResult(result);
            const data = parsed?.data || parsed;

            // Handle error with empty/missing data (free-tier bug)
            if (parsed?.error && (!data || (!data.event_id && !data.home_team))) {
              const id = generateWidgetId("error-info", "event-details-error");
              return (
                <WidgetSync
                  entry={{
                    id,
                    type: "error-info",
                    data: {
                      title: "Event Details Unavailable",
                      message: parsed.error,
                      suggestion: "Try checking the scoreboard or events list instead.",
                      accentColor: "orange",
                    },
                    timestamp: Date.now(),
                  }}
                />
              );
            }

            if (data && (data.event_id || data.home_team)) {
              const id = generateWidgetId("event-card", String(data.event_id || "event"));
              return (
                <WidgetSync
                  entry={{ id, type: "event-card", data, timestamp: Date.now() }}
                />
              );
            }
          } catch (e) {
            console.error("Event details parse failed", e);
          }
        }
        return null;
      },
    },
    [],
  );

  // 3. get_league_scoreboard -> scoreboard widget
  useRenderToolCall(
    {
      name: "get_league_scoreboard",
      description: "Get scoreboard for a league.",
      parameters: [
        { name: "sport", type: "string", required: true },
        { name: "league", type: "string", required: true },
      ],
      render: ({ status, result }) => {
        if (status === "complete" && result) {
          try {
            const parsed = unwrapResult(result);
            const data = parsed?.data || parsed;
            if (data && (data.scoreboard || data.league)) {
              const id = generateWidgetId("scoreboard", `${data.sport || ""}/${data.league || "scores"}`);
              return (
                <WidgetSync
                  entry={{ id, type: "scoreboard", data, timestamp: Date.now() }}
                />
              );
            }
          } catch (e) {
            console.error("Scoreboard parse failed", e);
          }
        }
        return null;
      },
    },
    [],
  );

  // 5. get_sports_list -> sports-list widget
  useRenderToolCall(
    {
      name: "get_sports_list",
      description: "List all available sports.",
      parameters: [],
      render: ({ status, result }) => {
        if (status === "complete" && result) {
          try {
            const parsed = unwrapResult(result);
            const data = parsed?.data || parsed;
            if (data && data.sports) {
              const id = generateWidgetId("sports-list", "all-sports");
              return (
                <WidgetSync
                  entry={{ id, type: "sports-list", data, timestamp: Date.now() }}
                />
              );
            }
          } catch (e) {
            console.error("Sports list parse failed", e);
          }
        }
        return null;
      },
    },
    [],
  );

  // 6. get_teams -> teams widget
  useRenderToolCall(
    {
      name: "get_teams",
      description: "Get teams in a league.",
      parameters: [
        { name: "sport", type: "string", required: true },
        { name: "league", type: "string", required: true },
      ],
      render: ({ status, result }) => {
        if (status === "complete" && result) {
          try {
            const parsed = unwrapResult(result);
            const data = parsed?.data || parsed;
            if (data && data.teams) {
              const id = generateWidgetId("teams", `teams-${data.sport || ""}/${data.league || "league"}`);
              return (
                <WidgetSync
                  entry={{ id, type: "teams", data, timestamp: Date.now() }}
                />
              );
            }
          } catch (e) {
            console.error("Teams parse failed", e);
          }
        }
        return null;
      },
    },
    [],
  );

  // 7. get_leagues -> sports-list widget
  useRenderToolCall(
    {
      name: "get_leagues",
      description: "Get leagues for a sport.",
      parameters: [{ name: "sport", type: "string", required: true }],
      render: ({ status, result }) => {
        if (status === "complete" && result) {
          try {
            const parsed = unwrapResult(result);
            const data = parsed?.data || parsed;
            if (data && data.leagues) {
              const id = generateWidgetId("sports-list", `leagues-${data.sport || "sport"}`);
              return (
                <WidgetSync
                  entry={{ id, type: "sports-list", data, timestamp: Date.now() }}
                />
              );
            }
          } catch (e) {
            console.error("Leagues parse failed", e);
          }
        }
        return null;
      },
    },
    [],
  );

  // 8. get_league_news -> news widget
  useRenderToolCall(
    {
      name: "get_league_news",
      description: "Get latest news for a league.",
      parameters: [
        { name: "sport", type: "string", required: true },
        { name: "league", type: "string", required: true },
      ],
      render: ({ status, result }) => {
        if (status === "complete" && result) {
          try {
            const parsed = unwrapResult(result);
            const data = parsed?.data || parsed;
            if (data && data.articles) {
              const id = generateWidgetId("news", `news-${data.sport || ""}/${data.league || "news"}`);
              return (
                <WidgetSync
                  entry={{ id, type: "news", data, timestamp: Date.now() }}
                />
              );
            }
          } catch (e) {
            console.error("News parse failed", e);
          }
        }
        return null;
      },
    },
    [],
  );

  // 9. get_league_standings -> standings widget (with error-info fallback)
  useRenderToolCall(
    {
      name: "get_league_standings",
      description: "Get league standings table.",
      parameters: [
        { name: "sport", type: "string", required: true },
        { name: "league", type: "string", required: true },
      ],
      render: ({ status, result }) => {
        if (status === "complete" && result) {
          try {
            const parsed = unwrapResult(result);
            const data = parsed?.data || parsed;

            // Handle error with empty standings
            if (parsed?.error && (!data?.standings || data.standings.length === 0)) {
              const id = generateWidgetId("error-info", `standings-${data?.league || "league"}-error`);
              return (
                <WidgetSync
                  entry={{
                    id,
                    type: "error-info",
                    data: {
                      title: `${data?.league || "League"} Standings Not Available`,
                      message: parsed.error,
                      suggestion: "Standings are available for soccer leagues (EPL, La Liga, Bundesliga, Serie A, etc.)",
                      accentColor: "indigo",
                    },
                    timestamp: Date.now(),
                  }}
                />
              );
            }

            if (data && data.standings) {
              const id = generateWidgetId("standings", `standings-${data.sport || ""}/${data.league || "league"}`);
              return (
                <WidgetSync
                  entry={{ id, type: "standings", data, timestamp: Date.now() }}
                />
              );
            }
          } catch (e) {
            console.error("Standings parse failed", e);
          }
        }
        return null;
      },
    },
    [],
  );

  // 10. get_team_roster -> roster widget
  useRenderToolCall(
    {
      name: "get_team_roster",
      description: "Get team roster with player information.",
      parameters: [
        { name: "sport", type: "string", required: true },
        { name: "league", type: "string", required: true },
        { name: "team_id", type: "string", required: true },
      ],
      render: ({ status, result }) => {
        if (status === "complete" && result) {
          try {
            const parsed = unwrapResult(result);
            const data = parsed?.data || parsed;
            if (data && data.roster) {
              const id = generateWidgetId("roster", `roster-${data.team_id || "team"}`);
              return (
                <WidgetSync
                  entry={{ id, type: "roster", data, timestamp: Date.now() }}
                />
              );
            }
          } catch (e) {
            console.error("Roster parse failed", e);
          }
        }
        return null;
      },
    },
    [],
  );

  // 11. get_league_info -> league-info widget
  useRenderToolCall(
    {
      name: "get_league_info",
      description: "Get league metadata and info.",
      parameters: [
        { name: "sport", type: "string", required: true },
        { name: "league", type: "string", required: true },
      ],
      render: ({ status, result }) => {
        if (status === "complete" && result) {
          try {
            const parsed = unwrapResult(result);
            const data = parsed?.data || parsed;
            if (data && data.league_info) {
              const id = generateWidgetId("league-info", `info-${data.league_info.name || "league"}`);
              return (
                <WidgetSync
                  entry={{ id, type: "league-info", data: data.league_info, timestamp: Date.now() }}
                />
              );
            }
          } catch (e) {
            console.error("League info parse failed", e);
          }
        }
        return null;
      },
    },
    [],
  );

  return (
    <div
      style={{ backgroundColor: THEME_COLOR }}
      className="min-h-screen flex flex-col items-center p-8 relative overflow-hidden"
    >
      {/* Decorative background elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-white/5 rounded-full blur-3xl animate-pulse"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-black/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: "1s" }}></div>

      <div className="max-w-[1400px] w-full z-10 mt-12">
        <WidgetGrid
          widgets={widgetStack}
          onDismiss={removeWidgetById}
          onClearAll={clearAll}
          themeColor={THEME_COLOR}
        />
      </div>

      <footer className="mt-16 text-center z-10 pb-8">
        <p className="text-white/20 text-[10px] font-black tracking-[0.3em] uppercase mb-2">Live Sports Intelligence</p>
        <div className="h-[1px] w-48 bg-gradient-to-r from-transparent via-white/10 to-transparent mx-auto mb-2"></div>
        <p className="text-white/10 text-[8px] tracking-wider">Powered by TheSportsDB & NewsAPI</p>
      </footer>
    </div>
  );
}
