// @ts-nocheck
"use client";

export interface LeagueInfoWidgetData {
  league_id?: string;
  name?: string;
  alternate_name?: string;
  sport?: string;
  country?: string;
  formed_year?: string;
  current_season?: string;
  gender?: string;
  badge?: string;
  logo?: string;
  trophy?: string;
  description?: string;
  website?: string;
  facebook?: string;
  twitter?: string;
  youtube?: string;
  total_teams?: string | number;
}

export function LeagueInfoWidget({ data }: { data: LeagueInfoWidgetData }) {
  if (!data?.name) {
    return (
      <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/10 text-white/40 text-sm text-center">
        No league information available.
      </div>
    );
  }

  const leagueLink = data.league_id ? `https://www.thesportsdb.com/league/${data.league_id}` : null;

  return (
    <div className="bg-gradient-to-br from-sky-600/30 to-blue-600/30 rounded-[2.5rem] shadow-2xl w-full border border-sky-500/20 overflow-hidden relative group">
      <div className="absolute inset-0 bg-gradient-to-br from-sky-500/10 via-transparent to-transparent opacity-50" />

      <div className="bg-white/10 backdrop-blur-3xl p-6 relative z-10">
        {/* Header */}
        <div className="flex items-start gap-4 mb-6">
          {data.badge && (
            <div className="w-20 h-20 rounded-2xl bg-white/10 flex items-center justify-center overflow-hidden border border-white/10 flex-shrink-0">
              <img
                src={data.badge}
                alt={data.name}
                className="w-16 h-16 object-contain"
                onError={(e) => { e.currentTarget.style.display = 'none'; }}
              />
            </div>
          )}
          <div className="flex-1 min-w-0">
            <div className="inline-flex items-center gap-1.5 px-2 py-1 bg-sky-500/20 border border-sky-500/30 rounded-lg mb-2">
              <svg className="w-3 h-3 text-sky-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="text-[9px] font-black text-sky-200 uppercase tracking-tighter">League Info</span>
            </div>
            <h3 className="text-xl font-black text-white tracking-tighter uppercase leading-tight">{data.name}</h3>
            {data.alternate_name && data.alternate_name !== data.name && (
              <p className="text-white/40 text-[10px] font-bold mt-0.5">{data.alternate_name}</p>
            )}
          </div>
        </div>

        {/* Info Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-5">
          {data.country && (
            <div className="bg-black/20 rounded-xl p-3 border border-white/5">
              <div className="text-white/40 text-[8px] font-black uppercase tracking-wider mb-1">Country</div>
              <div className="text-white font-bold text-sm">{data.country}</div>
            </div>
          )}
          {data.sport && (
            <div className="bg-black/20 rounded-xl p-3 border border-white/5">
              <div className="text-white/40 text-[8px] font-black uppercase tracking-wider mb-1">Sport</div>
              <div className="text-white font-bold text-sm">{data.sport}</div>
            </div>
          )}
          {data.current_season && (
            <div className="bg-black/20 rounded-xl p-3 border border-white/5">
              <div className="text-white/40 text-[8px] font-black uppercase tracking-wider mb-1">Season</div>
              <div className="text-white font-bold text-sm">{data.current_season}</div>
            </div>
          )}
          {data.formed_year && (
            <div className="bg-black/20 rounded-xl p-3 border border-white/5">
              <div className="text-white/40 text-[8px] font-black uppercase tracking-wider mb-1">Founded</div>
              <div className="text-white font-bold text-sm">{data.formed_year}</div>
            </div>
          )}
          {data.total_teams && (
            <div className="bg-black/20 rounded-xl p-3 border border-white/5">
              <div className="text-white/40 text-[8px] font-black uppercase tracking-wider mb-1">Teams</div>
              <div className="text-white font-bold text-sm">{data.total_teams}</div>
            </div>
          )}
          {data.gender && (
            <div className="bg-black/20 rounded-xl p-3 border border-white/5">
              <div className="text-white/40 text-[8px] font-black uppercase tracking-wider mb-1">Gender</div>
              <div className="text-white font-bold text-sm capitalize">{data.gender}</div>
            </div>
          )}
        </div>

        {/* Description */}
        {data.description && (
          <div className="bg-black/20 rounded-xl p-4 border border-white/5 mb-5">
            <p className="text-white/70 text-xs leading-relaxed line-clamp-4">{data.description}</p>
          </div>
        )}

        {/* Trophy Image */}
        {data.trophy && (
          <div className="flex justify-center mb-5">
            <div className="w-24 h-32 rounded-xl bg-white/5 flex items-center justify-center overflow-hidden border border-white/10">
              <img
                src={data.trophy}
                alt={`${data.name} Trophy`}
                className="w-20 h-28 object-contain"
                onError={(e) => { e.currentTarget.style.display = 'none'; }}
              />
            </div>
          </div>
        )}

        {/* Links */}
        <div className="flex flex-wrap gap-2">
          {data.website && (
            <a href={data.website.startsWith("http") ? data.website : `https://${data.website}`} target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-sky-500/10 hover:bg-sky-500/20 border border-sky-500/20 hover:border-sky-400/40 rounded-xl transition-all group/link">
              <svg className="w-3 h-3 text-sky-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9" />
              </svg>
              <span className="text-sky-300 font-bold text-[10px]">Website</span>
            </a>
          )}
          {data.facebook && (
            <a href={data.facebook.startsWith("http") ? data.facebook : `https://facebook.com/${data.facebook}`} target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/20 hover:border-blue-400/40 rounded-xl transition-all">
              <span className="text-blue-300 font-bold text-[10px]">Facebook</span>
            </a>
          )}
          {data.twitter && (
            <a href={data.twitter.startsWith("http") ? data.twitter : `https://twitter.com/${data.twitter}`} target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/20 hover:border-cyan-400/40 rounded-xl transition-all">
              <span className="text-cyan-300 font-bold text-[10px]">Twitter</span>
            </a>
          )}
          {data.youtube && (
            <a href={data.youtube.startsWith("http") ? data.youtube : `https://youtube.com/${data.youtube}`} target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 hover:border-red-400/40 rounded-xl transition-all">
              <span className="text-red-300 font-bold text-[10px]">YouTube</span>
            </a>
          )}
          {leagueLink && (
            <a href={leagueLink} target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 rounded-xl transition-all">
              <span className="text-white/60 font-bold text-[10px]">TheSportsDB</span>
              <svg className="w-3 h-3 text-white/40" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
