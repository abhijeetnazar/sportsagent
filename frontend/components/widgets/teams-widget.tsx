// @ts-nocheck
"use client";

export interface Team {
  id?: string | number;
  name: string;
  abbreviation?: string;
  logo?: string;
}

export interface TeamsWidgetData {
  sport?: string;
  league?: string;
  teams: Team[];
}

export function TeamsWidget({ data }: { data: TeamsWidgetData }) {
  if (!data?.teams?.length) {
    return (
      <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/10 text-white/40 text-sm text-center">
        No teams data available.
      </div>
    );
  }

  const leagueName = data.league
    ? data.league.replace(/[_./]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())
    : "Teams";

  // Helper to construct TheSportsDB team link
  const getTeamLink = (teamId: string | number | undefined) => {
    if (!teamId) return null;
    return `https://www.thesportsdb.com/team/${teamId}`;
  };

  return (
    <div className="bg-gradient-to-br from-purple-600/30 to-pink-600/30 rounded-[2.5rem] shadow-2xl w-full border border-purple-500/20 overflow-hidden relative group">
      <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 via-transparent to-transparent opacity-50" />

      <div className="bg-white/10 backdrop-blur-3xl p-6 relative z-10">
        <div className="flex items-center justify-between mb-6">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2 py-1 bg-purple-500/20 border border-purple-500/30 rounded-lg mb-3">
              <svg className="w-3 h-3 text-purple-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              <span className="text-[9px] font-black text-purple-200 uppercase tracking-tighter">Teams</span>
            </div>
            <h3 className="text-xl font-black text-white tracking-tighter uppercase leading-none">{leagueName}</h3>
          </div>
          <div className="bg-white/5 px-3 py-1.5 rounded-xl border border-white/5">
            <span className="text-white/60 text-[10px] font-black uppercase tracking-tighter">
              {data.teams.length} Teams
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 max-h-[500px] overflow-y-auto scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
          {data.teams.map((team, i) => {
            const teamLink = getTeamLink(team.id);
            const content = (
              <>
                {team.logo && (
                  <div className="w-12 h-12 rounded-lg bg-white/10 flex items-center justify-center p-2 border border-white/5">
                    <img
                      src={team.logo}
                      alt={team.name}
                      className="w-full h-full object-contain"
                      onError={(e) => {
                        e.currentTarget.style.display = "none";
                      }}
                    />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="text-white font-bold text-xs leading-tight mb-1 truncate">
                    {team.name}
                  </div>
                  {team.abbreviation && (
                    <div className="text-white/40 text-[9px] font-black uppercase tracking-wider">
                      {team.abbreviation}
                    </div>
                  )}
                  {team.id && (
                    <div className="text-white/20 text-[8px] font-bold mt-0.5">
                      ID: {team.id}
                    </div>
                  )}
                </div>
              </>
            );

            return teamLink ? (
              <a
                key={i}
                href={teamLink}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-black/20 rounded-xl p-3 border border-white/5 transition-all hover:bg-white/5 hover:border-purple-500/30 flex items-center gap-3 group/team"
              >
                {content}
                <svg className="w-3 h-3 text-white/20 group-hover/team:text-purple-300 transition-colors flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
              </a>
            ) : (
              <div
                key={i}
                className="bg-black/20 rounded-xl p-3 border border-white/5 flex items-center gap-3"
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
