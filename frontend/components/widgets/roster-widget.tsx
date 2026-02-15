// @ts-nocheck
"use client";

export interface PlayerEntry {
  player_id?: string;
  name: string;
  position?: string;
  number?: string | number;
  nationality?: string;
  birth_date?: string;
  height?: string;
  weight?: string;
  thumbnail?: string;
}

export interface RosterWidgetData {
  sport?: string;
  league?: string;
  team_id?: string;
  roster: PlayerEntry[];
}

export function RosterWidget({ data }: { data: RosterWidgetData }) {
  if (!data?.roster?.length) {
    return (
      <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/10 text-white/40 text-sm text-center">
        No roster data available.
      </div>
    );
  }

  const teamName = data.team_id || "Team";
  const leagueName = data.league || "League";

  return (
    <div className="bg-gradient-to-br from-emerald-600/30 to-teal-600/30 rounded-[2.5rem] shadow-2xl w-full border border-emerald-500/20 overflow-hidden relative group">
      <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 via-transparent to-transparent opacity-50" />

      <div className="bg-white/10 backdrop-blur-3xl p-6 relative z-10">
        <div className="flex items-center justify-between mb-6">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2 py-1 bg-emerald-500/20 border border-emerald-500/30 rounded-lg mb-3">
              <svg className="w-3 h-3 text-emerald-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              <span className="text-[9px] font-black text-emerald-200 uppercase tracking-tighter">Roster</span>
            </div>
            <h3 className="text-xl font-black text-white tracking-tighter uppercase leading-none">{teamName}</h3>
            <p className="text-white/40 text-[9px] font-bold mt-1">{leagueName}</p>
          </div>
          <div className="bg-white/5 px-3 py-1.5 rounded-xl border border-white/5">
            <span className="text-white/60 text-[10px] font-black uppercase tracking-tighter">
              {data.roster.length} Players
            </span>
          </div>
        </div>

        {/* Player Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 max-h-[600px] overflow-y-auto scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
          {data.roster.map((player, i) => {
            const playerLink = player.player_id ? `https://www.thesportsdb.com/player/${player.player_id}` : null;

            const content = (
              <>
                {player.thumbnail && (
                  <div className="w-16 h-16 rounded-xl bg-white/5 flex items-center justify-center overflow-hidden border border-white/10">
                    <img
                      src={player.thumbnail}
                      alt={player.name}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                  </div>
                )}
                {!player.thumbnail && (
                  <div className="w-16 h-16 rounded-xl bg-white/5 flex items-center justify-center border border-white/10">
                    <svg className="w-8 h-8 text-white/20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    {player.number && (
                      <div className="bg-emerald-500/20 border border-emerald-500/30 rounded-md px-2 py-0.5">
                        <span className="text-emerald-300 font-black text-xs">#{player.number}</span>
                      </div>
                    )}
                    <div className="text-white font-bold text-sm leading-tight truncate">
                      {player.name}
                    </div>
                  </div>
                  {player.position && (
                    <div className="text-white/60 text-[10px] font-bold mb-1">
                      {player.position}
                    </div>
                  )}
                  <div className="flex flex-wrap gap-2 text-[9px] text-white/40 font-bold">
                    {player.nationality && (
                      <div className="flex items-center gap-1">
                        <svg className="w-2.5 h-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 21v-4m0 0V5a2 2 0 012-2h6.5l1 1H21l-3 6 3 6h-8.5l-1-1H5a2 2 0 00-2 2zm9-13.5V9" />
                        </svg>
                        <span>{player.nationality}</span>
                      </div>
                    )}
                    {player.height && (
                      <div>H: {player.height}</div>
                    )}
                    {player.weight && (
                      <div>W: {player.weight}</div>
                    )}
                  </div>
                  {player.birth_date && (
                    <div className="text-white/30 text-[8px] font-bold mt-1">
                      Born: {player.birth_date}
                    </div>
                  )}
                </div>
                {playerLink && (
                  <svg className="w-3 h-3 text-white/20 group-hover/player:text-emerald-300 transition-colors flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                  </svg>
                )}
              </>
            );

            return playerLink ? (
              <a
                key={i}
                href={playerLink}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-black/20 rounded-xl p-3 border border-white/5 transition-all hover:bg-white/5 hover:border-emerald-500/30 flex items-start gap-3 group/player"
              >
                {content}
              </a>
            ) : (
              <div
                key={i}
                className="bg-black/20 rounded-xl p-3 border border-white/5 flex items-start gap-3"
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
