// State of the agent, make sure this aligns with your agent's state.
export type AgentState = {
  favorite_leagues: string[];
};

// Widget types for the sports dashboard
export type WidgetType =
  | "event-card"
  | "scoreboard"
  | "league-events"
  | "sports-list"
  | "multi-event"
  | "news"
  | "teams"
  | "event-details"
  | "standings"
  | "roster"
  | "error-info"
  | "league-info";

// Widget stack entry for the multi-widget dashboard
export type WidgetEntry = {
  id: string;           // e.g. "event-card-12345" or "scoreboard-nfl"
  type: WidgetType;
  data: any;
  timestamp: number;
};
