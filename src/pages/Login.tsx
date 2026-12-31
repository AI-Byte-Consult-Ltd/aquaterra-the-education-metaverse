import { useEffect, useRef, useState, type FormEvent } from "react";
import { isNativeBuild, isPlayBuild, isStoreBuild } from "@/lib/storeBuild";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Check, ExternalLink, Loader2, Mail, Wallet } from "lucide-react";
import { BackLink } from "@/components/BackLink";
import { useLanguage } from "@/i18n/LanguageContext";
import { useAccount } from "@/game/account/AccountContext";
import { fetchMe, googleSignIn, requestCode, safeNext, validEmail, verifyCode, type AccountError, type Player } from "@/game/account/api";
import { GOOGLE_WEB_CLIENT_ID, googleAvailable, googleIdToken, prepareGoogle } from "@/game/account/google";
import { googleRedirectUrl, takeGoogleReturn } from "@/game/account/googleRedirect";
import { loginChallenge, walletLogin } from "@/game/heritage/api";
import { connectWallet, hasWalletApp, signText } from "@/game/heritage/wallet";
import { heritageStrings } from "@/game/heritage/strings";
import { accountStrings } from "@/game/account/strings";
import { loginStrings } from "@/game/account/loginStrings";
import { isInAppBrowser, openOutsideUrl, ownBrowserPage } from "@/game/account/inApp";
import { clearPendingCode, readPendingCode, savePendingCode } from "@/game/account/pendingCode";
import { storedRef } from "@/game/referral/api";
import { sendHit } from "@/game/visits/api";
import { settle } from "@/game/firstday/settle";
import { startStrings } from "@/game/start/strings";
import { nicsStrings } from "@/game/nics/strings";

/** The Google "G" (brand colours, as Google asks for its sign-in button). */
const GoogleMark = () => (
  <svg viewBox="0 0 48 48" width="18" height="18" className="h-[18px] w-[18px] shrink-0" aria-hidden>
    <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.6 13.3l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z" />
    <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.7 6c4.5-4.2 6.9-10.3 6.9-17.7z" />
    <path fill="#FBBC05" d="M10.5 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.1C.9 16.6 0 20.2 0 24s.9 7.4 2.6 10.7l7.9-6.1z" />
    <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.7-6c-2.1 1.4-4.9 2.3-8.2 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.6 42.6 14.6 48 24 48z" />
  </svg>
);

/** Counts the steps of signing in with the visitor counter (never an email or a code): where do people stop? */
const count = (step: string) => sendHit(`/login/${step}`, null);
const inApp = !isNativeBuild && typeof navigator !== "undefined" && isInAppBrowser(navigator.userAgent);

