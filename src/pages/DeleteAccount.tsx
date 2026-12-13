import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Loader2, Trash2 } from "lucide-react";
import { useAccount } from "@/game/account/AccountContext";
import { deleteAccount } from "@/game/account/api";
import { isStoreBuild } from "@/lib/storeBuild";

/**
 * Delete your AquaTerra World account: the same page in the app (Profile → Delete account) and on the web
 * (https://aquaterra.aibyteconsult.com/delete-account, the link given to Google Play). Server rules:
 * server/account/delete_account.sql. English only, like the privacy policy.
 */
const DELETED = [
  "Your email address, sign-in codes and sessions.",
  "Your citizen name, @handle and avatar.",
  "Linked crypto wallet addresses.",
  "Your conversations with NICS AI and your consent, your ideas and your support for ideas.",
  "Your notices, presence and position on the map.",
];
const KEPT = [
  "What you built stays in the world (land, buildings, farms, roads, Tide): it passes to an anonymous \"former resident\" record that nobody can sign in to and that has no link to you.",
  "Payment and Tide ledger records (amount, time, payment reference) are kept without your email, as accounting law requires and to prevent fraud. Revolut, Microsoft and Google keep their own payment records under their own policies.",
];

const DeleteAccount = () => {
  const { status, player, session, signOut } = useAccount();
  const navigate = useNavigate();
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
      r.error === "session" ? "Your session has ended. Please sign in again."
        : r.error === "founder" ? "The Founder account cannot be deleted here. Write to info@aibyteconsult.com."
        : "Something went wrong. Please try again, or write to info@aibyteconsult.com.",
    );
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-2xl px-4 py-6">
        <Link to={status === "signed-in" ? "/profile" : "/"} className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-4 w-4" />
          AquaTerra World
        </Link>
        <h1 className="mb-1 flex items-center gap-2 font-display text-2xl font-bold">
          <Trash2 className="h-6 w-6 text-rose-400" />
          Delete your AquaTerra World account
        </h1>
        <p className="mb-6 text-sm text-muted-foreground">
          AquaTerra World by AI Byte Consult Ltd. You can delete your account here, in the app or in any browser. Deletion happens at once and cannot be undone.
        </p>

        <section className="mb-6">
          <h2 className="mb-2 font-display text-lg font-bold">Deleted at once</h2>
          <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">{DELETED.map((x) => <li key={x}>{x}</li>)}</ul>
        </section>
        <section className="mb-6">
          <h2 className="mb-2 font-display text-lg font-bold">What stays</h2>
          <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">{KEPT.map((x) => <li key={x}>{x}</li>)}</ul>
          <p className="mt-2 text-sm text-muted-foreground">If you sign in again later with the same email, you start a new, empty account. Tide and land of the deleted account cannot be restored.</p>
        </section>

        <section className="space-y-3 rounded-2xl border border-rose-400/40 bg-rose-400/5 p-5">
          {done ? (
            <>
              <p className="text-sm font-semibold">Your account has been deleted.</p>
              <button type="button" onClick={() => navigate("/", { replace: true })} className="text-sm text-primary underline">Back to AquaTerra World</button>
            </>
          ) : status !== "signed-in" || !player ? (
            <>
              <p className="text-sm">To confirm it is you, sign in with the email of the account first. We send a one-time code.</p>
              <Link to={`/login?next=${encodeURIComponent("/delete-account")}`} className="inline-flex h-11 items-center rounded-md bg-primary px-5 text-sm font-semibold text-primary-foreground">
                Sign in to delete
              </Link>
              <p className="text-xs text-muted-foreground">No access to that email any more? Write to info@aibyteconsult.com and we will help.</p>
            </>
          ) : (
            <>
              <p className="text-sm">Signed in as <span className="font-semibold">{player.email}</span>. Type <span className="font-mono font-bold">DELETE</span> to confirm.</p>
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
                Delete my account
              </button>
            </>
          )}
        </section>
        <p className="mt-6 text-xs text-muted-foreground">More in our <Link to="/privacy#delete" className="underline">privacy policy</Link>.</p>
      </div>
    </div>
  );
};

export default DeleteAccount;
