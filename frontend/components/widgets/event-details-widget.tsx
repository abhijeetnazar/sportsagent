// @ts-nocheck
"use client";

export interface EventDetailsData {
  event_id?: string | number;
  sport?: string;
  league?: string;
  home_team: string;
  away_team: string;
  home_score?: string | number;
  away_score?: string | number;
  status?: string;
  venue?: string;
  start_time?: string;
  broadcast?: string[];
  attendance?: string | number;
  weather?: string;
  odds?: any;
  header?: any;
  game_info?: any;
}

export function EventDetailsWidget({ data }: { data: EventDetailsData }) {
  if (!data?.home_team || !data?.away_team) {
    return (
      <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/10 text-white/40 text-sm text-center">
        No event details available.
      </div>
    );
  }

  const isLive = data.status?.toLowerCase().includes("live") || data.status?.toLowerCase().includes("in_progress");
  const isFinal = data.status?.toLowerCase().includes("final") || data.status?.toLowerCase().includes("complete");
  const hasScore = data.home_score != null && data.away_score != null && data.home_score !== "—";

  const formatTime = (t: string) => {
    if (!t) return "TBD";
    try {
      return new Date(t).toLocaleString(undefined, {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
        timeZoneName: "short",
      });
    } catch {
      return t;
    }
  };

  // Helper to construct TheSportsDB game link
  const getGameLink = () => {
    if (!data.event_id) return null;
    return `https://www.thesportsdb.com/event/${data.event_id}`;
  };

  const gameLink = getGameLink();

  return (
    <div className="bg-gradient-to-br from-orange-600/30 to-red-600/30 rounded-[2.5rem] shadow-2xl w-full border border-orange-500/20 overflow-hidden relative group">
      <div className="absolute inset-0 bg-gradient-to-br from-orange-500/10 via-transparent to-transparent opacity-50" />

      <div className="bg-white/10 backdrop-blur-3xl p-6 relative z-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="inline-flex items-center gap-1.5 px-2 py-1 bg-orange-500/20 border border-orange-500/30 rounded-lg">
            <div className={`w-1.5 h-1.5 rounded-full ${isLive ? "bg-red-400 animate-pulse" : "bg-orange-400"}`} />
            <span className="text-[9px] font-black text-orange-200 uppercase tracking-tighter">
              {isLive ? "LIVE NOW" : isFinal ? "FINAL" : "Event Details"}
            </span>
          </div>
          {data.event_id && (
            <span className="text-white/30 text-[9px] font-bold">
              ID: {data.event_id}
            </span>
          )}
        </div>

        {/* Matchup */}
        <div className="bg-black/20 rounded-2xl p-6 border border-white/5 mb-4">
          <div className="flex items-center justify-between">
            <div className="flex-1 text-center">
              <div className="text-white font-black text-2xl tracking-tight leading-tight mb-2">
                {data.away_team}
              </div>
              <span className="text-white/30 text-[9px] font-black uppercase tracking-widest">Away</span>
              {hasScore && (
                <div className="text-white font-black text-5xl mt-3">{data.away_score}</div>
              )}
            </div>
            <div className="px-6">
              <span className="text-white/20 font-black text-2xl">@</span>
            </div>
            <div className="flex-1 text-center">
              <div className="text-white font-black text-2xl tracking-tight leading-tight mb-2">
                {data.home_team}
              </div>
              <span className="text-white/30 text-[9px] font-black uppercase tracking-widest">Home</span>
              {hasScore && (
                <div className="text-white font-black text-5xl mt-3">{data.home_score}</div>
              )}
            </div>
          </div>
        </div>

        {/* Details Grid */}
        <div className="grid grid-cols-1 gap-3 mb-4">
          {/* Status */}
          {data.status && (
            <div className="bg-black/20 rounded-xl p-3 border border-white/5">
              <div className="flex items-center gap-2">
                <svg className="w-4 h-4 text-white/30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span className="text-white/50 text-[10px] font-black uppercase tracking-wider">Status</span>
              </div>
              <div className="text-white font-bold text-sm mt-1">{data.status}</div>
            </div>
          )}

          {/* Venue */}
          {data.venue && (
            <div className="bg-black/20 rounded-xl p-3 border border-white/5">
              <div className="flex items-center gap-2">
                <svg className="w-4 h-4 text-white/30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <span className="text-white/50 text-[10px] font-black uppercase tracking-wider">Venue</span>
              </div>
              <div className="text-white font-bold text-sm mt-1">{data.venue}</div>
            </div>
          )}

          {/* Time */}
          {data.start_time && (
            <div className="bg-black/20 rounded-xl p-3 border border-white/5">
              <div className="flex items-center gap-2">
                <svg className="w-4 h-4 text-white/30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span className="text-white/50 text-[10px] font-black uppercase tracking-wider">Time</span>
              </div>
              <div className="text-white font-bold text-xs mt-1 leading-relaxed">{formatTime(data.start_time)}</div>
            </div>
          )}

          {/* Attendance */}
          {data.attendance && (
            <div className="bg-black/20 rounded-xl p-3 border border-white/5">
              <div className="flex items-center gap-2">
                <svg className="w-4 h-4 text-white/30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
                <span className="text-white/50 text-[10px] font-black uppercase tracking-wider">Attendance</span>
              </div>
              <div className="text-white font-bold text-sm mt-1">{data.attendance}</div>
            </div>
          )}

          {/* Weather */}
          {data.weather && (
            <div className="bg-black/20 rounded-xl p-3 border border-white/5">
              <div className="flex items-center gap-2">
                <svg className="w-4 h-4 text-white/30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" />
                </svg>
                <span className="text-white/50 text-[10px] font-black uppercase tracking-wider">Weather</span>
              </div>
              <div className="text-white font-bold text-sm mt-1">{data.weather}</div>
            </div>
          )}
        </div>

        {/* TheSportsDB Link */}
        {gameLink && (
          <a
            href={gameLink}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 w-full bg-orange-500/20 hover:bg-orange-500/30 border border-orange-500/30 hover:border-orange-400/50 rounded-xl p-3 flex items-center justify-center gap-2 transition-all group/link"
          >
            <span className="text-orange-200 font-black text-xs uppercase tracking-wider">
              View Full Event Details
            </span>
            <svg className="w-4 h-4 text-orange-300 group-hover/link:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
          </a>
        )}
      </div>
    </div>
  );
}
