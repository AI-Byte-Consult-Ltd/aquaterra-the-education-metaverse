import { useEffect, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { ChevronDown, Loader2 } from "lucide-react";
import { BackLink } from "@/components/BackLink";
import { useAccount } from "@/game/account/AccountContext";
import { decorStrings } from "@/game/decor/strings";
import { fetchDecor } from "@/game/decor/api";
import { useEconomy } from "@/game/economy/EconomyContext";
import { packStrings } from "@/game/exchange/packs";
import { lastDay } from "@/game/exchange/StoreTide";
import TidePromoBanner, { promoBonus } from "@/game/exchange/TidePromo";
import { exchangeStrings } from "@/game/exchange/strings";
import { fetchGarage } from "@/game/garage/api";
import { garageStrings } from "@/game/garage/strings";
import { fetchSea } from "@/game/sea/api";
import { seaStrings } from "@/game/sea/strings";
import Awning from "@/game/shop/Awning";
import ShopCard from "@/game/shop/ShopCard";
import Sticker from "@/game/shop/Sticker";
import { shopStrings } from "@/game/shop/strings";
import { useBuy, useShop, type Deal } from "@/game/shop/useShop";
import { stateStrings } from "@/game/state/strings";
import { uiStrings } from "@/game/ui/strings";
import { dayOf } from "@/game/hundred/HundredPanel";
import { hundredStrings } from "@/game/hundred/strings";
import { useLanguage } from "@/i18n/LanguageContext";
import { isStoreBuild } from "@/lib/storeBuild";

interface Ware { key: string; name: string; price: number; to: string }
/** Wonders on the shelf before it is opened: the rest of the shop stays near. */
const FEW = 6;
const n = (v: number) => v.toLocaleString("en");

const Shelf = ({ title, note, wide, children }: { title: string; note?: string; wide?: boolean; children: ReactNode }) => (
  <section className="mb-8">
    <h2 className="font-display text-xl font-extrabold text-white">{title}</h2>
    {note && <p className="mt-0.5 text-sm text-sky-100/80">{note}</p>}
    <div className={`mt-4 grid gap-x-3 gap-y-5 ${wide ? "grid-cols-2 md:max-w-xl" : "grid-cols-3 md:grid-cols-5"}`}>{children}</div>
  </section>
);

/** Everything that can be bought, on one page: packs and wonders for money, things of the city for Tide. */
export default function Shop() {
  const { language } = useLanguage();
  const t = shopStrings(language);
  const te = exchangeStrings(language);
  const tp = packStrings(language);
  const th = hundredStrings(language);
  const { session } = useAccount();
  const { wallet } = useEconomy();
  const { data, reload } = useShop();
  const { buy, busy } = useBuy(data?.promo ?? null);
  const [land, setLand] = useState<Ware[]>([]);
  const [rides, setRides] = useState<Ware[]>([]);

  useEffect(() => {
    let live = true;
    void fetchDecor(session).then((r) => {
      if (live && r.ok) setLand(r.data.items.map((i) => ({ key: i.key, name: decorStrings(language).items[i.key] ?? i.key, price: i.price, to: "/decor" })));
    });
    void Promise.all([fetchGarage(session), fetchSea(session)]).then(([g, s]) => {
      if (!live) return;
      setRides([
        ...(g.ok ? g.data.vehicles.map((v) => ({ key: v.key, name: garageStrings(language).vehicle[v.key] ?? v.key, price: v.price, to: "/garage" })) : []),
        ...(s.ok ? s.data.boats.map((b) => ({ key: b.key, name: seaStrings(language).boats[b.key] ?? b.key, price: b.price, to: "/sea" })) : []),
      ].sort((a, b) => a.price - b.price));
    });
    return () => {
      live = false;
    };
  }, [session, language]);

  const [allWonders, setAllWonders] = useState(false);
  const of = (...kinds: Deal["kind"][]) => (data?.deals ?? []).filter((d) => kinds.includes(d.kind));
  const pay = (d: Deal) => void buy(d).then((done) => done && reload());
  const bonus = (d: Deal) => promoBonus(data?.promo ?? null, d.tide);
  const wares = (list: Ware[]) => list.map((w) => <ShopCard key={w.key} pictures={[`thing:${w.key}`]} name={w.name} price={<>{n(w.price)} <span className="ms-1 text-[10px]">TIDE</span></>} to={w.to} />);

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0f4c81] via-[#0c2f5c] to-[#081a38] text-white">
      <header className="sticky top-0 z-20">
        <Awning className="absolute inset-x-0 top-0 h-[calc(5.25rem+env(safe-area-inset-top))] drop-shadow-lg" />
        <div className="relative mx-auto flex h-[calc(5.25rem+env(safe-area-inset-top))] max-w-4xl items-center justify-between gap-2 px-3 pb-3 pt-[env(safe-area-inset-top)]">
          <BackLink to="/world" label={stateStrings(language).backToWorld} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-[2.5px] border-[#17203a] bg-white text-[#17203a] shadow-[0_3px_0_rgba(5,12,32,0.5)]" />
          <h1 className="min-w-0 truncate rounded-xl border-[2.5px] border-[#17203a] bg-[#17203a] px-4 py-1.5 font-display text-lg font-extrabold text-white">{t.title}</h1>
          {session ? (
            <Link to="/wallet" className="flex h-11 shrink-0 items-center rounded-full border-[2.5px] border-[#17203a] bg-white pe-3 font-display text-sm font-extrabold tabular-nums text-[#17203a] shadow-[0_3px_0_rgba(5,12,32,0.5)]">
              <Sticker of="coin:" className="h-9 w-10" />
              {wallet ? n(wallet.balance) : "…"}
            </Link>
          ) : (
            <Link to="/login?next=/shop" className="flex h-11 shrink-0 items-center rounded-full border-[2.5px] border-[#17203a] bg-white px-3 text-sm font-bold text-[#17203a]">{uiStrings(language).signIn}</Link>
          )}
        </div>
      </header>
      <main className="mx-auto max-w-4xl px-3 pb-20 pt-5">
        <TidePromoBanner promo={data?.promo ?? null} />
        {!data && <Loader2 className="mx-auto my-10 h-8 w-8 animate-spin text-white" />}
        {data?.failed && <button type="button" onClick={() => void reload()} className="mb-6 w-full rounded-xl bg-white/10 p-4 text-sm">{t.failed}</button>}
        {of("hundred", "starter", "winter").length > 0 && (
          <Shelf title={t.packs} wide>
            {of("hundred").map((d) => (
              <ShopCard key={d.id} big pictures={d.pictures} name={th.title} busy={busy === d.id} disabled={!!busy} price={d.price} onClick={() => pay(d)} badge={th.left(d.left ?? 0, d.seats ?? 100)}
                sub={<>{n(d.tide)} TIDE{bonus(d) > 0 && ` ${te.store.bonus(n(bonus(d)))}`}<br />+ {decorStrings(language).items.goldlight}</>} until={d.endsAt ? th.until(dayOf(language, d.endsAt / 1000, true)) : undefined} />
            ))}
            {of("starter", "winter").map((d) => (
              <ShopCard key={d.id} big pictures={d.pictures} name={d.kind === "starter" ? te.starterTitle : tp.winterTitle} busy={busy === d.id} disabled={!!busy} price={d.price} onClick={() => pay(d)}
                sub={<>{n(d.tide)} TIDE{bonus(d) > 0 && ` ${te.store.bonus(n(bonus(d)))}`}<br />{d.kind === "starter" ? tp.home : tp.winterItems}</>}
                until={d.kind === "winter" ? tp.winterUntil(lastDay(language, d.endsAt)) : undefined} badge={d.kind === "starter" ? tp.once : undefined} />
            ))}
          </Shelf>
        )}
        {of("tide").length > 0 && (
          <Shelf title={t.tide}>
            {of("tide").map((d) => (
              <ShopCard key={d.id} pictures={d.pictures} name={<>{n(d.tide)}<br />TIDE</>} busy={busy === d.id} disabled={!!busy} price={d.price} onClick={() => pay(d)}
                sub={bonus(d) > 0 ? te.store.bonus(n(bonus(d))) : d.save ? te.save(d.save) : undefined} badge={d.best ? te.bestValue : undefined} />
            ))}
          </Shelf>
        )}
        {!isStoreBuild && session && of("tide").length > 0 && <Link to="/wallet" className="-mt-4 mb-8 inline-flex min-h-11 items-center text-sm font-semibold text-sky-200 underline underline-offset-4">{t.otherPay}</Link>}
        {of("wonder").length > 0 && (
          <Shelf title={t.wonders} note={t.wondersNote}>
            {of("wonder").slice(0, allWonders ? undefined : FEW).map((d) => (
              <ShopCard key={d.id} pictures={d.pictures} name={d.name} price={d.held ? t.held : d.price ?? uiStrings(language).signIn} disabled={d.held} to={d.held ? undefined : d.to} />
            ))}
          </Shelf>
        )}
        {!allWonders && of("wonder").length > FEW && (
          <button type="button" onClick={() => setAllWonders(true)} className="-mt-3 mb-8 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border-2 border-white/40 bg-white/10 font-bold md:max-w-xs">
            {t.wonders} · {of("wonder").length}<ChevronDown className="h-5 w-5" />
          </button>
        )}
        {land.length > 0 && <Shelf title={t.land}>{wares(land)}</Shelf>}
        {rides.length > 0 && <Shelf title={t.rides}>{wares(rides)}</Shelf>}
      </main>
    </div>
  );
}
