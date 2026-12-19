import { useEffect, useState } from "react";
import { Copy, Share2, Users } from "lucide-react";
import { toast } from "sonner";
import { useAccount } from "@/game/account/AccountContext";
import { fetchRefInfo, inviteLink, type RefInfo } from "./api";

const n = (v: number) => v.toLocaleString("en");

/** "Bring a neighbour": the resident's invite link and what it has earned. */
const InviteCard = () => {
  const { session } = useAccount();
  const [info, setInfo] = useState<RefInfo | null>(null);
  useEffect(() => {
    if (!session) return;
    void fetchRefInfo(session).then((r) => r.ok && setInfo(r.data));
  }, [session]);
  if (!info?.enabled || !info.handle) return null;
  const link = inviteLink(info.handle);
  const text = `Join me in AquaTerra World, a living simulation world. Sign up with my link and get ${n(info.inviteeTide)} extra Tide:`;
  const share = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: "AquaTerra World", text, url: link });
        return;
      } catch {
        /* closed: fall back to copy */
      }
    }
    await navigator.clipboard?.writeText(link).then(() => toast.success("Link copied"), () => undefined);
  };
  return (
    <section className="rounded-2xl border border-emerald-400/40 bg-gradient-to-br from-emerald-400/10 to-cyan-400/5 p-5 md:col-span-2">
      <h2 className="flex items-center gap-2 font-display text-lg font-bold"><Users className="h-5 w-5 text-emerald-300" />Bring a neighbour</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        A friend who joins with your link gets {n(info.inviteeTide)} Tide at once. When they make their first purchase, you get {n(info.referrerTide)} Tide.
      </p>
      <div className="mt-3 flex items-center gap-2 rounded-lg bg-background/70 px-3 py-2">
        <span className="min-w-0 flex-1 truncate font-mono text-sm">{link}</span>
        <button type="button" onClick={() => void navigator.clipboard?.writeText(link).then(() => toast.success("Link copied"), () => undefined)} className="rounded-lg border border-border px-2 py-1.5 hover:bg-muted" aria-label="Copy link">
          <Copy className="h-3.5 w-3.5" />
        </button>
        <button type="button" onClick={() => void share()} className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-400 px-3 py-1.5 text-sm font-semibold text-emerald-950 hover:bg-emerald-300">
          <Share2 className="h-3.5 w-3.5" />Share
        </button>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">
        Joined with your link: {n(info.invited)} · settled in: {n(info.rewarded)} · earned: {n(info.earned)} Tide
        {info.invitedBy ? ` · you were invited by ${info.invitedBy}` : ""}
      </p>
    </section>
  );
};

export default InviteCard;