const Login = () => {
  const { language } = useLanguage();
  const t = accountStrings(language);
  const tl = loginStrings(language);
  const { status, signIn } = useAccount();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = safeNext(params.get("next"));

  const [step, setStep] = useState<"email" | "code">(() => (readPendingCode() ? "code" : "email"));
  const [email, setEmail] = useState(() => readPendingCode() ?? "");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<AccountError | null>(null);
  const codeRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (status === "signed-in") navigate(next, { replace: true });
  }, [status, next, navigate]);

  useEffect(() => {
    if (step === "code") codeRef.current?.focus();
  }, [step]);

  // after the page view itself, which carries where the visitor came from
  useEffect(() => {
    const id = window.setTimeout(() => {
      if (inApp) count("inapp");
      if (readPendingCode()) count("code-back");
    }, 900);
    return () => window.clearTimeout(id);
  }, []);

  const send = async (e?: FormEvent) => {
    e?.preventDefault();
    if (!validEmail(email)) return setError("email");
    setBusy(true);
    setError(null);
    const r = await requestCode(email, language);
    setBusy(false);
    count(r.ok ? "code-sent" : "code-not-sent");
    if (!r.ok) return setError(r.error);
    savePendingCode(email);
    setCode("");
    setStep("code");
  };

  const [walletError, setWalletError] = useState<string | null>(null);
  const th = heritageStrings(language);
  const withWallet = async () => {
    setBusy(true);
    setWalletError(null);
    try {
      const a = await connectWallet();
      if (!a.ok) return setWalletError(th.errors[a.error]);
      const c = await loginChallenge(a.value);
      if (!c.ok) return setWalletError(th.errors[c.error]);
      const sg = await signText(a.value, c.data.message);
      if (!sg.ok) return setWalletError(th.errors[sg.error]);
      const r = await walletLogin(c.data.message, sg.value);
      if (!r.ok) return setWalletError(th.errors[r.error]);
      const m = await fetchMe(r.data.session);
      if (!m.ok) return setWalletError(th.errors.network);
      signIn({ session: r.data.session, player: m.data.player });
      navigate(next, { replace: true });
    } finally {
      setBusy(false);
    }
  };

  // A new resident gets a name and a home by themselves and lands on the map; the sign-up screen is only the fallback.
  const enter = async (session: string, player: Player, to = next) => {
    const ready = player.displayName ? player : await settle(session);
    clearPendingCode();
    signIn({ session, player: ready ?? player });
    navigate(ready ? to : `/profile?welcome=1&next=${encodeURIComponent(to)}`, { replace: true });
  };

  const finishGoogle = async (token: string, to: string) => {
    const r = await googleSignIn(token);
    if (!r.ok) {
      count("google-refused");
      return setError(r.error === "network" ? "network" : "google");
    }
    count("google-ok");
    await enter(r.data.session, r.data.player, to);
  };

  // back from Google in the same tab; the token leaves the address at once
  const returned = useRef(false);
  useEffect(() => {
    if (returned.current) return;
    returned.current = true;
    const back = takeGoogleReturn(window.location.hash);
    if (!back) {
      if (!isNativeBuild && googleAvailable()) prepareGoogle();
      return;
    }
    window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
    if (!back.token) {
      count("google-failed");
      setError("google");
      return;
    }
    setBusy(true);
    void finishGoogle(back.token, safeNext(back.next)).finally(() => setBusy(false));
    // once, when the page opens
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Google: one tap, no password and no code; the same email means the same account
  const withGoogle = async () => {
    setBusy(true);
    setError(null);
    count("google");
    try {
      const token = await googleIdToken();
      if (!token) {
        count("google-failed");
        return setError("google");
      }
      if (token === "blocked") {
        // Google's window did not open: the same sign-in in this tab. Not inside another app, where Google may refuse it for good.
        const url = inApp ? null : googleRedirectUrl(GOOGLE_WEB_CLIENT_ID, window.location.origin, next);
        count(url ? "google-redirect" : "google-blocked");
        if (!url) return setError("google");
        window.location.assign(url);
        return;
      }
      await finishGoogle(token, next);
    } finally {
      setBusy(false);
    }
  };

  const verify = async (digits: string) => {
    if (busy) return;
    if (digits.length !== 6) return setError("code");
    setBusy(true);
    setError(null);
    const r = await verifyCode(email, digits);
    count(r.ok ? "code-ok" : "code-wrong");
    if (r.ok) await enter(r.data.session, r.data.player);
    else setError(r.error);
    setBusy(false);
  };

  const divider = (text: string) => (
    <div className="flex items-center gap-3 text-xs text-muted-foreground">
      <span className="h-px flex-1 bg-border" />
      {text}
      <span className="h-px flex-1 bg-border" />
    </div>
  );
  const googleButton = (
    <button
      type="button"
      onClick={withGoogle}
      disabled={busy}
      className="flex h-11 w-full items-center justify-center gap-2.5 rounded-md border border-border bg-white text-sm font-semibold text-[#1f1f1f] hover:bg-white/90 disabled:opacity-60"
    >
      {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <GoogleMark />}
      {t.google}
    </button>
  );
  const emailForm = (
    <>
      <label className="block space-y-1.5">
        <span className="text-sm font-medium">{t.emailLabel}</span>
        <input
          type="email"
          inputMode="email"
          autoComplete="email"
          autoFocus={!googleAvailable()}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={t.emailPlaceholder}
          className="h-11 w-full rounded-md border border-input bg-background/60 px-3 text-base outline-none focus:border-primary"
        />
      </label>
      {error && <p role="alert" className="text-sm text-destructive">{t.errors[error]}</p>}
      <button
        type="submit"
        disabled={busy}
        className="flex h-11 w-full items-center justify-center gap-2 rounded-md bg-primary text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
      >
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}
        {busy ? t.sending : t.sendCode}
      </button>
    </>
  );

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="flex items-center gap-2 px-4 py-3">
        <BackLink to={isStoreBuild ? "/start" : "/"}>
          {t.back}
        </BackLink>
      </header>
      <main className="flex flex-1 items-center justify-center px-4 pb-16">
        <div className="w-full max-w-sm rounded-2xl border border-border bg-card/80 p-6 shadow-2xl backdrop-blur">
          <div className="mb-5 flex items-center gap-2">
            <img src="/logo-256.png" alt="" className="h-9 w-9" />
            <span className="font-display text-lg font-bold">{t.brand}</span>
          </div>

          {step === "email" ? (
            <form onSubmit={send} className="space-y-4" noValidate>
              <div className="space-y-1.5">
                <h1 className="font-display text-2xl font-bold">{t.loginTitle}</h1>
                <p className="text-sm text-muted-foreground">{t.loginIntro}</p>
              </div>
              <ul aria-label={tl.perksTitle} className="space-y-1.5 text-sm">
                {tl.perks.map((p) => (
                  <li key={p} className="flex items-start gap-2">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />
                    {p}
                  </li>
                ))}
              </ul>
              {inApp && (
                <div className="space-y-2 rounded-xl border border-primary/40 bg-primary/10 p-3">
                  <p className="text-sm font-medium">{tl.inAppText}</p>
                  <a
                    href={openOutsideUrl(navigator.userAgent, ownBrowserPage(window.location.origin, next, storedRef()))}
                    onClick={() => count("open-browser")}
                    className="flex h-11 w-full items-center justify-center gap-2 rounded-md border border-primary text-sm font-semibold text-primary hover:bg-primary/10"
                  >
                    <ExternalLink className="h-4 w-4" />
                    {tl.inAppOpen}
                  </a>
                  <p className="text-xs text-muted-foreground">{tl.inAppHow}</p>
                </div>
              )}
              {!inApp && googleAvailable() && <>{googleButton}{divider(t.orEmail)}</>}
              {emailForm}
              {inApp && googleAvailable() && <>{divider(tl.orGoogle)}{googleButton}</>}
              {hasWalletApp() && !isPlayBuild && (
                <div className="space-y-1 border-t border-border pt-4">
                  <button type="button" onClick={withWallet} disabled={busy}
                    className="flex h-11 w-full items-center justify-center gap-2 rounded-md border border-cyan-400/50 text-sm font-semibold text-cyan-200 hover:bg-cyan-400/10 disabled:opacity-60">
                    <Wallet className="h-4 w-4" />
                    {th.loginWithWallet}
                  </button>
                  {walletError ? <p role="alert" className="text-sm text-destructive">{walletError}</p> : <p className="text-xs text-muted-foreground">{th.loginWalletHint}</p>}
                </div>
              )}
              <p className="flex items-center justify-between gap-3 text-xs text-muted-foreground">
                <Link to="/terms" className="hover:text-foreground hover:underline">{nicsStrings(language).terms}</Link>
                {next.startsWith("/world") && <Link to={next} className="py-1 text-sm hover:text-foreground hover:underline">{startStrings(language).lookAround}</Link>}
              </p>
            </form>
          ) : (
            <form onSubmit={(e) => { e.preventDefault(); void verify(code); }} className="space-y-4" noValidate>
              <div className="space-y-1.5">
                <h1 className="font-display text-2xl font-bold">{t.codeTitle}</h1>
                <p className="text-sm text-muted-foreground">{t.codeIntro(email.trim().toLowerCase())}</p>
              </div>
              <label className="block space-y-1.5">
                <span className="text-sm font-medium">{t.codeLabel}</span>
                <input
                  ref={codeRef}
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  value={code}
                  onChange={(e) => {
                    const digits = e.target.value.replace(/\D/g, "").slice(0, 6);
                    setCode(digits);
                    setError(null);
                    if (digits.length === 6) void verify(digits); // no second tap
                  }}
                  placeholder="000000"
                  className="h-12 w-full rounded-md border border-input bg-background/60 px-3 text-center font-mono text-2xl tracking-[0.5em] outline-none focus:border-primary"
                />
              </label>
              {error && <p role="alert" className="text-sm text-destructive">{t.errors[error]}</p>}
              <button
                type="submit"
                disabled={busy}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-md bg-primary text-sm font-semibold text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
              >
                {busy && <Loader2 className="h-4 w-4 animate-spin" />}
                {busy ? t.verifying : t.verify}
              </button>
              <div className="flex flex-wrap justify-between gap-2 text-sm">
                <button type="button" onClick={() => { clearPendingCode(); setStep("email"); setError(null); }} className="text-muted-foreground hover:text-foreground">
                  {t.otherEmail}
                </button>
                <button type="button" disabled={busy} onClick={() => send()} className="text-primary hover:underline disabled:opacity-60">
                  {t.resend}
                </button>
              </div>
              <p className="text-xs text-muted-foreground">{t.checkSpam}</p>
            </form>
          )}
        </div>
      </main>
    </div>
  );
};

export default Login;
