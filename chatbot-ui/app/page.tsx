// @ts-nocheck
"use client";

import {
  useCoAgent,
  useHumanInTheLoop,
  useRenderToolCall,
} from "@copilotkit/react-core";
import { CopilotKitCSSProperties, CopilotChat } from "@copilotkit/react-ui";
import { useState } from "react";

const THEME_COLOR = "#0f172a";

export default function ChatbotPage() {
  return (
    <div
      style={
        {
          "--copilot-kit-primary-color": THEME_COLOR,
          background: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)",
        } as CopilotKitCSSProperties
      }
      className="h-screen w-screen flex items-center justify-center p-4 md:p-8 relative overflow-hidden"
    >
      {/* Animated background elements */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-white/10 rounded-full blur-3xl animate-pulse"></div>
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-black/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: "1.5s" }}></div>

      <MainContent />
    </div>
  );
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
        ✅ Selected: <strong>{selected || "done"}</strong>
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
  useCoAgent({
    name: "SportsBot",
    initialState: {
      favorite_leagues: [
        "American Football/NFL",
        "Basketball/NBA",
        "Baseball/MLB",
      ],
    },
  });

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
  // Suppress default rendering of backend tool results to prevent
  // React error #31 (objects like {id, name} rendered as children).
  // Each hook must be called individually (React rules of hooks).
  // ============================
  useRenderToolCall({ name: "get_sports_list", render: () => null }, []);
  useRenderToolCall({ name: "get_leagues", render: () => null }, []);
  useRenderToolCall({ name: "get_upcoming_events", render: () => null }, []);
  useRenderToolCall({ name: "get_event_details", render: () => null }, []);
  useRenderToolCall({ name: "get_league_scoreboard", render: () => null }, []);
  useRenderToolCall({ name: "get_teams", render: () => null }, []);
  useRenderToolCall({ name: "get_league_news", render: () => null }, []);
  useRenderToolCall({ name: "get_league_standings", render: () => null }, []);
  useRenderToolCall({ name: "get_team_roster", render: () => null }, []);

  return (
    <div
      className="w-full max-w-[1600px] mx-auto z-10"
      style={{
        height: "94vh",
        maxHeight: "1280px",
      }}
    >
      <div
        style={{
          height: "100%",
          background: "rgba(255, 255, 255, 0.95)",
          backdropFilter: "blur(20px)",
          borderRadius: "24px",
          boxShadow: "0 20px 60px rgba(0, 0, 0, 0.3), 0 0 100px rgba(255, 255, 255, 0.1) inset",
          border: "1px solid rgba(255, 255, 255, 0.2)",
          overflow: "hidden",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <CopilotChat
          className="h-full"
          labels={{
            title: "🏆 Sports Dashboard",
            initial: "👋 Hi! I'm your AI sports assistant. I can help you check live scores, browse upcoming games, read league news, view standings, and explore teams across 20+ leagues worldwide. What would you like to know?",
          }}
          instructions="You are an expert sports assistant. Provide scores, schedules, news, and team information across multiple sports and leagues."
          makeSystemMessageSensitive={false}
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
        />
      </div>
    </div>
  );
}
