import { useEffect, useState, type FormEvent } from "react";
import { Copy, Loader2, Share2, UserPlus, Users } from "lucide-react";
import { toast } from "sonner";
import { useAccount } from "@/game/account/AccountContext";
import { uiStrings } from "@/game/ui/strings";
import { useLanguage } from "@/i18n/LanguageContext";
import { storeKind } from "@/lib/storeBuild";
import { nativeShare } from "@/native/native";
import { claimRef, fetchRefInfo, inviteLink, type RefInfo } from "./api";

const PLAY_URL = "https://play.google.com/store/apps/details?id=com.aibyteconsult.aquaterra";

const n = (v: number) => v.toLocaleString("en");


/**
 * "Bring a neighbour": the resident's invite and what it has earned.
 * In the Android app the invite points to Google Play (a link to the website would not reach the app),
 * so the friend types the inviter's @name here after signing up; the server gives the same rewards.
 */
const InviteCard = () => {
  const { session } = useAccount();
  const { language } = useLanguage();
  const t = uiStrings(language).invite;
  const net = uiStrings(language).network;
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
  const text = viaPlay ? t.shareText(info.handle, info.inviteeTide) : t.shareLink(info.inviteeTide);
  const copy = () => void navigator.clipboard?.writeText(viaPlay ? `${text} ${link}` : link).then(() => toast.success(t.copied), () => undefined);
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
      toast.success(t.gift(r.data.tide), { description: t.invitedBy(r.data.invitedBy) });
      setName("");
      load();
      return;
    }
    toast.error(t.errors[(r as { error: string }).error] ?? net);
  };

  return (
    <section className="rounded-2xl border border-emerald-400/40 bg-gradient-to-br from-emerald-400/10 to-cyan-400/5 p-5 md:col-span-2">
      <h2 className="flex items-center gap-2 font-display text-lg font-bold"><Users className="h-5 w-5 text-emerald-300" />{t.title}</h2>
      <p className="mt-1 text-sm text-muted-foreground">
        {viaPlay ? t.viaPlay(info.handle, info.inviteeTide, info.referrerTide) : t.viaLink(info.inviteeTide, info.referrerTide)}
      </p>
      <div className="mt-3 flex items-center gap-2 rounded-lg bg-background/70 px-3 py-2">
        <span className="min-w-0 flex-1 truncate font-mono text-sm">{viaPlay ? `@${info.handle}` : link}</span>
        <button type="button" onClick={copy} className="rounded-lg border border-border px-2 py-1.5 hover:bg-muted" aria-label={t.copy}>
          <Copy className="h-3.5 w-3.5" />
        </button>
        <button type="button" onClick={() => void share()} className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-400 px-3 py-1.5 text-sm font-semibold text-emerald-950 hover:bg-emerald-300">
          <Share2 className="h-3.5 w-3.5" />{t.share}
        </button>
      </div>
      {!info.invitedBy && (
        <form onSubmit={(e) => void claim(e)} className="mt-3 flex items-center gap-2">
          <UserPlus className="h-4 w-4 shrink-0 text-emerald-300" />
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t.placeholder}
            maxLength={25}
            autoCapitalize="none"
            autoCorrect="off"
            className="min-w-0 flex-1 rounded-lg border border-border bg-background/70 px-3 py-1.5 text-sm"
          />
          <button type="submit" disabled={busy || !name.trim()} className="rounded-lg border border-emerald-400/60 px-3 py-1.5 text-sm font-semibold text-emerald-200 hover:bg-emerald-400/10 disabled:opacity-50">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : t.getGift}
          </button>
        </form>
      )}
      <p className="mt-2 text-xs text-muted-foreground">
        {t.stats(info.invited, info.rewarded, info.earned)}
        {info.invitedBy ? t.youWereInvited(info.invitedBy) : ""}
      </p>
    </section>
  );
};

export default InviteCard;
