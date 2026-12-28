import { readPromo, type TidePromo } from "./TidePromo";
/*
 * Buying Tide inside the Microsoft Store app (PWA installed from the Store).
 * Microsoft takes the payment (Digital Goods API + Payment Request API in Edge,
 * https://learn.microsoft.com/microsoft-edge/progressive-web-apps-chromium/how-to/digital-goods-api).
 * Our server credits the pack once per purchase token (server/msstore/msstore.sql),
 * then the app consumes the purchase so the pack can be bought again.
 * Tide bought here can be spent in the world but not sent, sold or withdrawn
 * (Microsoft Store policy 10.8.1 / 10.8.2).
 */
import { EXCHANGE_ENDPOINT } from "./api";
import { storeKind } from "@/lib/storeBuild";
import { nativeBilling, nativeBuy } from "@/native/billing";

/*
 * Google Play (Android app, Trusted Web Activity) uses the same two APIs with its own
 * provider, https://developer.chrome.com/docs/android/trusted-web-activity/receive-payments-play-billing.
 * The server checks each Play purchase with the Google Play Developer API before it credits Tide.
 */
export const STORE_BILLING = storeKind === "play" ? "https://play.google.com/billing" : "https://store.microsoft.com/billing";

interface ItemDetails { itemId: string; title: string; description?: string; price: { currency: string; value: string }; priceString?: string }
interface PurchaseDetails { itemId: string; purchaseToken: string }
interface DigitalGoodsService {
  getDetails(ids: string[]): Promise<ItemDetails[]>;
  listPurchases(): Promise<PurchaseDetails[]>;
  consume(token: string): Promise<void>;
}
export type { DigitalGoodsService };
declare global {
  interface Window { getDigitalGoodsService?: (provider: string) => Promise<DigitalGoodsService> }
}

/** starter: the Starter Pack (one per resident), listed only while this resident may still buy it. */
export interface StorePack { sku: string; tide: number; label: string; price: string | null; starter?: boolean }
/** The Winter Pack (server/packs/packs.sql): one per resident, during the holidays. */
export const WINTER_SKU = "winter_pack";
/** The founder sets by tier (server/founders/sets.sql), sold on /founders. */
export const SET_SKU: Record<1 | 2 | 3 | 4, string> = { 1: "founder_friend", 2: "founding_citizen", 3: "light_keeper", 4: "friends_arch" };
/** Sets, the arch and the monuments of Expo Park and Expo Hills (mon_*): all of them are sold on /founders. */
export const isSetSku = (sku: string) => sku.startsWith("mon_") || Object.values(SET_SKU).includes(sku);
/** Sent with every store_packs call: packs this version can show (the server lists the Winter Pack from 173, the founder sets from 178, the monuments from 192, Expo Hills from 194). */
const APP_V = 194;
export type StoreError = "unavailable" | "store_off" | "cancelled" | "daily_limit" | "session" | "network" | "token" | "pack" | "pending" | "starter_used";

let service: Promise<DigitalGoodsService | null> | null = null;
export const storeService = () => {
  if (!service) {
    service = (async () => {
      // Native app (Capacitor): Google Play Billing through the native plugin, same server checks.
      const native = await nativeBilling();
      if (native !== undefined) return native;
      if (typeof window === "undefined" || !window.getDigitalGoodsService) return null;
      try {
        return await window.getDigitalGoodsService(STORE_BILLING);
      } catch {
        return null;
      }
    })();
  }
  return service;
};

const call = async (body: Record<string, unknown>) => {
  try {
    const res = await fetch(EXCHANGE_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=UTF-8" },
      body: JSON.stringify(body),
    });
    return (await res.json().catch(() => null)) as Record<string, unknown> | null;
  } catch {
    return null;
  }
};

export const loadStorePacks = async (session: string): Promise<{ enabled: boolean; packs: StorePack[]; locked: number | null; note: string | null; promo: TidePromo | null } | StoreError> => {
  const [svc, r] = await Promise.all([storeService(), call({ action: "store_packs", session, v: APP_V, store: storeKind ?? "msstore" })]);
  if (!r || !r.ok) return "network";
  const packs = (r.packs as { sku: string; tide: number; label: string; starter?: boolean }[]) ?? [];
  let prices = new Map<string, string>();
  // Shown under the packs when the store gives no prices, so a tester can tell us why.
  let note: string | null = null;
  if (svc) {
    try {
      const details = await svc.getDetails(packs.map((p) => p.sku));
      for (const d of details) {
        if (d.priceString) {
          prices.set(d.itemId, d.priceString);
          continue;
        }
        try {
          prices.set(d.itemId, new Intl.NumberFormat(undefined, { style: "currency", currency: d.price.currency }).format(Number(d.price.value)));
        } catch {
          prices.set(d.itemId, `${d.price.value} ${d.price.currency}`);
        }
      }
      if (packs.length && !details.length) note = "store returned no products";
    } catch (e) {
      note = `store: ${e instanceof Error ? `${e.name}: ${e.message}` : String(e)}`.slice(0, 200);
    }
  }
  return {
    enabled: !!r.enabled && !!svc,
    // Only packs Microsoft knows (has a price for) can be bought.
    packs: packs.map((p) => ({ ...p, price: prices.get(p.sku) ?? null })),
    locked: typeof r.locked === "number" ? r.locked : null,
    note,
    promo: readPromo(r.promo),
  };
};

const claim = async (session: string, sku: string, token: string): Promise<{ tide?: number; already?: boolean } | StoreError> => {
  const r = await call({ action: "store_claim", session, sku, token, store: storeKind ?? "msstore" });
  if (!r) return "network";
  if (r.ok) return { tide: r.tide as number | undefined, already: !!r.already };
  const e = String(r.error);
  // pending (Google: payment not finished) and verify_unavailable keep the purchase unconsumed, so it is credited later.
  return (["store_off", "daily_limit", "session", "token", "pack", "pending", "starter_used"].includes(e) ? e : "network") as StoreError;
};

/** Pay with Microsoft, credit on our server, then consume. */
export const buyStorePack = async (session: string, sku: string): Promise<{ tide?: number } | StoreError> => {
  const svc = await storeService();
  if (!svc) return "unavailable";
  let token = "";
  const native = await nativeBuy(sku);
  if (native === "cancelled") return "cancelled";
  if (native === "failed") return "network";
  if (native) token = native.token;
  else if (typeof PaymentRequest === "undefined") return "unavailable";
  else try {
    // As in Microsoft's sample: no details argument, Microsoft shows the price itself.
    const PR = PaymentRequest as unknown as new (m: PaymentMethodData[]) => PaymentRequest;
    const request = new PR([{ supportedMethods: STORE_BILLING, data: { sku } }]);
    const response = await request.show();
    const details = response.details as { purchaseToken?: string; token?: string };
    token = details.purchaseToken ?? details.token ?? "";
    await response.complete("success").catch(() => undefined);
  } catch {
    return "cancelled";
  }
  if (!token) return "network";
  const r = await claim(session, sku, token);
  if (typeof r === "string") return r;
  await svc.consume(token).catch(() => undefined);
  return r;
};

/** Purchases paid but not yet credited (app closed mid-way): credit and consume them. */
export const settleStorePurchases = async (session: string): Promise<number> => {
  const svc = await storeService();
  if (!svc) return 0;
  let n = 0;
  try {
    for (const p of await svc.listPurchases()) {
      const r = await claim(session, p.itemId, p.purchaseToken);
      if (typeof r !== "string") {
        await svc.consume(p.purchaseToken).catch(() => undefined);
        n += 1;
      }
    }
  } catch {
    /* try again next time */
  }
  return n;
};
