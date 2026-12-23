/*
 * Store billing inside the native app (Capacitor). Android: Google Play Billing through
 * @capgo/native-purchases, wrapped as the same small DigitalGoodsService shape the website
 * uses in the Microsoft Store and TWA apps (storeBilling.ts). The server flow does not change:
 * store_claim with store "play" -> n8n [68] asks the Google Play Developer API -> Tide is
 * credited once per purchase token -> only then the app consumes the purchase.
 *
 * iOS (App Store): the client is ready, but the server has no App Store verification yet,
 * and [68] would treat an unknown store as Microsoft Store. So buying stays off on iOS
 * (IOS_PURCHASES_READY) until the server checks Apple's signed transactions.
 */
import { Capacitor } from "@capacitor/core";
import type { DigitalGoodsService } from "@/game/exchange/storeBilling";

const IOS_PURCHASES_READY = false;

const native = Capacitor.isNativePlatform();
const platform = Capacitor.getPlatform();
const usable = native && (platform === "android" || (platform === "ios" && IOS_PURCHASES_READY));

const plugin = async () => {
  const m = await import("@capgo/native-purchases");
  return { NP: m.NativePurchases, INAPP: m.PURCHASE_TYPE.INAPP, SUBS: m.PURCHASE_TYPE.SUBS };
};

/** undefined: not the native app (use the web APIs). null: native, but buying is not available. */
export const nativeBilling = async (): Promise<DigitalGoodsService | null | undefined> => {
  if (!native) return undefined;
  if (!usable) return null;
  try {
    const { NP, INAPP } = await plugin();
    const { isBillingSupported } = await NP.isBillingSupported();
    if (!isBillingSupported) return null;
    return {
      async getDetails(ids) {
        const { products } = await NP.getProducts({ productIdentifiers: ids, productType: INAPP });
        return products.map((p) => ({
          itemId: p.identifier,
          title: p.title,
          description: p.description,
          price: { currency: p.currencyCode, value: String(p.price) },
          priceString: p.priceString,
        }));
      },
      async listPurchases() {
        const { purchases } = await NP.getPurchases({ productType: INAPP });
        return purchases
          .filter((p) => !!p.purchaseToken)
          .map((p) => ({ itemId: p.productIdentifier, purchaseToken: p.purchaseToken as string }));
      },
      async consume(token) {
        await NP.consumePurchase({ purchaseToken: token });
      },
    };
  } catch {
    return null;
  }
};

/**
 * Opens the store's payment sheet. undefined: not the native app. The purchase is neither
 * acknowledged nor consumed here: the server must see it unconsumed to verify it.
 */
export const nativeBuy = async (sku: string): Promise<{ token: string } | "cancelled" | "failed" | undefined> => {
  if (!native) return undefined;
  if (!usable) return "failed";
  try {
    const { NP, INAPP } = await plugin();
    const t = await NP.purchaseProduct({ productIdentifier: sku, productType: INAPP, isConsumable: false, autoAcknowledgePurchases: false });
    const token = t.purchaseToken ?? (platform === "ios" ? t.jwsRepresentation : undefined);
    return token ? { token } : "failed";
  } catch (e) {
    const msg = String((e as { message?: string; code?: string })?.message ?? e).toLowerCase();
    return /cancel/.test(msg) ? "cancelled" : "failed";
  }
};

/** The base plan of a Google Play subscription, without introductory offers. For a subscription `identifier` is the base plan. */
const basePlan = async (sku: string) => {
  const { NP, SUBS } = await plugin();
  const { products } = await NP.getProducts({ productIdentifiers: [sku], productType: SUBS });
  return products.find((p) => p.planIdentifier === sku) ?? products[0];
};

/** The store's price of a monthly subscription; null: it cannot be bought here. */
export const subscriptionPrice = async (sku: string): Promise<string | null> => {
  if (platform !== "android" || !usable) return null;
  try {
    return (await basePlan(sku))?.priceString ?? null;
  } catch {
    return null;
  }
};

/** Opens the payment sheet for a subscription. The server acknowledges it after asking Google. */
export const buySubscription = async (sku: string): Promise<{ token: string } | "cancelled" | "failed"> => {
  if (platform !== "android" || !usable) return "failed";
  try {
    const { NP, SUBS } = await plugin();
    const plan = await basePlan(sku);
    if (!plan) return "failed";
    const t = await NP.purchaseProduct({ productIdentifier: sku, planIdentifier: plan.identifier, productType: SUBS, autoAcknowledgePurchases: false });
    return t.purchaseToken ? { token: t.purchaseToken } : "failed";
  } catch (e) {
    const msg = String((e as { message?: string })?.message ?? e).toLowerCase();
    return /cancel/.test(msg) ? "cancelled" : "failed";
  }
};

/** Tokens of this subscription on the Google account of the phone. */
export const subscriptionTokens = async (sku: string): Promise<string[]> => {
  if (platform !== "android" || !usable) return [];
  try {
    const { NP, SUBS } = await plugin();
    const { purchases } = await NP.getPurchases({ productType: SUBS });
    return purchases.filter((p) => p.productIdentifier === sku && !!p.purchaseToken).map((p) => p.purchaseToken as string);
  } catch {
    return [];
  }
};
