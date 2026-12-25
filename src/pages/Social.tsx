import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Flag, Heart, Loader2, MessagesSquare, PenLine, Send, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { lookForScrap } from "@/game/story/scraps";
import { useLanguage } from "@/i18n/LanguageContext";
import { useAccount } from "@/game/account/AccountContext";
import { Shell } from "@/game/state/ui";
import { deleteChat, fetchSocial, likePlot, reportChat, sendChat, signGuestbook, type Social as S, type SocialError, type SocialPlot, type SocialResult } from "@/game/social/api";
import { findResidents, openTag, putTag, splitTags, type Found } from "@/game/social/mention";
import { stepWords } from "@/game/ui/stepWords";
import { nameColor } from "@/game/plus/colors";
import { socialStrings } from "@/game/social/strings";

const TABS = ["chat", "visit", "mine"] as const;
type Tab = (typeof TABS)[number];

export default function Social() {
  const { language } = useLanguage();
  const t = socialStrings(language);
  const { session, signOut } = useAccount();
  const [data, setData] = useState<S | null>(null);
  const [tab, setTab] = useState<Tab>("chat");
  const [busy, setBusy] = useState<string | null>(null);
  const [district, setDistrict] = useState<number | null>(null);
  const [text, setText] = useState("");
  const [notes, setNotes] = useState<Record<number, string>>({});
  const [found, setFound] = useState<Found[]>([]);
  const box = useRef<HTMLInputElement | null>(null);
  const w = stepWords(language);
  const bottom = useRef<HTMLDivElement | null>(null);

  const show = useCallback((r: SocialResult, quiet = false) => {
    if (!r.ok) {
      const e = (r as { error: SocialError }).error;
      if (quiet) return;
      return e === "session" ? signOut() : toast.error(t.errors[e]);
    }
    const d = r.data;
    setData(d);
    if (d.signed) toast.success(t.toast.signed, { icon: "✍️" });
    if (d.liked) toast.success(t.toast.liked, { icon: "❤️" });
    if (d.reported) toast.success(t.toast.reported);
  }, [signOut, t]);

  useEffect(() => { void fetchSocial(session, district).then((r) => show(r)); }, [session, district, show]);
  useEffect(() => {
    if (tab !== "chat") return;
    const id = window.setInterval(() => { void fetchSocial(session, district).then((r) => show(r, true)); }, 10000);
    return () => window.clearInterval(id);
  }, [tab, session, district, show]);
  const lastId = data?.messages.at(-1)?.id;
  useEffect(() => { bottom.current?.scrollIntoView({ block: "nearest" }); }, [lastId]);

  // calling a resident: the names under the box follow what is written after @
  const tag = openTag(text);
  useEffect(() => {
    if (!session || !tag) return setFound([]);
    let live = true;
    const id = window.setTimeout(() => void findResidents(session, tag).then((r) => live && setFound(r)), 250);
    return () => {
      live = false;
      window.clearTimeout(id);
    };
  }, [session, tag]);
  const call = (next: string) => {
    setText(next);
    setFound([]);
    box.current?.focus();
  };

  const act = async (key: string, run: () => Promise<SocialResult>) => {
    setBusy(key);
    const r = await run();
    setBusy(null);
    show(r);
    if (r.ok && key[0] === "s") void lookForScrap(session, language, "visit");
    return r.ok;
  };

  const me = data?.me ?? null;
  const now = data?.now ?? Date.now() / 1000;

  const plotCard = (p: SocialPlot, canSign: boolean) => (
    <div key={p.id} className="flex flex-col rounded-xl border border-border bg-card/60 p-3">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate font-semibold">🏡 {p.address}</p>
          <p className="truncate text-xs text-muted-foreground">{p.district} · {t.owner(p.owner)} · {t.visits(p.visits)}</p>
        </div>
        <button type="button" disabled={!me || p.mine || busy !== null} onClick={() => void act("l" + p.id, () => likePlot(session!, p.id))}
          className={`flex shrink-0 items-center gap-1 rounded-full px-2 py-1 text-xs font-semibold ${p.liked ? "bg-rose-500/20 text-rose-300" : "bg-muted text-muted-foreground"} disabled:opacity-60`}
          aria-label="like">
          <Heart className={`h-3.5 w-3.5 ${p.liked ? "fill-rose-400 text-rose-400" : ""}`} />{t.likes(p.likes)}
        </button>
      </div>
      {canSign && me && !p.mine && (p.signedToday ? <p className="mt-2 text-xs font-semibold text-emerald-300">✓ {t.signed}</p> : (
        <div className="mt-2 flex gap-2">
          <input value={notes[p.id] ?? ""} maxLength={data!.rules.noteMax} placeholder={t.notePh}
            onChange={(e) => setNotes({ ...notes, [p.id]: e.target.value })}
            className="min-w-0 flex-1 rounded-lg border border-border bg-background px-2 py-1.5 text-sm" />
          <button type="button" disabled={busy !== null} onClick={() => void act("s" + p.id, () => signGuestbook(session!, p.id, notes[p.id] ?? ""))}
            className="flex items-center gap-1 rounded-lg bg-teal-500 px-3 py-1.5 text-sm font-semibold text-white disabled:opacity-40"><PenLine className="h-3.5 w-3.5" />{t.sign}</button>
        </div>
      ))}
    </div>
  );

  return (
    <Shell title={t.title} icon={MessagesSquare} accent="text-teal-300">
      <section className="relative mb-5 overflow-hidden rounded-2xl border border-teal-400/30 bg-gradient-to-br from-teal-900/50 via-cyan-900/30 to-slate-900/80 p-5">
        <div className="pointer-events-none absolute -right-2 -top-4 text-[110px] opacity-10" aria-hidden>💬</div>
        <p className="relative max-w-2xl text-sm leading-relaxed text-teal-50/90">{t.intro}</p>
        {me && <p className="relative mt-3 text-xs text-teal-100">✍️ {t.mineIntro(me.visitors, me.likes)}</p>}
        {!session && <Link to="/login" className="relative mt-4 inline-block rounded-lg bg-teal-400 px-4 py-2 text-sm font-semibold text-teal-950">{t.signIn}</Link>}
      </section>

      <div className="mb-4 flex gap-1 rounded-xl bg-muted/40 p-1">
        {TABS.filter((k) => k !== "mine" || me).map((k) => (
          <button key={k} type="button" onClick={() => setTab(k)}
            className={`flex-1 rounded-lg px-3 py-1.5 text-sm font-semibold ${tab === k ? "bg-teal-500 text-white" : "text-muted-foreground"}`}>{t.tabs[k]}</button>
        ))}
      </div>

      {!data ? (
        <p className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /></p>
      ) : tab === "chat" ? (
        <div className="rounded-2xl border border-border bg-card/60">
          <div className="flex flex-wrap gap-2 border-b border-border p-3">
            <button type="button" onClick={() => setDistrict(null)}
              className={`rounded-full px-3 py-1 text-xs font-semibold ${data.room === "city" ? "bg-teal-500 text-white" : "bg-muted text-muted-foreground"}`}>🌆 {t.city}</button>
            {me?.here && (
              <button type="button" onClick={() => setDistrict(me.here!.id)}
                className={`rounded-full px-3 py-1 text-xs font-semibold ${data.room !== "city" ? "bg-teal-500 text-white" : "bg-muted text-muted-foreground"}`}>📍 {t.district(me.here.name)}</button>
            )}
          </div>
          <div className="h-[420px] space-y-2 overflow-y-auto p-3">
            {data.messages.length === 0 ? <p className="py-10 text-center text-sm text-muted-foreground">{t.noMessages}</p> : data.messages.map((m) => (
              <div key={m.id} className={`group flex ${m.mine ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[80%] rounded-2xl px-3 py-2 text-sm ${m.mine ? "rounded-br-sm bg-teal-600/80 text-white" : "rounded-bl-sm bg-muted"}`}>
                  {!m.mine && <p className="text-[11px] font-semibold text-teal-300" style={{ color: nameColor(m.color) }}>{m.name}</p>}
                  <p className="whitespace-pre-wrap break-words">{splitTags(m.msg).map((x, i) => (x[0] === "@" ? <span key={i} className="font-semibold text-cyan-200">{x}</span> : x))}</p>
                  <div className="mt-0.5 flex items-center justify-end gap-2 text-[10px] opacity-70">
                    <span>{t.ago(now - m.at)}</span>
                    {me && (m.mine ? (
                      <button type="button" aria-label={t.remove} onClick={() => void act("d" + m.id, () => deleteChat(session!, m.id))}><Trash2 className="h-3 w-3" /></button>
                    ) : (
                      <button type="button" aria-label={t.report} disabled={m.reported} onClick={() => void act("r" + m.id, () => reportChat(session!, m.id))}
                        className="disabled:opacity-40"><Flag className="h-3 w-3" /></button>
                    ))}
                  </div>
                </div>
              </div>
            ))}
            <div ref={bottom} />
          </div>
          {me && found.length > 0 && (
            <div className="flex flex-wrap gap-1.5 border-t border-border p-3 pb-0">
              {found.map((f) => (
                <button key={f.handle} type="button" onClick={() => call(putTag(text, f.handle))} className="min-h-9 rounded-full bg-muted px-3 text-sm">
                  <span className="font-semibold">{f.name}</span> <span className="text-muted-foreground">@{f.handle}</span>
                </button>
              ))}
            </div>
          )}
          {me ? (
            <form className="flex gap-2 border-t border-border p-3" onSubmit={(e) => {
              e.preventDefault();
              if (!text.trim()) return;
              void act("send", () => sendChat(session!, text, district)).then((ok) => { if (ok) setText(""); });
            }}>
              <input ref={box} value={text} maxLength={data.rules.msgMax} onChange={(e) => setText(e.target.value)} placeholder={t.placeholder}
                className="min-w-0 flex-1 rounded-lg border border-border bg-background px-3 py-2 text-sm" />
              <button type="submit" disabled={busy !== null || !text.trim()}
                className="flex items-center gap-1 rounded-lg bg-teal-500 px-4 py-2 text-sm font-semibold text-white disabled:opacity-40"><Send className="h-4 w-4" />{t.send}</button>
            </form>
          ) : null}
          <p className="px-3 pb-3 text-[11px] text-muted-foreground">{me ? `${w.tagHint} ` : ""}{t.chatRules(data.rules.msgMax)}</p>
        </div>
      ) : tab === "visit" ? (
        <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
          <div>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm text-muted-foreground">{t.visitIntro(data.rules.signTide, data.rules.signsPerDay)}</p>
              {me && <span className="text-xs text-teal-200">{t.signsToday(me.signsToday, data.rules.signsPerDay)}</span>}
            </div>
            {data.visit.length === 0 ? <p className="text-sm text-muted-foreground">{t.nothingToVisit}</p> : (
              <div className="grid gap-3 sm:grid-cols-2">{data.visit.map((p) => plotCard(p, true))}</div>
            )}
          </div>
          <aside>
            <h3 className="mb-2 font-semibold">❤️ {t.popular}</h3>
            {data.popular.length === 0 ? <p className="text-sm text-muted-foreground">{t.noPopular}</p> : (
              <div className="space-y-2">{data.popular.map((p) => plotCard(p, false))}</div>
            )}
          </aside>
        </div>
      ) : me ? (
        <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
          <div>
            {me.guestbook.length === 0 ? <p className="text-sm text-muted-foreground">{t.noGuests}</p> : (
              <ul className="space-y-2">
                {me.guestbook.map((g) => (
                  <li key={g.id} className="rounded-xl border border-border bg-card/60 p-3 text-sm">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold" style={{ color: nameColor(g.color) }}>✍️ {g.visitor}</span>
                      <span className="text-xs text-muted-foreground">{g.plot}</span>
                      <span className="ml-auto text-xs text-muted-foreground">{t.ago(now - g.at)}</span>
                    </div>
                    {g.note && <p className="mt-1 break-words italic text-teal-100">“{g.note}”</p>}
                  </li>
                ))}
              </ul>
            )}
          </div>
          <aside>
            <h3 className="mb-2 font-semibold">🏡 {t.myPlots}</h3>
            <div className="space-y-2">{me.myPlots.map((p) => plotCard(p, false))}</div>
          </aside>
        </div>
      ) : null}
    </Shell>
  );
}
