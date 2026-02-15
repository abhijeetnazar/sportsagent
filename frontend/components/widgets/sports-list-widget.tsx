// @ts-nocheck
"use client";

export interface SportEntry {
  id?: string | number;
  name: string;
  key?: string;
}

export interface SportsListData {
  sports?: SportEntry[];
  leagues?: SportEntry[];
  teams?: SportEntry[];
  league_id?: number;
}

export function SportsListWidget({ data }: { data: SportsListData }) {
  const items = data.sports || data.leagues || data.teams || [];
  const listType = data.sports ? "Sports" : data.leagues ? "Leagues" : "Teams";

  if (!items.length) {
    return (
      <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/10 text-white/40 text-sm text-center">
        No {listType.toLowerCase()} data available.
      </div>
    );
  }

  return (
    <div className="bg-white/10 backdrop-blur-md rounded-2xl border border-white/10 overflow-hidden">
      <div className="p-5 pb-3">
        <div className="flex items-center gap-2 mb-1">
          <div className="inline-flex items-center gap-1.5 px-2 py-1 bg-violet-500/20 border border-violet-500/30 rounded-lg">
            <div className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-pulse" />
            <span className="text-[9px] font-black text-violet-200 uppercase tracking-tighter">
              {listType}
            </span>
          </div>
          <span className="text-white/40 text-[9px] font-bold uppercase tracking-widest">
            {items.length} items
          </span>
        </div>
      </div>

      <div className="px-5 pb-5">
        <div className="bg-black/20 rounded-xl border border-white/5 overflow-hidden">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-white/5">
                <th className="text-left text-white/30 font-black uppercase text-[8px] tracking-widest py-2 px-3">
                  ID
                </th>
                <th className="text-left text-white/30 font-black uppercase text-[8px] tracking-widest py-2 px-3">
                  Name
                </th>
                {(data.leagues && data.leagues[0]?.key) && (
                  <th className="text-left text-white/30 font-black uppercase text-[8px] tracking-widest py-2 px-3">
                    Key
                  </th>
                )}
              </tr>
            </thead>
            <tbody>
              {items.slice(0, 20).map((item, i) => (
                <tr
                  key={i}
                  className="border-b border-white/5 last:border-0 hover:bg-white/5 transition-colors"
                >
                  <td className="py-2 px-3 text-white/50 font-bold">{item.id || i + 1}</td>
                  <td className="py-2 px-3 text-white font-bold">{item.name}</td>
                  {item.key && (
                    <td className="py-2 px-3 text-white/40 font-mono text-[10px]">{item.key}</td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
