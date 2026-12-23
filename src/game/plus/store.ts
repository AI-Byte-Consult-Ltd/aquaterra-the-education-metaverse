import { buySubscription, subscriptionPrice, subscriptionTokens } from "@/native/billing";
import { claimPlus, PLUS_SKU, type PlusResult } from "./api";

export const plusPrice = () => subscriptionPrice(PLUS_SKU);

/** Google's payment sheet, then our server. null: closed without paying. */
export const buyPlus = async (session: string): Promise<PlusResult | null> => {
  const r = await buySubscription(PLUS_SKU);
  if (r === "cancelled") return null;
  if (r !== "failed") return claimPlus(session, r.token);
  // "already owned": paid before, and the answer was lost
  return (await settlePlus(session)) ?? { ok: false, error: "network" };
};

/** Google refunds a subscription our server has not acknowledged in three days, so a lost answer is sent again. */
export const settlePlus = async (session: string): Promise<PlusResult | null> => {
  let last: PlusResult | null = null;
  for (const token of await subscriptionTokens(PLUS_SKU)) last = await claimPlus(session, token);
  return last;
};
