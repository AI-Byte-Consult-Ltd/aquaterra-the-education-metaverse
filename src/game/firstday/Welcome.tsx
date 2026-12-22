import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Dices, Loader2, MapPin, Play } from "lucide-react";
import { Choice } from "@/components/Choice";
import { useLanguage } from "@/i18n/LanguageContext";
import { useAccount } from "@/game/account/AccountContext";
import { saveDisplayName, validDisplayName, type AccountError } from "@/game/account/api";
import { accountStrings } from "@/game/account/strings";
import { fetchCivic, fetchDistricts, setResidence, skipResidence } from "@/game/state/api";
import { useLoad } from "@/game/state/ui";
import { suggestName } from "./names";
import { firstDayStrings } from "./strings";

/**
 * Sign-up on one screen: a name and a home district are filled in, one tap starts the game. The server picks a
 * random home (skip = not chosen yet, so the first real choice stays free); the @handle comes from the name and the
 * avatar is the drop, both changed later in the profile.
 */
export default function Welcome({ session, onDone }: { session: string; onDone: () => void }) {
  const { language } = useLanguage();
  const t = firstDayStrings(language);
  const ta = accountStrings(language);
  const { updatePlayer, signOut } = useAccount();
  const districts = useLoad(fetchDistricts, []);
  const [name, setName] = useState(() => suggestName());
  const [home, setHome] = useState<number | null>(null);
  const [pick, setPick] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<AccountError | null>(null);

  useEffect(() => {
    let live = true;
    void (async () => {
      const now = await fetchCivic(session);
      const r = now.ok && now.data.home ? now : await skipResidence(session);
      if (live && r.ok && r.data.home) setHome(r.data.home.district);
    })();
    return () => {
      live = false;
    };
  }, [session]);

  const list = useMemo(
    () => (districts.data?.districts ?? []).filter((d) => !d.governedBy || d.governedBy === d.name).sort((a, b) => a.land.localeCompare(b.land) || a.name.localeCompare(b.name)),
    [districts.data],
  );
  const chosen = pick ?? home;

  const start = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    if (!validDisplayName(name)) return setError("name");
    setBusy(true);
    setError(null);
    const r = await saveDisplayName(session, name);
    if (!r.ok) {
      setBusy(false);
      return r.error === "session" ? signOut() : setError(r.error);
    }
    // a home that could not be saved is no reason to keep anyone out: the server's pick stays
    if (pick !== null && pick !== home) await setResidence(session, pick);
    updatePlayer(r.data.player);
    onDone();
  };

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground p-safe">
      <main className="flex flex-1 items-center justify-center px-4 py-8">
        <form onSubmit={start} noValidate className="w-full max-w-md space-y-5 rounded-2xl border border-border bg-card/80 p-6 shadow-2xl backdrop-blur">
          <div className="space-y-2 text-center">
            <img src="/logo-256.png" alt="" className="mx-auto h-16 w-16 rounded-full shadow-[0_0_36px_rgba(45,226,230,0.45)]" />
            <h1 className="font-display text-2xl font-bold">{t.hello}</h1>
            <p className="text-sm text-muted-foreground">{t.intro}</p>
          </div>
          <label className="block space-y-1.5">
            <span className="text-sm font-medium">{t.name}</span>
            <span className="flex gap-2">
              <input
                value={name}
                maxLength={24}
                dir="ltr"
                onChange={(e) => { setName(e.target.value); setError(null); }}
                className="h-12 min-w-0 flex-1 rounded-md border border-input bg-background/60 px-3 text-base outline-none focus:border-primary"
              />
              <button type="button" onClick={() => { setName(suggestName()); setError(null); }} aria-label={t.another} title={t.another}
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md border border-border text-cyan-300 hover:border-primary">
                <Dices className="h-5 w-5" />
              </button>
            </span>
            {error && <span role="alert" className="block text-sm text-destructive">{ta.errors[error]} {error === "name" && ta.displayNameHint}</span>}
          </label>
          <div className="space-y-1.5">
            <span className="flex items-center gap-1.5 text-sm font-medium"><MapPin className="h-4 w-4 text-cyan-300" />{t.home}</span>
            {chosen !== null && list.length ? (
              <Choice value={chosen} onChange={(e) => setPick(Number(e.target.value))} aria-label={t.home}
                className="h-12 w-full rounded-md border border-input bg-background/60 px-3 text-base">
                {list.map((d) => <option key={d.id} value={d.id} data-note={d.land}>{d.name}</option>)}
              </Choice>
            ) : (
              <div className="flex h-12 items-center rounded-md border border-input bg-background/60 px-3 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
              </div>
            )}
          </div>
          <button type="submit" disabled={busy}
            className="flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#2de2e6] to-[#7cf7c9] font-display text-lg font-bold text-[#04121a] disabled:opacity-60">
            {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <Play className="h-5 w-5 fill-current" />}
            {t.start}
          </button>
          <p className="text-center text-xs text-muted-foreground">{t.later}</p>
        </form>
      </main>
    </div>
  );
}
