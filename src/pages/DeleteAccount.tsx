import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Loader2, Trash2 } from "lucide-react";
import { useAccount } from "@/game/account/AccountContext";
import { deleteAccount } from "@/game/account/api";
import { isStoreBuild } from "@/lib/storeBuild";
import { deleteStrings } from "@/game/account/deleteStrings";
import { useLanguage } from "@/i18n/LanguageContext";

/**
 * Delete your AquaTerra World account: the same page in the app (Profile → Delete account) and on the web
 * (https://aquaterra.aibyteconsult.com/delete-account, the link given to Google Play). Server rules:
 * server/account/delete_account.sql. Texts in the player's language (src/game/account/deleteStrings.ts).
 */
const DeleteAccount = () => {
  const { status, player, session, signOut } = useAccount();
  const navigate = useNavigate();
  const t = deleteStrings(useLanguage().language);
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const run = async () => {
    if (!session || confirm !== "DELETE") return;
    setBusy(true);
    setError(null);
    const r = await deleteAccount(session, confirm, isStoreBuild ? "app" : "web");
    setBusy(false);
    if (r.ok) {
      setDone(true);
      signOut();
      return;
    }
    setError(
      r.error === "session" ? t.errSession
        : r.error === "founder" ? t.errFounder
        : t.errOther,
    );
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-2xl px-4 py-6">
        <Link to={status === "signed-in" ? "/profile" : "/"} className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" />
          {t.back}
        </Link>
        <h1 className="mb-1 flex items-center gap-2 font-display text-2xl font-bold">
          <Trash2 className="h-6 w-6 text-rose-400" />
          {t.title}
        </h1>
        <p className="mb-6 text-sm text-muted-foreground">
          {t.intro}
        </p>

        <section className="mb-6">
          <h2 className="mb-2 font-display text-lg font-bold">{t.deletedTitle}</h2>
          <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">{t.deleted.map((x) => <li key={x}>{x}</li>)}</ul>
        </section>
        <section className="mb-6">
          <h2 className="mb-2 font-display text-lg font-bold">{t.keptTitle}</h2>
          <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">{t.kept.map((x) => <li key={x}>{x}</li>)}</ul>
          <p className="mt-2 text-sm text-muted-foreground">{t.again}</p>
        </section>

        <section className="space-y-3 rounded-2xl border border-rose-400/40 bg-rose-400/5 p-5">
          {done ? (
            <>
              <p className="text-sm font-semibold">{t.done}</p>
              <button type="button" onClick={() => navigate("/", { replace: true })} className="text-sm text-primary underline">{t.home}</button>
            </>
          ) : status !== "signed-in" || !player ? (
            <>
              <p className="text-sm">{t.signInFirst}</p>
              <Link to={`/login?next=${encodeURIComponent("/delete-account")}`} className="inline-flex h-11 items-center rounded-md bg-primary px-5 text-sm font-semibold text-primary-foreground">
                {t.signIn}
              </Link>
              <p className="text-xs text-muted-foreground">{t.noAccess}</p>
            </>
          ) : (
            <>
              <p className="text-sm">{t.signedAs} <span className="font-semibold">{player.email}</span>. {t.typeTo[0]} <span className="font-mono font-bold">DELETE</span> {t.typeTo[1]}</p>
              <input
                value={confirm}
                onChange={(e) => setConfirm(e.target.value.trim().toUpperCase())}
                placeholder="DELETE"
                autoComplete="off"
                className="h-11 w-full rounded-md border border-border bg-background px-3 font-mono text-sm"
              />
              {error && <p className="text-sm text-rose-300">{error}</p>}
              <button
                type="button"
                disabled={confirm !== "DELETE" || busy}
                onClick={() => void run()}
                className="inline-flex h-11 items-center gap-2 rounded-md bg-rose-600 px-5 text-sm font-semibold text-white disabled:opacity-40"
              >
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                {t.button}
              </button>
            </>
          )}
        </section>
        <p className="mt-6 text-xs text-muted-foreground">{t.more[0]} <Link to="/privacy#delete" className="underline">{t.more[1]}</Link>{t.more[2]}</p>
      </div>
    </div>
  );
};

export default DeleteAccount;
