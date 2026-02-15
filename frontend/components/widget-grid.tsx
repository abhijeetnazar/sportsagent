// @ts-nocheck
"use client";

import { WidgetEntry } from "@/lib/types";
import { isWideWidget } from "@/lib/widget-utils";
import { EventCard } from "./event-card";
import { ScoreboardCard } from "./scoreboard-card";
import { LeagueEventsWidget } from "./widgets/league-events-widget";
import { SportsListWidget } from "./widgets/sports-list-widget";
import { MultiEventWidget } from "./widgets/multi-event-widget";
import { NewsWidget } from "./widgets/news-widget";
import { TeamsWidget } from "./widgets/teams-widget";
import { EventDetailsWidget } from "./widgets/event-details-widget";
import { StandingsWidget } from "./widgets/standings-widget";
import { RosterWidget } from "./widgets/roster-widget";
import { ErrorInfoWidget } from "./widgets/error-info-widget";
import { LeagueInfoWidget } from "./widgets/league-info-widget";

interface WidgetGridProps {
  widgets: WidgetEntry[];
  onDismiss: (id: string) => void;
  onClearAll?: () => void;
  themeColor: string;
}

function WidgetRenderer({ widget, themeColor }: { widget: WidgetEntry; themeColor: string }) {
  switch (widget.type) {
    case "event-card":
      return <EventCard data={widget.data} themeColor={themeColor} />;
    case "scoreboard":
      return <ScoreboardCard data={widget.data} themeColor={themeColor} />;
    case "league-events":
      return <LeagueEventsWidget data={widget.data} />;
    case "sports-list":
      return <SportsListWidget data={widget.data} />;
    case "multi-event":
      return <MultiEventWidget data={widget.data} />;
    case "news":
      return <NewsWidget data={widget.data} />;
    case "teams":
      return <TeamsWidget data={widget.data} />;
    case "event-details":
      return <EventDetailsWidget data={widget.data} />;
    case "standings":
      return <StandingsWidget data={widget.data} />;
    case "roster":
      return <RosterWidget data={widget.data} />;
    case "error-info":
      return <ErrorInfoWidget data={widget.data} />;
    case "league-info":
      return <LeagueInfoWidget data={widget.data} />;
    default:
      return null;
  }
}

export function WidgetGrid({ widgets, onDismiss, onClearAll, themeColor }: WidgetGridProps) {
  if (widgets.length === 0) {
    return (
      <div className="flex justify-center w-full">
        <div className="bg-white/5 backdrop-blur-lg border-2 border-dashed border-white/5 rounded-[3rem] p-12 text-center w-full max-w-md flex flex-col items-center justify-center min-h-[450px] transition-all hover:bg-white/10 hover:border-white/10 group">
          <div className="w-24 h-24 bg-white/5 rounded-full flex items-center justify-center mb-8 border border-white/5 group-hover:scale-110 transition-transform duration-500">
            <svg
              className="w-12 h-12 text-white/10"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1}
                d="M13 10V3L4 14h7v7l9-11h-7z"
              />
            </svg>
          </div>
          <h3 className="text-white/40 font-black text-xl mb-3 uppercase tracking-tighter">
            Sports Dashboard
          </h3>
          <p className="text-white/20 text-sm max-w-[220px] leading-relaxed font-medium">
            Ask the assistant in the sidebar to check scores, upcoming games, news, or browse teams
          </p>
        </div>
      </div>
    );
  }

  const gridCols = widgets.length === 1 ? "grid-cols-1 max-w-2xl mx-auto" : "grid-cols-1 lg:grid-cols-2";

  return (
    <div className="w-full">
      {onClearAll && (
        <div className="flex justify-end mb-4">
          <button
            onClick={onClearAll}
            className="px-3 py-1 text-xs font-semibold text-white/60 hover:text-white bg-white/10 hover:bg-red-500/40 rounded-full border border-white/10 hover:border-red-400/40 transition-all"
          >
            Clear All
          </button>
        </div>
      )}
      <div className={`grid ${gridCols} gap-6 items-start`}>
      {widgets.map((widget) => (
        <div
          key={widget.id}
          className={`relative animate-in fade-in slide-in-from-bottom-4 duration-500${
            widgets.length > 1 && isWideWidget(widget.type) ? " lg:col-span-2" : ""
          }`}
        >
          {/* Dismiss button */}
          <button
            onClick={() => onDismiss(widget.id)}
            className="absolute top-3 right-3 z-20 w-6 h-6 bg-black/40 hover:bg-red-500/60 rounded-full flex items-center justify-center border border-white/10 transition-all opacity-40 hover:opacity-100"
            title="Dismiss widget"
          >
            <svg
              className="w-3 h-3 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
          <WidgetRenderer widget={widget} themeColor={themeColor} />
        </div>
      ))}
      </div>
    </div>
  );
}
