/**
 * What is on sale for real money, in one list for the shop and for the offer at sign-in, and one way to pay:
 * the store of the app, or a card on the website. Prices, limits and every credit are the server's.
 */
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useAccount } from "@/game/account/AccountContext";
import { useEconomy } from "@/game/economy/EconomyContext";
import { buyByCard, fetchExchange, fetchFounders, holdFounder, type ExchangeError } from "@/game/exchange/api";
import { packStrings } from "@/game/exchange/packs";
import { buyStorePack, isSetSku, loadStorePacks, SET_SKU, settleStorePurchases, WINTER_SKU } from "@/game/exchange/storeBilling";
import { exchangeStrings } from "@/game/exchange/strings";
import { promoBonus, readPromo, type TidePromo } from "@/game/exchange/TidePromo";
import { isHill, type AnyMonument } from "@/game/founders/hills";
import { hillStrings } from "@/game/founders/hillStrings";
import { monumentStrings } from "@/game/founders/monumentStrings";
import { foundersStrings } from "@/game/founders/strings";
import { leftOf, phaseOf } from "@/game/hundred/state";
import { hundredStrings } from "@/game/hundred/strings";
import { forgetFounders } from "@/game/founders/useFounders";
import { useLanguage } from "@/i18n/LanguageContext";
import type { Language } from "@/i18n/translations";
import { isStoreBuild } from "@/lib/storeBuild";
import { WINTER_END } from "@/game/winter/season";

export interface Deal {
  id: string;
  kind: "hundred" | "starter" | "winter" | "tide" | "wonder";
  /** Keys of pictures.ts. */
  pictures: string[];
  tide: number;
  /** Written the way of the shop that takes the money; null: not for sale here now. */
  price: string | null;
  sku: string;
  /** Pack number on the website. */
  pack: number;
  /** Cheaper than the smallest pack, percent. */
  save?: number;
  best?: boolean;
  held?: boolean;
  endsAt?: number;
  /** hundred: lighthouses left, of how many. */
  left?: number;
  seats?: number;
  /** wonder: its name and the page that tells about it. */
  name?: string;
  to?: string;
}
export interface Catalogue { deals: Deal[]; promo: TidePromo | null; failed: boolean }

const eur = (c: number) => `€${(c / 100).toFixed(2)}`;

export async function loadCatalogue(session: string | null, language: Language): Promise<Catalogue> {
  const [store, web, park] = await Promise.all([
    isStoreBuild && session ? loadStorePacks(session) : null,
    !isStoreBuild && session ? fetchExchange(session) : null,
    fetchFounders(session),
  ]);
  const deals: Deal[] = [];
  let promo: TidePromo | null = null;
  const storePrice = new Map<string, string>();
  const add = (d: Pick<Deal, "id" | "kind" | "tide" | "price" | "sku" | "pack"> & Partial<Deal>, pictures: string[]) => deals.push({ ...d, pictures });

  if (store && typeof store !== "string") {
    promo = store.promo;
    const on = store.enabled;
    for (const p of store.packs) if (p.price && on) storePrice.set(p.sku, p.price);
    const price = (sku: string) => storePrice.get(sku) ?? null;
    for (const p of store.packs) {
      if (p.starter) add({ id: p.sku, kind: "starter", tide: p.tide, price: price(p.sku), sku: p.sku, pack: 0 }, ["home:", "coins:1"]);
      else if (p.sku === WINTER_SKU) add({ id: p.sku, kind: "winter", tide: p.tide, price: price(p.sku), sku: p.sku, pack: 0, endsAt: WINTER_END }, ["thing:frostfir", "thing:garlandarch"]);
    }
    const tide = store.packs.filter((p) => !p.starter && p.sku !== WINTER_SKU && !isSetSku(p.sku));
    tide.forEach((p, i) => add({ id: p.sku, kind: "tide", tide: p.tide, price: price(p.sku), sku: p.sku, pack: 0, best: tide.length > 1 && i === tide.length - 1 }, [`coins:${Math.min(3, i + 1)}`]));
  }
  if (web?.ok) {
    const x = web.data;
    promo = readPromo(x.promo);
    const price = (c: number) => (x.card ? eur(c) : null);
    if (x.starter?.open) add({ id: "starter", kind: "starter", tide: x.starter.tide, price: price(x.starter.eurCents), sku: "", pack: x.starter.pack }, ["home:", "coins:1"]);
    if (x.winter?.open) add({ id: "winter", kind: "winter", tide: x.winter.tide, price: price(x.winter.eurCents), sku: "", pack: x.winter.pack, endsAt: new Date(x.winter.endsAt).getTime() }, ["thing:frostfir", "thing:garlandarch"]);
    const base = x.packs[0];
    x.packs.forEach((p, i) => {
      const save = Math.round((1 - p.eurCents / p.tide / (base.eurCents / base.tide)) * 100);
      add({ id: `tide${p.pack}`, kind: "tide", tide: p.tide, price: price(p.eurCents), sku: "", pack: p.pack, save: save > 0 ? save : undefined, best: i > 0 && i === x.packs.length - 1 }, [`coins:${Math.min(3, i + 1)}`]);
    });
  }
  // the 100 Founders of 2027: the big pack comes with a lighthouse, so it moves from the shelf of Tide to the first place
  const h = park.ok ? park.data.hundred : null;
  if (h && h.open && phaseOf(h) === "on") {
    const i = deals.findIndex((d) => d.kind === "tide" && (d.sku === h.sku || d.pack === h.pack));
    if (i >= 0) {
      const [d] = deals.splice(i, 1);
      deals.unshift({ ...d, id: "hundred", kind: "hundred", save: undefined, best: undefined, pictures: ["thing:goldlight", "coins:3"], left: leftOf(h), seats: h.seats, endsAt: h.endsAt * 1000 });
    }
  }
  if (park.ok && park.data.founders?.enabled) {
    const f = park.data.founders;
    const priceOf = (sku: string, c: number) => (isStoreBuild ? storePrice.get(sku) ?? null : eur(c));
    const words = (m: AnyMonument) => (isHill(m) ? hillStrings(language).items[m] : monumentStrings(language).items[m])?.[0];
    for (const m of [...(park.data.monuments ?? []), ...(park.data.hills ?? [])]) {
      const name = words(m.id);
      const price = priceOf(m.sku, m.eurCents);
      if (!name || m.sold || (isStoreBuild && session && !price)) continue;
      add({ id: m.id, kind: "wonder", tide: m.tide, price, sku: m.sku, pack: m.pack, held: m.held, name, to: `/founders#${m.id}` }, [`mon:${m.id}`]);
    }
    const names = foundersStrings(language).sets.names;
    for (const s of f.sets ?? []) {
      const price = priceOf(SET_SKU[s.tier], s.eurCents);
      if (!s.single || s.sold || (isStoreBuild && session && !price) || f.tier >= s.tier) continue;
      add({ id: `set${s.tier}`, kind: "wonder", tide: s.tide, price, sku: SET_SKU[s.tier], pack: s.pack, held: s.held, name: names[s.tier - 1], to: `/founders#set${s.tier}` }, [`set:${s.tier}`]);
    }
  }
  return { deals, promo, failed: !park.ok && (!session || deals.length === 0) };
}

