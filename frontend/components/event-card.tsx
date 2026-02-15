// @ts-nocheck
"use client";

export interface EventData {
  id?: string | number;
  event_id?: string | number;
  home_team?: string;
  away_team?: string;
  home?: string;
  away?: string;
  start_time?: string;
  commence_time?: string;
  status?: string;
  home_score?: string | number;
  away_score?: string | number;
  venue?: string;
  sport?: string;
  league?: string;
}

export function EventCard({ data, themeColor }: { data: EventData; themeColor: string }) {
  if (!data) {
    return (
      <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/10 text-white/40 text-sm text-center">
        No event data available.
      </div>
    );
  }

  const home = data.home_team || data.home || "TBD";
  const away = data.away_team || data.away || "TBD";
  const startTime = data.start_time || data.commence_time || "";
  const status = data.status || "upcoming";
  const isLive = status.toLowerCase().includes("live") || status.toLowerCase().includes("in_progress");
  const isFinal = status.toLowerCase().includes("final") || status.toLowerCase().includes("complete");
  const eventId = data.event_id || data.id;

  const formatTime = (t: string) => {
    if (!t) return "TBD";
    try {
      return new Date(t).toLocaleString(undefined, {
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
      });
    } catch {
      return t;
    }
  };

  // Helper to construct TheSportsDB game link
  const getGameLink = () => {
    if (!eventId) return null;
    return `https://www.thesportsdb.com/event/${eventId}`;
  };

  const gameLink = getGameLink();

  return (
    <div
      style={{ backgroundColor: themeColor }}
      className="rounded-[2rem] shadow-2xl w-full border border-white/20 overflow-hidden"
    >
      <div className="bg-white/10 backdrop-blur-lg p-6 w-full">
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <div className="inline-flex items-center gap-1.5 px-2 py-1 bg-emerald-500/20 border border-emerald-500/30 rounded-lg">
            <div className={`w-1.5 h-1.5 rounded-full ${isLive ? "bg-red-400 animate-pulse" : "bg-emerald-400"}`} />
            <span className="text-[9px] font-black text-emerald-200 uppercase tracking-tighter">
              {isLive ? "LIVE" : isFinal ? "FINAL" : "Upcoming"}
            </span>
          </div>
          {data.id && (
            <span className="text-white/20 text-[9px] font-bold">ID: {data.id}</span>
          )}
        </div>

        {/* Matchup */}
        <div className="bg-black/20 rounded-2xl p-5 border border-white/5 mb-4">
          <div className="flex items-center justify-between">
            <div className="flex-1 text-center">
              <div className="text-white font-black text-lg tracking-tight leading-tight mb-1">{away}</div>
              <span className="text-white/30 text-[9px] font-black uppercase tracking-widest">Away</span>
              {(isFinal || isLive) && data.away_score != null && (
                <div className="text-white font-black text-3xl mt-2">{data.away_score}</div>
              )}
            </div>
            <div className="px-4">
              <span className="text-white/20 font-black text-sm">@</span>
            </div>
            <div className="flex-1 text-center">
              <div className="text-white font-black text-lg tracking-tight leading-tight mb-1">{home}</div>
              <span className="text-white/30 text-[9px] font-black uppercase tracking-widest">Home</span>
              {(isFinal || isLive) && data.home_score != null && (
                <div className="text-white font-black text-3xl mt-2">{data.home_score}</div>
              )}
            </div>
          </div>
        </div>

        {/* Game Time */}
        <div className="flex items-center justify-center gap-2 mb-4">
          <svg className="w-3.5 h-3.5 text-white/30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span className="text-white/50 text-xs font-bold">{formatTime(startTime)}</span>
        </div>

        {/* Venue if available */}
        {data.venue && (
          <div className="flex items-center justify-center gap-2 mb-2">
            <span className="text-white/40 text-[10px] font-bold">{data.venue}</span>
          </div>
        )}

        <div className="mt-4 pt-3 border-t border-white/10 flex justify-between text-[10px] font-bold text-white/30 uppercase tracking-tighter">
          <span>Event {eventId || ""}</span>
          <span>{status}</span>
        </div>

        {/* TheSportsDB Link */}
        {gameLink && (
          <a
            href={gameLink}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 w-full bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 hover:border-emerald-400/40 rounded-xl p-2 flex items-center justify-center gap-2 transition-all group/link"
          >
            <span className="text-emerald-300 font-black text-[10px] uppercase tracking-wider">
              View Details
            </span>
            <svg className="w-3 h-3 text-emerald-400 group-hover/link:translate-x-0.5 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
          </a>
        )}
      </div>
    </div>
  );
}
