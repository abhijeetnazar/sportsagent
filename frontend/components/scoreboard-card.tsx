// @ts-nocheck
"use client";

export interface ScoreboardEntry {
  event_id?: string | number;
  home_team: string;
  away_team: string;
  home_score: string | number;
  away_score: string | number;
  status: string;
  start_time?: string;
  sport?: string;
}

export interface ScoreboardData {
  sport?: string;
  league?: string;
  league_key?: string;
  scoreboard: ScoreboardEntry[];
}

export function ScoreboardCard({ data, themeColor }: { data: ScoreboardData; themeColor: string }) {
  if (!data?.scoreboard?.length) {
    return (
      <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/10 text-white/40 text-sm text-center">
        No scoreboard data available.
      </div>
    );
  }

  const rawKey = data.league || data.league_key || "unknown";
  const leagueName = rawKey
    .replace(/[_./]/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());

  // Helper to construct TheSportsDB game link
  const getGameLink = (game: ScoreboardEntry) => {
    if (!game.event_id) return null;
    return `https://www.thesportsdb.com/event/${game.event_id}`;
  };

  return (
    <div
      style={{ backgroundColor: themeColor }}
      className="rounded-[2.5rem] shadow-2xl w-full border border-amber-500/20 overflow-hidden relative group"
    >
      <div className="absolute inset-0 bg-gradient-to-br from-amber-500/10 via-transparent to-transparent opacity-50" />

      <div className="bg-white/10 backdrop-blur-3xl p-6 relative z-10">
        <div className="flex items-center justify-between mb-6">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2 py-1 bg-amber-500/20 border border-amber-500/30 rounded-lg mb-3">
              <div className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
              <span className="text-[9px] font-black text-amber-200 uppercase tracking-tighter">Scoreboard</span>
            </div>
            <h3 className="text-xl font-black text-white tracking-tighter uppercase leading-none">{leagueName}</h3>
          </div>
          <div className="bg-white/5 px-3 py-1.5 rounded-xl border border-white/5">
            <span className="text-white/60 text-[10px] font-black uppercase tracking-tighter">
              {data.scoreboard.length} Games
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          {data.scoreboard.map((game, i) => {
            const isLive = game.status?.toLowerCase().includes("live") || game.status?.toLowerCase().includes("in_progress");
            const isFinal = game.status?.toLowerCase().includes("final") || game.status?.toLowerCase().includes("complete");
            const hasScore = game.home_score !== "—" && game.away_score !== "—";
            const gameLink = getGameLink(game);

            const content = (
              <>
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-white font-bold text-xs">{game.away_team}</span>
                      {hasScore && (
                        <span className="text-white font-black text-sm">{game.away_score}</span>
                      )}
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-white font-bold text-xs">{game.home_team}</span>
                      {hasScore && (
                        <span className="text-white font-black text-sm">{game.home_score}</span>
                      )}
                    </div>
                  </div>
                  <div className="ml-3 text-right flex flex-col items-end gap-1">
                    <span className={`text-[8px] font-black uppercase tracking-tighter px-1.5 py-0.5 rounded ${
                      isLive ? "bg-red-500/30 text-red-300" :
                      isFinal ? "bg-white/10 text-white/40" :
                      "bg-emerald-500/20 text-emerald-300"
                    }`}>
                      {isLive ? "LIVE" : isFinal ? "FINAL" : game.status || "Upcoming"}
                    </span>
                    {gameLink && (
                      <svg className="w-3 h-3 text-white/20 group-hover/game:text-amber-300 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                      </svg>
                    )}
                  </div>
                </div>
              </>
            );

            return gameLink ? (
              <a
                key={i}
                href={gameLink}
                target="_blank"
                rel="noopener noreferrer"
                className={`bg-black/20 rounded-xl p-3 border ${isLive ? "border-red-500/30" : "border-white/5"} transition-all hover:bg-white/5 hover:border-amber-500/30 group/game`}
              >
                {content}
              </a>
            ) : (
              <div
                key={i}
                className={`bg-black/20 rounded-xl p-3 border ${isLive ? "border-red-500/30" : "border-white/5"} transition-all hover:bg-white/5`}
              >
                {content}
              </div>
            );
          })}
        </div>

      </div>
    </div>
  );
}
