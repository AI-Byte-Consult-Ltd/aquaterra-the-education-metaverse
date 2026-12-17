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
  return { NP: m.NativePurchases, INAPP: m.PURCHASE_TYPE.INAPP };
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