export function useShop() {
  const { session } = useAccount();
  const { language } = useLanguage();
  const [data, setData] = useState<Catalogue | null>(null);
  const reload = useCallback(async () => setData(await loadCatalogue(session, language)), [session, language]);
  useEffect(() => {
    let live = true;
    void loadCatalogue(session, language).then((c) => live && setData(c));
    return () => {
      live = false;
    };
  }, [session, language]);
  return { data, reload };
}

/** Pays for a pack of Tide, the Starter Pack or the Winter Pack. Resolves true when the pack is already in the wallet. */
export function useBuy(promo: TidePromo | null) {
  const { session, signOut } = useAccount();
  const { refresh } = useEconomy();
  const { language } = useLanguage();
  const navigate = useNavigate();
  const [busy, setBusy] = useState<string | null>(null);
  const t = exchangeStrings(language);
  const tp = packStrings(language);
  const th = hundredStrings(language);

  // a purchase paid earlier whose answer was lost arrives now
  useEffect(() => {
    if (!isStoreBuild || !session) return;
    void settleStorePurchases(session).then((n) => {
      if (!n) return;
      toast.success(t.store.arrived);
      void refresh();
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session]);

  const buy = async (d: Deal): Promise<boolean> => {
    if (busy) return false;
    if (!session) {
      navigate("/login?next=/shop");
      return false;
    }
    if (isStoreBuild) {
      setBusy(d.id);
      if (d.kind === "hundred") {
        // a number is kept for this resident before the store takes the money
        const held = await holdFounder(session, d.sku);
        if (!held.ok) {
          setBusy(null);
          toast.error(held.error === "founder_closed" ? th.busy : t.errors[held.error!]);
          return false;
        }
      }
      const r = await buyStorePack(session, d.sku);
      setBusy(null);
      if (typeof r === "string") {
        if (r !== "cancelled") toast.error((d.kind === "winter" && tp.winterUsed.store(r)) || t.store.errors[r]);
        return false;
      }
      const tide = r.tide ?? d.tide;
      toast.success(t.store.added((tide + promoBonus(promo, tide)).toLocaleString("en")));
      if (d.kind === "starter") toast(tp.homeReady, { action: { label: tp.buildHome, onClick: () => navigate("/world") }, duration: 6000 });
      if (d.kind === "hundred") {
        forgetFounders();
        toast(th.thanks, { action: { label: th.place, onClick: () => navigate("/decor") }, duration: 8000 });
      }
      if (d.kind === "winter") toast(tp.winterReady, { action: { label: tp.toDecor, onClick: () => navigate("/decor") }, duration: 6000 });
      void refresh();
      return true;
    }
    // the tab opens while the tap still counts as the resident's own (pop-up blockers)
    const tab = window.open("", "_blank");
    if (tab) tab.opener = null;
    setBusy(d.id);
    if (d.kind === "hundred") {
      const now = await fetchFounders(session);
      if (!now.ok || !now.data.hundred?.open) {
        tab?.close();
        setBusy(null);
        toast.error(now.ok ? th.busy : t.errors[now.error!]);
        return false;
      }
      forgetFounders();
    }
    const r = await buyByCard(session, d.pack);
    setBusy(null);
    const url = r.ok ? r.data.order.checkoutUrl : null;
    if (!r.ok || !url) {
      tab?.close();
      const e: ExchangeError = r.ok ? "provider" : r.error!;
      if (e === "session") signOut();
      else toast.error(e === "starter_used" && d.kind === "winter" ? tp.winterUsed.web : t.errors[e]);
      return false;
    }
    toast.message(t.redirecting);
    if (tab) tab.location.href = url;
    else window.location.assign(url);
    // the wallet waits for the payment and shows it arriving
    navigate(`/wallet?order=${r.data.order.id}`);
    return false;
  };
  return { buy, busy };
}
