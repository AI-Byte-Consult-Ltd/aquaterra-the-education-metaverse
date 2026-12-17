import { useEffect, useMemo, useRef, useState } from "react";
import { isStoreBuild } from "@/lib/storeBuild";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ChevronRight, Play } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageContext";
import { useAccount } from "@/game/account/AccountContext";
import { DEFAULT_WORLD, generateWorld } from "@/game/world/generator";
import { WorldRenderer } from "@/game/world/renderer";
import { fetchBuildMap, toBuilt } from "@/game/build/api";
import { startStrings } from "@/game/start/strings";
import { markStartSeen } from "@/game/start/launch";
import SoundButton from "@/game/sound/SoundButton";
import { hideSplash } from "@/native/native";

/** Dusk: the sky still glows and the first windows light up. */
const DUSK = new Date(2026, 0, 1, 19, 40);
/** One flight over the world, ms, and where it starts and ends (tiles from the centre, along the diagonal). */
const FLIGHT_MS = 95000;
const FLIGHT_FROM = 175;
const FLIGHT_TO = -125;

/**
 * Full-screen start screen of the game (what the Store app and the installed app open first):
 * the real world at dusk with the camera flying in over First Light City, the wordmark,
 * a loading bar with NICS tips, then the way in.
 */
const Start = () => {
  const { language } = useLanguage();
  const t = startStrings(language);
  const { status, player, signOut } = useAccount();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const src = params.get("src");
  const worldUrl = `/world${src ? `?src=${encodeURIComponent(src)}` : ""}`;

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const veilRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const [ready, setReady] = useState(false);
  const [tip, setTip] = useState(() => Math.floor(Math.random() * t.tips.length));

  const city = useMemo(() => generateWorld(DEFAULT_WORLD), []);

  useEffect(() => markStartSeen(), []);

  useEffect(() => {
    const id = window.setInterval(() => setTip((i) => (i + 1) % t.tips.length), 5200);
    return () => window.clearInterval(id);
  }, [t.tips.length]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setProgress(0.35);
    const r = new WorldRenderer(canvas, city, { tower: "" });
    r.showLabels = false;
    r.refreshDaylight(DUSK);
    // the tilted ground is wider than the screen so its far corners never show; drawn at 1× (it is softened by the tilt anyway)
    const size = () => {
      const wide = window.innerWidth * (window.innerWidth < window.innerHeight ? 2.4 : 1.8);
      r.resize(wide, window.innerHeight, 1);
      canvas.style.left = `${-(wide - window.innerWidth) / 2}px`;
    };
    size();
    setProgress(0.55);

    let alive = true;
    void fetchBuildMap().then((m) => {
      if (!alive) return;
      if (m.ok) r.setBuilt(toBuilt(m.data.buildings));
      setProgress(1);
    });

    // a flight forward over the world: from the southern isles, over the sea, to First Light City and beyond
    const c = city.center;
    const phone = window.innerWidth < window.innerHeight;
    const scale = phone ? 0.42 : 0.5;
    let start = 0;
    let raf = 0;
    const loop = (time: number) => {
      if (!start) start = time;
      const k = ((time - start) % FLIGHT_MS) / FLIGHT_MS;
      const d = FLIGHT_FROM + (FLIGHT_TO - FLIGHT_FROM) * k;
      // a gentle sway left and right, as if the camera rides the wind
      const sway = Math.sin(k * Math.PI * 4) * 14;
      r.focusPoint(c + d + sway, c + d - sway, scale);
      // fade through the dusk when the flight starts again
      const edge = Math.min(k, 1 - k) * FLIGHT_MS;
      if (veilRef.current) veilRef.current.style.opacity = String(edge < 1200 ? 1 - edge / 1200 : 0);
      r.draw(time);
      // native app: the still world splash gives way once the live flight is on screen
      if (time - start > 1300) hideSplash();
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    window.addEventListener("resize", size);
    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", size);
    };
  }, [city]);

  useEffect(() => {
    if (progress < 1) return;
    const id = window.setTimeout(() => setReady(true), 900);
    return () => window.clearTimeout(id);
  }, [progress]);

  const step = t.loading[Math.min(t.loading.length - 1, Math.floor(progress * t.loading.length))];
  const name = player?.displayName || player?.email?.split("@")[0] || "";

  return (
    <main className="fixed inset-0 overflow-hidden bg-[#070b16] text-white select-none">
      {/* dusk sky over the horizon */}
      <div className="absolute inset-0 bg-[linear-gradient(180deg,#121a44_0%,#3b2d63_22%,#a1527a_36%,#ff9a6a_46%,#ffc38a_52%,#0b1430_60%)]" />
      {/* the real world, tilted towards the horizon */}
      <canvas ref={canvasRef} className="start-ground absolute top-0" aria-hidden="true" />
      <div className="pointer-events-none absolute inset-x-0 top-[33%] h-[24%] bg-[linear-gradient(180deg,transparent,rgba(255,176,122,0.55)_40%,rgba(255,150,110,0.18)_70%,transparent)] blur-md portrait:top-[30%]" />
      <div className="start-clouds pointer-events-none absolute inset-0" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_40%,transparent_40%,rgba(7,11,22,0.5)_78%,rgba(7,11,22,0.9)_100%)]" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[35%] bg-gradient-to-t from-[#070b16] to-transparent" />
      <div ref={veilRef} className="pointer-events-none absolute inset-0 bg-[#070b16]" />

      <SoundButton dark className="absolute right-4 top-4 z-20" />

      {/* wordmark */}
      <section className="absolute inset-x-0 top-[9vh] flex flex-col items-center px-6 text-center">
        <img src="/logo-256.png" alt="AquaTerra World" className="start-rise h-20 w-20 rounded-full shadow-[0_0_50px_rgba(45,226,230,0.55)] md:h-28 md:w-28" />
        <h1
          className="start-rise mt-5 bg-gradient-to-b from-white via-[#c9fbff] to-[#2de2e6] bg-clip-text font-display text-[13vw] font-extrabold leading-none tracking-[0.06em] text-transparent drop-shadow-[0_0_30px_rgba(45,226,230,0.35)] md:text-[7.2vw]"
          style={{ animationDelay: "0.25s" }}
        >
          {t.brand}
        </h1>
        <div className="start-rise mt-2 pl-[0.6em] font-display text-sm font-semibold tracking-[0.6em] text-[#9fe9ff] md:text-xl" style={{ animationDelay: "0.45s" }}>
          {t.world}
        </div>
        <p className="start-rise mt-4 max-w-xl text-sm text-white/75 md:text-lg" style={{ animationDelay: "0.65s" }}>
          {t.tagline}
        </p>
      </section>

      {/* the way in, after the world has loaded */}
      <section className={`absolute inset-x-0 bottom-[17vh] flex flex-col items-center gap-3 px-6 transition-all duration-700 md:bottom-[18vh] ${ready ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-6 opacity-0"}`}>
        {status === "guest" ? (
          <>
            <button
              onClick={() => navigate(`/login?next=${encodeURIComponent(worldUrl)}`)}
              className="start-glow group flex w-full max-w-sm items-center justify-between rounded-2xl bg-gradient-to-r from-[#2de2e6] to-[#7cf7c9] px-6 py-4 text-left text-[#04121a]"
            >
              <span>
                <span className="block font-display text-xl font-bold tracking-wide">{t.start}</span>
                <span className="block text-xs text-[#0c3a40]">{t.startHint}</span>
              </span>
              <Play className="h-6 w-6 fill-current transition group-hover:translate-x-1" />
            </button>
            <button
              onClick={() => navigate(`/login?next=${encodeURIComponent(worldUrl)}`)}
              className="flex w-full max-w-sm items-center justify-between rounded-2xl border border-white/15 bg-[#0c1426]/70 px-6 py-3.5 text-left backdrop-blur-md transition hover:border-white/40"
            >
              <span>
                <span className="block font-semibold">{t.signIn}</span>
                <span className="block text-xs text-white/60">{t.signInHint}</span>
              </span>
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        ) : (
          <>
            <button
              onClick={() => navigate(worldUrl)}
              className="start-glow group flex items-center gap-4 rounded-full bg-gradient-to-r from-[#2de2e6] to-[#7cf7c9] px-12 py-5 font-display text-xl font-extrabold uppercase tracking-[0.18em] text-[#04121a] md:px-16 md:text-2xl"
            >
              {t.enter}
              <Play className="h-6 w-6 fill-current transition group-hover:translate-x-1" />
            </button>
            {name && (
              <div className="text-sm text-white/70">
                {t.continueAs(name)}
                <button onClick={signOut} className="ml-3 text-[#7ff3ff] hover:underline">
                  {t.switchAccount}
                </button>
              </div>
            )}
          </>
        )}
      </section>

      {/* loading bar with NICS tips */}
      <section className="absolute inset-x-0 bottom-6 flex flex-col items-center px-6 md:bottom-8">
        <p key={tip} className="start-fade mb-3 max-w-lg text-center text-xs text-white/70 md:text-sm">
          <span className="font-semibold text-[#7ff3ff]">{t.tipLabel}:</span> {t.tips[tip]}
        </p>
        <div className="h-1 w-[min(520px,80vw)] overflow-hidden rounded-full bg-white/10">
          <div className="h-full rounded-full bg-gradient-to-r from-[#2de2e6] to-[#7cf7c9] shadow-[0_0_12px_#2de2e6] transition-[width] duration-700" style={{ width: `${Math.round(progress * 100)}%` }} />
        </div>
        <div className="mt-2 text-[11px] uppercase tracking-[0.2em] text-white/45">{progress < 1 ? `${step}…` : t.ready}</div>
      </section>

      {!isStoreBuild && (
        <Link to="/" className="absolute bottom-6 left-6 hidden text-xs text-white/45 hover:text-white/80 md:block">
          {t.site}
        </Link>
      )}
    </main>
  );
};

export default Start;
