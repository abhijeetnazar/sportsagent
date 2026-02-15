// @ts-nocheck
"use client";

export interface MultiEventEntry {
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
}

export interface MultiEventData {
  sport?: string;
  league?: string;
  events: MultiEventEntry[];
  league_key?: string;
}

export function MultiEventWidget({ data }: { data: MultiEventData }) {
  if (!data?.events?.length) {
    return (
      <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/10 text-white/40 text-sm text-center">
        No event data available.
      </div>
    );
  }

  const formatTime = (t: string) => {
    if (!t) return "";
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
  const getGameLink = (ev: MultiEventEntry) => {
    const eventId = ev.event_id || ev.id;
    if (!eventId) return null;
    return `https://www.thesportsdb.com/event/${eventId}`;
  };

  return (
    <div className="bg-white/10 backdrop-blur-md rounded-2xl border border-white/10 overflow-hidden">
      <div className="p-5 pb-3">
        <div className="flex items-center gap-2 mb-1">
          <div className="inline-flex items-center gap-1.5 px-2 py-1 bg-teal-500/20 border border-teal-500/30 rounded-lg">
            <div className="w-1.5 h-1.5 rounded-full bg-teal-400 animate-pulse" />
            <span className="text-[9px] font-black text-teal-200 uppercase tracking-tighter">
              Multi-Event
            </span>
          </div>
          <span className="text-white/40 text-[9px] font-bold uppercase tracking-widest">
            {data.events.length} Games
          </span>
        </div>
      </div>

      <div className="px-5 pb-5 grid grid-cols-2 gap-3">
        {data.events.slice(0, 8).map((ev, i) => {
          const home = ev.home_team || ev.home || "TBD";
          const away = ev.away_team || ev.away || "TBD";
          const time = ev.start_time || ev.commence_time || "";
          const hasScore = ev.home_score != null && ev.away_score != null && ev.home_score !== "—";
          const gameLink = getGameLink(ev);

          const content = (
            <>
              <div className="flex items-center justify-between">
                <span className="text-white font-black text-[10px] tracking-tight truncate">{away}</span>
                {hasScore && <span className="text-white font-black text-sm">{ev.away_score}</span>}
              </div>
              <div className="flex items-center justify-between">
                <span className="text-white font-black text-[10px] tracking-tight truncate">{home}</span>
                {hasScore && <span className="text-white font-black text-sm">{ev.home_score}</span>}
              </div>
              <div className="flex items-center justify-between mt-1">
                <span className="text-white/20 text-[8px] font-bold">
                  {formatTime(time)}
                </span>
                {gameLink && (
                  <svg className="w-2.5 h-2.5 text-white/20 group-hover/event:text-teal-300 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                  </svg>
                )}
              </div>
            </>
          );

          return gameLink ? (
            <a
              key={i}
              href={gameLink}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-black/20 rounded-xl p-3 border border-white/5 flex flex-col gap-1 hover:bg-white/5 hover:border-teal-500/30 transition-colors group/event"
            >
              {content}
            </a>
          ) : (
            <div
              key={i}
              className="bg-black/20 rounded-xl p-3 border border-white/5 flex flex-col gap-1 hover:bg-white/5 transition-colors"
            >
              {content}
            </div>
          );
        })}
      </div>
    </div>
  );
}
