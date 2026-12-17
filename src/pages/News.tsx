import { useEffect, useState } from "react";
import { Loader2, Newspaper, TrendingDown, TrendingUp } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageContext";
import { Shell } from "@/game/state/ui";
import { fetchNews, type News as N } from "@/game/events/api";
import { newsStrings } from "@/game/events/strings";

export default function News() {
  const { language } = useLanguage();
  const t = newsStrings(language);
  const [data, setData] = useState<N | null>(null);
  const [failed, setFailed] = useState(false);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    void fetchNews().then((d) => (d ? setData(d) : setFailed(true)));
    const id = window.setInterval(() => setNow(Date.now()), 30000);
    return () => window.clearInterval(id);
  }, []);

  const k = (kind: string) => t.kind[kind] ?? { emoji: "📰", title: kind, text: "" };

  return (
    <Shell title={t.title} icon={Newspaper} accent="text-sky-300">
      <section className="relative mb-5 overflow-hidden rounded-2xl border border-sky-400/30 bg-gradient-to-br from-sky-900/50 via-indigo-900/40 to-slate-900/80 p-5">
        <div className="pointer-events-none absolute -right-2 -top-4 text-[110px] opacity-10" aria-hidden>📰</div>
        <p className="relative max-w-2xl text-sm leading-relaxed text-sky-50/90">{t.intro}</p>
        {data && <p className="relative mt-3 text-xs text-sky-100">{t.nextDay(t.span(data.nextDay - now / 1000))}</p>}
      </section>

      {!data ? (
        failed ? <p className="text-sm text-muted-foreground">{t.failed}</p> : <p className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /></p>
      ) : (
        <>
          <h2 className="mb-3 font-semibold">{t.now}</h2>
          {data.active.length === 0 ? <p className="mb-6 text-sm text-muted-foreground">{t.quiet}</p> : (
            <div className="mb-6 grid gap-3 md:grid-cols-2">
              {data.active.map((e) => {
                const up = e.pct > 0;
                return (
                  <article key={e.id} className={`rounded-2xl border p-4 ${up ? "border-emerald-400/40 bg-emerald-500/5" : "border-rose-400/40 bg-rose-500/5"}`}>
                    <div className="flex items-center gap-3">
                      <span className="text-4xl">{k(e.kind).emoji}</span>
                      <div className="min-w-0 flex-1">
                        <h3 className="font-semibold">{k(e.kind).title}</h3>
                        <p className="text-xs text-muted-foreground">{t.ends(t.span(e.ends - now / 1000))}</p>
                      </div>
                      <span className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-sm font-bold ${up ? "bg-emerald-500/20 text-emerald-200" : "bg-rose-500/20 text-rose-200"}`}>
                        {up ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />}{t.pct(e.pct)}
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-foreground/90">{k(e.kind).text}</p>
                    {e.goods && e.goods.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {e.goods.map((g) => (
                          <span key={g.good} className="rounded-lg bg-black/30 px-2 py-1 text-xs">
                            {g.good} <span className="text-muted-foreground line-through">{g.base.toFixed(2)}</span>{" "}
                            <b className={g.price >= g.base ? "text-emerald-300" : "text-rose-300"}>{g.price.toFixed(2)}</b>
                          </span>
                        ))}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
          {data.past.length > 0 && (
            <>
              <h2 className="mb-2 font-semibold">{t.past}</h2>
              <ul className="space-y-1.5">
                {data.past.map((e) => (
                  <li key={e.id} className="flex items-center gap-3 rounded-lg border border-border bg-card/50 px-3 py-2 text-sm">
                    <span className="text-xl">{k(e.kind).emoji}</span>
                    <span className="flex-1">{k(e.kind).title}</span>
                    <span className="text-xs text-muted-foreground">{new Date(e.starts * 1000).toISOString().slice(0, 10)}</span>
                    <span className={e.pct > 0 ? "text-emerald-300" : "text-rose-300"}>{t.pct(e.pct)}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </>
      )}
    </Shell>
  );
}
