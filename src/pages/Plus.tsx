import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { BadgePlus, Check, CreditCard, ExternalLink, Gift, Loader2, LogIn, Palette, Scale, Warehouse } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/i18n/LanguageContext";
import { useAccount } from "@/game/account/AccountContext";
import { Shell } from "@/game/state/ui";
import { buyByCard } from "@/game/exchange/api";
import { exchangeStrings } from "@/game/exchange/strings";
import { decorStrings } from "@/game/decor/strings";
import { drawThing } from "@/game/home/sprites";
import { fetchPlus, PLUS_PACK, PLUS_SKU, setNameColor, type Plus as PlusState, type PlusResult } from "@/game/plus/api";
import { NAME_COLORS, type NameColor } from "@/game/plus/colors";
import { buyPlus, plusPrice, settlePlus } from "@/game/plus/store";
import { plusStrings } from "@/game/plus/strings";
import { isStoreBuild } from "@/lib/storeBuild";

const MANAGE = `https://play.google.com/store/account/subscriptions?sku=${PLUS_SKU}&package=com.aibyteconsult.aquaterra`;
const btn = "inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-base font-bold disabled:opacity-50";
const box = "rounded-2xl border border-white/10 bg-white/5 p-4";

/** A decoration as it stands on a plot. */
function DecorPicture({ item }: { item: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx) return;
    const winter = item === "icelantern";
    const sky = ctx.createLinearGradient(0, 0, 0, c.height);
    sky.addColorStop(0, winter ? "#14234a" : "#8fc7f0");
    sky.addColorStop(1, winter ? "#27406b" : "#cfe9f7");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.translate(c.width / 2, 212);
    const face = (fill: string, pts: number[][]) => {
      ctx.fillStyle = fill;
      ctx.beginPath();
      pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.fill();
    };
    face(winter ? "#9fb7cc" : "#4c7f3e", [[-120, 0], [0, 60], [0, 74], [-120, 14]]);
    face(winter ? "#7f9ab4" : "#3e6b33", [[120, 0], [0, 60], [0, 74], [120, 14]]);
    face(winter ? "#e8f3fb" : "#6fb35c", [[-120, 0], [0, -60], [120, 0], [0, 60]]);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    drawThing(ctx, item, c.width / 2, 218, 1, 0, { unit: 5, hue: 45 });
  }, [item]);
  return <canvas ref={ref} width={300} height={300} className="block w-full rounded-xl" aria-hidden />;
}

