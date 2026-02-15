// @ts-nocheck
"use client";

export interface LeagueEvent {
  id?: string | number;
  event_id?: string | number;
  home_team?: string;
  away_team?: string;
  home?: string;
  away?: string;
  start_time?: string;
  commence_time?: string;
  status?: string;
}

export interface LeagueEventsData {
  sport?: string;
  league?: string;
  league_key?: string;
  events: LeagueEvent[];
}

export function LeagueEventsWidget({ data }: { data: LeagueEventsData }) {
  if (!data?.events?.length) {
    return (
      <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/10 text-white/40 text-sm text-center">
        No upcoming events.
      </div>
    );
  }

  const rawKey = data.league || data.league_key || "unknown";
  const leagueName = rawKey
    .replace(/[_./]/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());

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
  const getGameLink = (ev: LeagueEvent) => {
    const eventId = ev.event_id || ev.id;
    if (!eventId) return null;
    return `https://www.thesportsdb.com/event/${eventId}`;
  };

  return (
    <div className="bg-white/10 backdrop-blur-md rounded-2xl border border-white/10 overflow-hidden">
      <div className="p-5 pb-3">
        <div className="flex items-center gap-2 mb-1">
          <div className="inline-flex items-center gap-1.5 px-2 py-1 bg-indigo-500/20 border border-indigo-500/30 rounded-lg">
            <div className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
            <span className="text-[9px] font-black text-indigo-200 uppercase tracking-tighter">
              Upcoming Events
            </span>
          </div>
          <span className="text-white/60 text-xs font-bold truncate">{leagueName}</span>
        </div>
      </div>

      <div className="px-5 pb-5 flex flex-col gap-2">
        {data.events.slice(0, 10).map((ev, i) => {
          const home = ev.home_team || ev.home || "TBD";
          const away = ev.away_team || ev.away || "TBD";
          const time = ev.start_time || ev.commence_time || "";
          const eventId = ev.event_id || ev.id;
          const gameLink = getGameLink(ev);

          const content = (
            <>
              <div className="flex items-center justify-between mb-1">
                <span className="text-white text-xs font-bold">{away} @ {home}</span>
                <div className="flex items-center gap-1.5">
                  {eventId && (
                    <span className="text-white/20 text-[8px] font-bold">#{eventId}</span>
                  )}
                  {gameLink && (
                    <svg className="w-3 h-3 text-white/20 group-hover/event:text-indigo-300 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <svg className="w-3 h-3 text-white/20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span className="text-white/30 text-[9px] font-bold">{formatTime(time)}</span>
              </div>
            </>
          );

          return gameLink ? (
            <a
              key={i}
              href={gameLink}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-black/20 rounded-xl p-3 border border-white/5 hover:bg-white/5 hover:border-indigo-500/30 transition-all group/event"
            >
              {content}
            </a>
          ) : (
            <div
              key={i}
              className="bg-black/20 rounded-xl p-3 border border-white/5 hover:bg-white/5 transition-all"
            >
              {content}
            </div>
          );
        })}
      </div>
    </div>
  );
}
