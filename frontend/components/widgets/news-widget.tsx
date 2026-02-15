// @ts-nocheck
"use client";

export interface NewsArticle {
  headline: string;
  description?: string;
  published?: string;
  link?: string;
}

export interface NewsWidgetData {
  sport?: string;
  league?: string;
  articles: NewsArticle[];
}

export function NewsWidget({ data }: { data: NewsWidgetData }) {
  if (!data?.articles?.length) {
    return (
      <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 border border-white/10 text-white/40 text-sm text-center">
        No news articles available.
      </div>
    );
  }

  const leagueName = data.league
    ? data.league.replace(/[_./]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())
    : "Sports News";

  const formatDate = (dateStr: string) => {
    if (!dateStr) return "";
    try {
      return new Date(dateStr).toLocaleString(undefined, {
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="bg-gradient-to-br from-cyan-600/30 to-blue-600/30 rounded-[2.5rem] shadow-2xl w-full border border-cyan-500/20 overflow-hidden relative group">
      <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 via-transparent to-transparent opacity-50" />

      <div className="bg-white/10 backdrop-blur-3xl p-6 relative z-10">
        <div className="flex items-center justify-between mb-6">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2 py-1 bg-cyan-500/20 border border-cyan-500/30 rounded-lg mb-3">
              <svg className="w-3 h-3 text-cyan-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z" />
              </svg>
              <span className="text-[9px] font-black text-cyan-200 uppercase tracking-tighter">Latest News</span>
            </div>
            <h3 className="text-xl font-black text-white tracking-tighter uppercase leading-none">{leagueName}</h3>
          </div>
          <div className="bg-white/5 px-3 py-1.5 rounded-xl border border-white/5">
            <span className="text-white/60 text-[10px] font-black uppercase tracking-tighter">
              {data.articles.length} Articles
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-3 max-h-[500px] overflow-y-auto scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
          {data.articles.map((article, i) => {
            const ArticleWrapper = article.link ? 'a' : 'div';
            const wrapperProps = article.link ? {
              href: article.link,
              target: "_blank",
              rel: "noopener noreferrer",
              className: "bg-black/20 rounded-xl p-4 border border-white/5 transition-all hover:bg-white/5 hover:border-cyan-500/30 block cursor-pointer group/article"
            } : {
              className: "bg-black/20 rounded-xl p-4 border border-white/5"
            };

            return (
              <ArticleWrapper key={i} {...wrapperProps}>
                <div className="flex flex-col gap-2">
                  <div className="flex items-start justify-between gap-3">
                    <h4 className="text-white font-bold text-sm leading-snug flex-1">
                      {article.headline}
                    </h4>
                    <div className="flex flex-col items-end gap-1">
                      {article.published && (
                        <span className="text-white/30 text-[9px] font-bold whitespace-nowrap">
                          {formatDate(article.published)}
                        </span>
                      )}
                      {article.link && (
                        <svg className="w-3 h-3 text-cyan-400 group-hover/article:translate-x-0.5 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                        </svg>
                      )}
                    </div>
                  </div>

                  {article.description && (
                    <p className="text-white/60 text-xs leading-relaxed line-clamp-2">
                      {article.description}
                    </p>
                  )}

                  {article.link && article.source && (
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-cyan-300 text-[9px] font-bold">
                        {article.source}
                      </span>
                      <span className="text-white/20 text-[9px]">•</span>
                      <span className="text-cyan-400 text-[9px] font-bold">
                        Click to read full article →
                      </span>
                    </div>
                  )}
                </div>
              </ArticleWrapper>
            );
          })}
        </div>
      </div>
    </div>
  );
}