/** Resident+: what it gives, buying it, the colour of the name and the decorations of the months. */
export default function Plus() {
  const { language } = useLanguage();
  const t = plusStrings(language);
  const te = exchangeStrings(language);
  const names = decorStrings(language).items;
  const { session, player, signOut } = useAccount();
  const navigate = useNavigate();
  const [data, setData] = useState<PlusState | null>(null);
  const [failed, setFailed] = useState(false);
  /** The store's price; undefined while asking, null when the store does not sell it here. */
  const [price, setPrice] = useState<string | null | undefined>();
  const [busy, setBusy] = useState(false);

  const show = useCallback((r: PlusResult, thanks = false) => {
    if (r.ok === false) {
      if (r.error === "session") return signOut();
      setFailed(true);
      return void toast.error(t[r.error]);
    }
    setFailed(false);
    setData(r.plus);
    if (thanks && r.plus.active) toast.success(t.thanks);
  }, [signOut, t]);

  useEffect(() => {
    let live = true;
    void (async () => {
      const r = await fetchPlus(session);
      if (!live) return;
      show(r);
      if (!isStoreBuild) return;
      const p = await plusPrice();
      if (live) setPrice(p);
      // paid on this phone, but the answer never reached our server
      const s = session && r.ok && !r.plus.active ? await settlePlus(session) : null;
      if (live && s?.ok) show(s, true);
    })();
    return () => {
      live = false;
    };
  }, [session, show]);

  const pay = async () => {
    if (!session) return;
    setBusy(true);
    if (isStoreBuild) {
      const r = await buyPlus(session);
      setBusy(false);
      if (r) show(r, true);
      return;
    }
    const tab = window.open("", "_blank");
    if (tab) tab.opener = null;
    const r = await buyByCard(session, PLUS_PACK);
    setBusy(false);
    if (r.ok === false || !r.data.order.checkoutUrl) {
      tab?.close();
      return void toast.error(r.ok === false ? (r.error === "plus_closed" ? t.closed : te.errors[r.error]) : te.errors.provider);
    }
    if (tab) tab.location.href = r.data.order.checkoutUrl;
    else window.location.assign(r.data.order.checkoutUrl);
    // the wallet waits for the payment
    navigate(`/wallet?order=${r.data.order.id}`);
  };
  const paint = async (color: NameColor | "none") => {
    if (!session) return;
    setBusy(true);
    show(await setNameColor(session, color));
    setBusy(false);
  };

  const date = (iso: string) => new Date(iso).toLocaleDateString(language, { day: "numeric", month: "long", year: "numeric" });
  const monthName = (m: number) => new Date(Date.UTC(2026, m - 1, 15)).toLocaleDateString(language, { month: "long", timeZone: "UTC" });
  const cost = isStoreBuild ? price : data ? `€${(data.eurCents / 100).toFixed(2)}` : undefined;
  const onSale = !!data?.enabled && cost !== null;
  const gifts = [
    [Warehouse, t.storeT, t.storeD((data?.units ?? 5000).toLocaleString("en"))],
    [Palette, t.colorT, t.colorD],
    [Gift, t.decorT, t.decorD],
    [Scale, t.fairT, t.fairD],
  ] as const;

  return (
    <Shell title={t.title} icon={BadgePlus} accent="text-amber-300">
      <p className="mb-5 max-w-2xl text-base text-amber-50/90">{t.intro}</p>
      {data?.active && data.until && (
        <p className="mb-5 flex items-center gap-2 rounded-2xl border border-emerald-300/40 bg-emerald-400/10 p-4 text-sm font-semibold text-emerald-100">
          <Check className="h-5 w-5 shrink-0" />
          {data.auto ? t.next(date(data.until)) : t.until(date(data.until))}
        </p>
      )}
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="space-y-3">
          {gifts.map(([Icon, title, text]) => (
            <div key={title} className={`${box} flex items-center gap-4`}>
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-amber-300/15 text-amber-200"><Icon className="h-5 w-5" /></span>
              <div className="min-w-0">
                <h2 className="font-semibold">{title}</h2>
                <p className="text-sm text-muted-foreground">{text}</p>
              </div>
            </div>
          ))}
          {!data ? (
            failed ? <p className="text-sm">{t.network}</p> : <Loader2 className="h-6 w-6 animate-spin text-amber-200" />
          ) : !onSale ? (
            !data.active && <p className="text-sm text-muted-foreground">{t.notNow}</p>
          ) : (
            data.open && (
              <div className="pt-2">
                <p className="mb-3"><span className="text-3xl font-extrabold">{cost ?? "…"}</span> <span className="text-sm text-muted-foreground">{isStoreBuild ? t.month : t.days}</span></p>
                {session ? (
                  <button type="button" disabled={busy || !cost} onClick={() => void pay()} className={`${btn} bg-amber-300 text-black hover:bg-amber-200`}>
                    {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : !isStoreBuild && <CreditCard className="h-5 w-5" />}
                    {isStoreBuild ? t.subscribe : t.card}
                  </button>
                ) : (
                  <Link to="/login?next=/plus" className={`${btn} bg-amber-300 text-black hover:bg-amber-200`}><LogIn className="h-5 w-5" />{t.signIn}</Link>
                )}
                <p className="mt-3 text-sm text-muted-foreground">{isStoreBuild ? t.renews : t.once}</p>
              </div>
            )
          )}
          {data?.auto && (
            <a href={MANAGE} target="_blank" rel="noopener noreferrer" className={`${btn} border border-white/20 text-sm`}><ExternalLink className="h-4 w-4" />{t.manage}</a>
          )}
          <p className="text-sm text-muted-foreground">{t.after}</p>
        </div>

        <div className="space-y-4">
          {data?.active && (
            <section className={box}>
              <h2 className="font-semibold">{t.pick}</h2>
              <p className="mt-3 rounded-xl bg-black/30 px-3 py-2 text-sm font-bold" style={{ color: data.color ? NAME_COLORS[data.color] : undefined }}>
                <bdi>{(player?.displayName ?? "").trim() || t.title}</bdi>
              </p>
              <div className="mt-3 flex flex-wrap gap-2.5">
                {(Object.keys(NAME_COLORS) as NameColor[]).map((k) => (
                  <button key={k} type="button" disabled={busy} aria-label={k} aria-pressed={data.color === k} onClick={() => void paint(k)}
                    className={`h-11 w-11 rounded-full border-2 ${data.color === k ? "border-white" : "border-transparent"}`} style={{ background: NAME_COLORS[k] }} />
                ))}
              </div>
              <button type="button" disabled={busy || !data.color} onClick={() => void paint("none")} className="mt-3 min-h-11 text-sm font-semibold underline disabled:no-underline disabled:opacity-60">{t.usual}</button>
            </section>
          )}
          {!!data?.got.length && (
            <section className={box}>
              <h2 className="font-semibold">{t.mine}</h2>
              <ul className="mt-3 grid grid-cols-3 gap-3 text-center text-xs">
                {data.got.map((k) => <li key={k}><DecorPicture item={k} /><p className="mt-1.5 font-semibold">{names[k]}</p></li>)}
              </ul>
              <Link to="/decor" className={`${btn} mt-4 bg-amber-300 text-sm text-black hover:bg-amber-200`}>{t.place}</Link>
            </section>
          )}
          {!!data && data.months.some((m) => !data.got.includes(m.item)) && (
            <section className={box}>
              <h2 className="font-semibold">{t.months}</h2>
              <ul className="mt-3 grid grid-cols-3 gap-3 text-center text-xs">
                {data.months.filter((m) => !data.got.includes(m.item)).map((m) => (
                  <li key={m.item}>
                    <DecorPicture item={m.item} />
                    <p className="mt-1.5 text-muted-foreground first-letter:uppercase">{monthName(m.month)}</p>
                    <p className="font-semibold">{names[m.item]}</p>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </Shell>
  );
}
