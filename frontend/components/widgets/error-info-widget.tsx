// @ts-nocheck
"use client";

export interface ErrorInfoWidgetData {
  title?: string;
  message?: string;
  suggestion?: string;
  accentColor?: "orange" | "red" | "indigo" | "amber";
}

const ACCENT_COLORS = {
  orange: {
    from: "from-orange-600/30",
    to: "to-amber-600/30",
    overlay: "from-orange-500/10",
    badge: "bg-orange-500/20 border-orange-500/30",
    badgeText: "text-orange-200",
    icon: "text-orange-300",
    border: "border-orange-500/20",
    msgBg: "bg-orange-500/10 border-orange-500/20",
    msgText: "text-orange-200",
    suggBg: "bg-white/5 border-white/10",
  },
  red: {
    from: "from-red-600/30",
    to: "to-rose-600/30",
    overlay: "from-red-500/10",
    badge: "bg-red-500/20 border-red-500/30",
    badgeText: "text-red-200",
    icon: "text-red-300",
    border: "border-red-500/20",
    msgBg: "bg-red-500/10 border-red-500/20",
    msgText: "text-red-200",
    suggBg: "bg-white/5 border-white/10",
  },
  indigo: {
    from: "from-indigo-600/30",
    to: "to-violet-600/30",
    overlay: "from-indigo-500/10",
    badge: "bg-indigo-500/20 border-indigo-500/30",
    badgeText: "text-indigo-200",
    icon: "text-indigo-300",
    border: "border-indigo-500/20",
    msgBg: "bg-indigo-500/10 border-indigo-500/20",
    msgText: "text-indigo-200",
    suggBg: "bg-white/5 border-white/10",
  },
  amber: {
    from: "from-amber-600/30",
    to: "to-yellow-600/30",
    overlay: "from-amber-500/10",
    badge: "bg-amber-500/20 border-amber-500/30",
    badgeText: "text-amber-200",
    icon: "text-amber-300",
    border: "border-amber-500/20",
    msgBg: "bg-amber-500/10 border-amber-500/20",
    msgText: "text-amber-200",
    suggBg: "bg-white/5 border-white/10",
  },
};

export function ErrorInfoWidget({ data }: { data: ErrorInfoWidgetData }) {
  const title = data?.title || "Information";
  const message = data?.message || "No additional details available.";
  const suggestion = data?.suggestion || "";
  const accent = ACCENT_COLORS[data?.accentColor || "orange"];

  return (
    <div className={`bg-gradient-to-br ${accent.from} ${accent.to} rounded-[2.5rem] shadow-2xl w-full ${accent.border} overflow-hidden relative group`}>
      <div className={`absolute inset-0 bg-gradient-to-br ${accent.overlay} via-transparent to-transparent opacity-50`} />

      <div className="bg-white/10 backdrop-blur-3xl p-6 relative z-10">
        <div className="flex items-center justify-between mb-5">
          <div>
            <div className={`inline-flex items-center gap-1.5 px-2 py-1 ${accent.badge} rounded-lg mb-3`}>
              <svg className={`w-3 h-3 ${accent.icon}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
              <span className={`text-[9px] font-black ${accent.badgeText} uppercase tracking-tighter`}>Notice</span>
            </div>
            <h3 className="text-xl font-black text-white tracking-tighter uppercase leading-none">{title}</h3>
          </div>
        </div>

        <div className={`${accent.msgBg} rounded-xl p-4 border mb-4`}>
          <p className={`${accent.msgText} text-sm font-medium leading-relaxed`}>{message}</p>
        </div>

        {suggestion && (
          <div className={`${accent.suggBg} rounded-xl p-4 border`}>
            <div className="flex items-start gap-2">
              <svg className="w-4 h-4 text-white/40 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-white/60 text-xs font-medium leading-relaxed">{suggestion}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
