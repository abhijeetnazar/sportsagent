// @ts-nocheck
"use client";

export interface StandingEntry {
  position: string | number;
  team: string;
  team_id?: string;
  team_badge?: string;
  played: string | number;
  won: string | number;
  drawn: string | number;
  lost: string | number;
  goal_difference: string | number;
  goals_for?: string | number;
  goals_against?: string | number;
  points: string | number;
  form?: string;
}

export interface StandingsWidgetData {
  sport?: string;
  league?: string;
  season?: string;
  standings: StandingEntry[];
}

export function StandingsWidget({ data }: { data: StandingsWidgetData }) {
  if (!data?.standings?.length) {
    return (
      <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/10 text-white/40 text-sm text-center">
        No standings data available.
      </div>
    );
  }

  const leagueName = data.league || "League";
  const seasonName = data.season || "Current Season";

  // Helper to get position color (for Champions League, Europa, Relegation zones)
  const getPositionColor = (position: number) => {
    if (position <= 4) return "text-blue-400"; // Champions League
    if (position <= 6) return "text-green-400"; // Europa League
    if (position >= data.standings.length - 2) return "text-red-400"; // Relegation
    return "text-white/80";
  };

  return (
    <div className="bg-gradient-to-br from-indigo-600/30 to-purple-600/30 rounded-[2.5rem] shadow-2xl w-full border border-indigo-500/20 overflow-hidden relative group">
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 via-transparent to-transparent opacity-50" />

      <div className="bg-white/10 backdrop-blur-3xl p-6 relative z-10">
        <div className="flex items-center justify-between mb-6">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2 py-1 bg-indigo-500/20 border border-indigo-500/30 rounded-lg mb-3">
              <svg className="w-3 h-3 text-indigo-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              <span className="text-[9px] font-black text-indigo-200 uppercase tracking-tighter">Standings</span>
            </div>
            <h3 className="text-xl font-black text-white tracking-tighter uppercase leading-none">{leagueName}</h3>
            <p className="text-white/40 text-[9px] font-bold mt-1">{seasonName}</p>
          </div>
          <div className="bg-white/5 px-3 py-1.5 rounded-xl border border-white/5">
            <span className="text-white/60 text-[10px] font-black uppercase tracking-tighter">
              {data.standings.length} Teams
            </span>
          </div>
        </div>

        {/* Table Header */}
        <div className="bg-black/30 rounded-xl p-3 mb-2 border border-white/5">
          <div className="grid grid-cols-[40px_35px_1fr_55px_55px_55px_55px_65px_65px] gap-2 text-[8px] font-black text-white/40 uppercase tracking-wider">
            <div className="text-center">Pos</div>
            <div></div>
            <div>Team</div>
            <div className="text-center">P</div>
            <div className="text-center">W</div>
            <div className="text-center">D</div>
            <div className="text-center">L</div>
            <div className="text-center">GD</div>
            <div className="text-center">Pts</div>
          </div>
        </div>

        {/* Table Body */}
        <div className="flex flex-col gap-1 max-h-[600px] overflow-y-auto scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
          {data.standings.map((entry, i) => {
            const position = typeof entry.position === 'string' ? parseInt(entry.position) : entry.position;
            const positionColor = getPositionColor(position);
            const teamLink = entry.team_id ? `https://www.thesportsdb.com/team/${entry.team_id}` : null;

            const content = (
              <div className="grid grid-cols-[40px_35px_1fr_55px_55px_55px_55px_65px_65px] gap-2 text-xs items-center">
                <div className={`text-center font-black text-sm ${positionColor}`}>
                  {entry.position}
                </div>
                <div className="flex items-center justify-center">
                  {entry.team_badge ? (
                    <img
                      src={entry.team_badge}
                      alt={entry.team}
                      className="w-6 h-6 object-contain"
                      onError={(e) => { e.currentTarget.style.display = 'none'; }}
                    />
                  ) : (
                    <div className="w-6 h-6 bg-white/5 rounded-full flex items-center justify-center text-[8px] text-white/40 font-bold">
                      {entry.team?.charAt(0) || '?'}
                    </div>
                  )}
                </div>
                <div className="text-white font-bold truncate">{entry.team}</div>
                <div className="text-white/70 text-center font-bold">{entry.played || '0'}</div>
                <div className="text-green-400 text-center font-bold">{entry.won || '0'}</div>
                <div className="text-yellow-400 text-center font-bold">{entry.drawn || '0'}</div>
                <div className="text-red-400 text-center font-bold">{entry.lost || '0'}</div>
                <div className={`text-center font-bold ${
                  parseInt(entry.goal_difference?.toString() || '0') > 0
                    ? 'text-green-400'
                    : parseInt(entry.goal_difference?.toString() || '0') < 0
                      ? 'text-red-400'
                      : 'text-white/40'
                }`}>
                  {parseInt(entry.goal_difference?.toString() || '0') > 0 ? '+' : ''}{entry.goal_difference || '0'}
                </div>
                <div className="text-white text-center font-black text-sm">{entry.points || '0'}</div>
              </div>
            );

            return teamLink ? (
              <a
                key={i}
                href={teamLink}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-black/20 rounded-lg p-2 border border-white/5 transition-all hover:bg-white/5 hover:border-indigo-500/30 group/team"
              >
                {content}
              </a>
            ) : (
              <div
                key={i}
                className="bg-black/20 rounded-lg p-2 border border-white/5"
              >
                {content}
              </div>
            );
          })}
        </div>

        {/* Legend */}
        <div className="mt-4 pt-3 border-t border-white/10 flex flex-wrap gap-3 text-[8px] font-bold">
          <div className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-full bg-blue-400"></div>
            <span className="text-white/50">Champions League</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-full bg-green-400"></div>
            <span className="text-white/50">Europa League</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-full bg-red-400"></div>
            <span className="text-white/50">Relegation</span>
          </div>
        </div>
      </div>
    </div>
  );
}
