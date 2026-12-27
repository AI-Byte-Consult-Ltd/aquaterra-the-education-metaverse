/*
 * Support for one line of /costs by card through Revolut, once or every month.
 * Backend: n8n "[84 PUBLIC] AquaTerra Support" (server/support).
 */
export const SUPPORT_ENDPOINT = (import.meta.env.VITE_SUPPORT_ENDPOINT as string | undefined) || "https://n8n.aibyteconsult.com/webhook/aquaterra-support";

/** Whole euros, the same limits as aquaterra_support_open(). */
export const MIN_EUR = 1;
export const MAX_EUR = 500;
export const AMOUNTS = [3, 5, 10, 25];

/** The whole euros typed by a person, or null. */
export const parseEur = (s: string): number | null => {
  const v = s.trim();
  if (!/^\d{1,3}$/.test(v)) return null;
  const n = Number(v);
  return n >= MIN_EUR && n <= MAX_EUR ? n : null;
};

export interface MonthlySupport { ref: string; line: string; cents: number; overdue: boolean }
export type SupportState = "pending" | "paid" | "active" | "overdue" | "cancelled" | "finished" | "expired";

type Answer = { ok?: boolean; checkoutUrl?: string; state?: SupportState; mine?: MonthlySupport[] } | null;

async function call(body: Record<string, unknown>): Promise<Answer> {
  try {
    const res = await fetch(SUPPORT_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=UTF-8" },
      body: JSON.stringify(body),
    });
    const data: Answer = await res.json();
    return data?.ok ? data : null;
  } catch {
    return null;
  }
}

/** The address of the payment page, or null. */
export const startSupport = async (line: string, eur: number, monthly: boolean, session: string | null): Promise<string | null> => {
  const url = (await call({ action: "start", line, cents: eur * 100, monthly, ...(session ? { session } : {}) }))?.checkoutUrl;
  return url?.startsWith("https://") ? url : null;
};
export const supportState = async (ref: string): Promise<SupportState | null> => (await call({ action: "status", ref }))?.state ?? null;
export const monthlySupport = async (session: string): Promise<MonthlySupport[]> => (await call({ action: "mine", session }))?.mine ?? [];
export const stopSupport = async (session: string, ref: string): Promise<boolean> => (await call({ action: "cancel", session, ref })) !== null;
