import { useEffect, useState, type FormEvent } from "react";
import { Copy, Loader2, Share2, UserPlus, Users } from "lucide-react";
import { toast } from "sonner";
import { useAccount } from "@/game/account/AccountContext";
import { storeKind } from "@/lib/storeBuild";
import { nativeShare } from "@/native/native";
import { claimRef, fetchRefInfo, inviteLink, type RefInfo } from "./api";

const PLAY_URL = "https://play.google.com/store/apps/details?id=com.aibyteconsult.aquaterra";

const n = (v: number) => v.toLocaleString("en");

const CLAIM_ERR: Record<string, string> = {
  not_found: "No resident with this name.",
  self: "That is your own name.",
  already: "You already named the friend who invited you.",
  too_late: "A friend can be named only in your first days in the world.",
  full: "This friend has invited the most neighbours already.",
  disabled: "Invites are paused right now.",
};

/**
 * "Bring a neighbour": the resident's invite and what it has earned.
 * In the Android app the invite points to Google Play (a link to the website would not reach the app),
 * so the friend types the inviter's @name here after signing up; the server gives the same rewards.
 */
const InviteCard = () => {
  const { session } = useAccount();
  const [info, setInfo] = useState<RefInfo | null>(null);
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const load = () => {
    if (session) void fetchRefInfo(session).then((r) => r.ok && setInfo(r.data));
  };
  useEffect(load, [session]);
  if (!session || !info?.enabled || !info.handle) return null;

  const viaPlay = storeKind === "play";
  const link = viaPlay ? PLAY_URL : inviteLink(info.handle);
  const text = viaPlay
    ? `Join me in AquaTerra World, a living simulation world. Get the app, sign up and name me, @${info.handle}, in Wallet → Bring a neighbour: you get ${n(info.inviteeTide)} extra Tide.`
    : `Join me in AquaTerra World, a living simulation world. Sign up with my link and get ${n(info.inviteeTide)} extra Tide:`;
  const copy = () => void navigator.clipboard?.writeText(viaPlay ? `${text} ${link}` : link).then(() => toast.success("Copied"), () => undefined);
  const share = async () => {
    if (await nativeShare({ title: "AquaTerra World", text, url: link })) return;
    if (navigator.share) {
      try {
        await navigator.share({ title: "AquaTerra World", text, url: link });
        return;
      } catch {
        /* closed: fall back to copy */
      }
    }
    copy();
  };
  const claim = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || busy) return;
    setBusy(true);
    const r = await claimRef(session, name.trim());
    setBusy(false);
    if (r.ok) {
      toast.success(`Welcome gift: +${n(r.data.tide)} Tide`, { description: `Invited by ${r.data.invitedBy}` });
      setName("");
      load();
      return;
    }
    toast.error(CLAIM_ERR[(r as { error: string }).error] ?? "Connection problem. Please try again.");
  };

  return (
    <section className="rounded-2xl border border-emerald-400/40 bg-gradient-to-br from-emerald-400/10 to-cyan-400/5 p-5 md:col-span-2">
      <h2 className="flex items-center gap-2 font-display text-lg font-bold"><Users className="h-5 w-5 text-emerald-300" />Bring a neighbour</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        {viaPlay
          ? `Share AquaTerra with a friend. When they sign up and name you, @${info.handle}, they get ${n(info.inviteeTide)} Tide at once. When they make their first purchase, you get ${n(info.referrerTide)} Tide.`
          : `A friend who joins with your link gets ${n(info.inviteeTide)} Tide at once. When they make their first purchase, you get ${n(info.referrerTide)} Tide.`}
      </p>
      <div className="mt-3 flex items-center gap-2 rounded-lg bg-background/70 px-3 py-2">
        <span className="min-w-0 flex-1 truncate font-mono text-sm">{viaPlay ? `@${info.handle}` : link}</span>
        <button type="button" onClick={copy} className="rounded-lg border border-border px-2 py-1.5 hover:bg-muted" aria-label="Copy invite">
          <Copy className="h-3.5 w-3.5" />
        </button>
        <button type="button" onClick={() => void share()} className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-400 px-3 py-1.5 text-sm font-semibold text-emerald-950 hover:bg-emerald-300">
          <Share2 className="h-3.5 w-3.5" />Share
        </button>
      </div>
      {!info.invitedBy && (
        <form onSubmit={(e) => void claim(e)} className="mt-3 flex items-center gap-2">
          <UserPlus className="h-4 w-4 shrink-0 text-emerald-300" />
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Invited by? Friend's @name"
            maxLength={25}
            autoCapitalize="none"
            autoCorrect="off"
            className="min-w-0 flex-1 rounded-lg border border-border bg-background/70 px-3 py-1.5 text-sm"
          />
          <button type="submit" disabled={busy || !name.trim()} className="rounded-lg border border-emerald-400/60 px-3 py-1.5 text-sm font-semibold text-emerald-200 hover:bg-emerald-400/10 disabled:opacity-50">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : "Get gift"}
          </button>
        </form>
      )}
      <p className="mt-2 text-xs text-muted-foreground">
        Joined with your invite: {n(info.invited)} · settled in: {n(info.rewarded)} · earned: {n(info.earned)} Tide
        {info.invitedBy ? ` · you were invited by ${info.invitedBy}` : ""}
      </p>
    </section>
  );
};

export default InviteCard;
