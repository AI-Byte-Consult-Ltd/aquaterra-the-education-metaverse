/*
 * /museum: the Museum of Digital Art, a 3D hall in the centre of First Light City.
 * Residents only (they walk in as themselves). three.js is loaded with this page only.
 */
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Glasses, Loader2, Sparkles, X } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageContext";
import { useAccount } from "@/game/account/AccountContext";
import { useMyAvatar } from "@/game/residents/useMyAvatar";
import { ipfsImage } from "@/game/heritage/api";
import { loadArt, type Artwork } from "@/game/museum/art";
import { museumStrings } from "@/game/museum/strings";
import { MuseumScene } from "@/game/museum/scene";

const hasWebgl = () => {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
};

export default function Museum() {
  const { language } = useLanguage();
  const t = museumStrings(language);
  const { session, player } = useAccount();
  const [avatar] = useMyAvatar(session, player?.email);
  const wrap = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<MuseumScene | null>(null);
  const [art, setArt] = useState<Artwork[] | null>(null);
  const [progress, setProgress] = useState({ k: 0, n: 0 });
  const [near, setNear] = useState<Artwork | null>(null);
  const [focus, setFocus] = useState<Artwork | null>(null);
  const [vr, setVr] = useState(false);
  const [quality, setQuality] = useState<"high" | "low">(() =>
    window.matchMedia("(pointer: coarse)").matches && (navigator.hardwareConcurrency ?? 4) < 6 ? "low" : "high",
  );
  const [touch] = useState(() => window.matchMedia("(pointer: coarse)").matches);
  const [webgl] = useState(hasWebgl);
  const hue = avatar?.hue ?? 190;
  const name = player?.displayName || t.you;

  useEffect(() => {
    document.title = `${t.title} · AquaTerra`;
  }, [t.title]);

  useEffect(() => {
    let live = true;
    void loadArt(session).then((a) => live && setArt(a));
    return () => {
      live = false;
    };
  }, [session]);

  // the scene lives as long as the page; name and colour are set once on entry
  useEffect(() => {
    if (!wrap.current || !webgl) return;
    const s = new MuseumScene(wrap.current, {
      name,
      hue,
      quality,
      sign: t.sign,
      mineLabel: t.yourPiece,
      onFocus: setFocus,
      onNear: setNear,
      onProgress: (k, n) => setProgress({ k, n }),
    });
    sceneRef.current = s;
    if (import.meta.env.DEV) (window as unknown as { __museum?: MuseumScene }).__museum = s;
    return () => {
      s.dispose();
      sceneRef.current = null;
    };
  }, [webgl]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (art) sceneRef.current?.setArt(art);
  }, [art]);
  useEffect(() => {
    sceneRef.current?.setQuality(quality);
  }, [quality]);

  useEffect(() => {
    const xr = (navigator as Navigator & { xr?: { isSessionSupported: (m: string) => Promise<boolean> } }).xr;
    if (!xr) return;
    void xr.isSessionSupported("immersive-vr").then(setVr).catch(() => setVr(false));
  }, []);

  const enterVr = async () => {
    const s = sceneRef.current;
    const xr = (navigator as Navigator & { xr?: { requestSession: (m: string, o: object) => Promise<XRSession> } }).xr;
    if (!s || !xr) return;
    const session = await xr.requestSession("immersive-vr", { optionalFeatures: ["local-floor", "bounded-floor"] });
    s.xr.setReferenceSpaceType("local-floor");
    await s.xr.setSession(session);
  };

  const mine = art?.filter((a) => a.mine).length ?? 0;

  if (!webgl)
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[#05060c] p-6 text-center text-white">
        <p className="max-w-sm text-sm text-white/80">{t.noWebgl}</p>
        <Link to="/world" className="text-cyan-300 underline">{t.back}</Link>
      </div>
    );

  return (
    <div className="fixed inset-0 overflow-hidden bg-[#05060c] text-white">
      <div ref={wrap} className="absolute inset-0" />

      {/* top bar */}
      <div className="pt-safe pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-3">
        <div className="pointer-events-auto flex items-center gap-2">
          <Link to="/world" aria-label={t.back} className="flex h-9 w-9 items-center justify-center rounded-full border border-cyan-300/40 bg-black/50 backdrop-blur hover:border-cyan-200">
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div className="rounded-xl border border-cyan-300/30 bg-black/45 px-3 py-1.5 backdrop-blur">
            <h1 className="font-display text-sm font-bold tracking-wide text-cyan-100 sm:text-base">{t.title}</h1>
            <p className="text-[11px] text-white/65">
              {art ? `${t.works(art.length)} · ${t.yours(mine)}` : t.loading}
            </p>
          </div>
        </div>
        <div className="pointer-events-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => setQuality((q) => (q === "high" ? "low" : "high"))}
            className="flex h-9 items-center gap-1.5 rounded-full border border-fuchsia-300/40 bg-black/50 px-3 text-xs font-semibold backdrop-blur hover:border-fuchsia-200"
          >
            <Sparkles className="h-3.5 w-3.5 text-fuchsia-300" />
            {t.quality[quality]}
          </button>
          <button
            type="button"
            disabled={!vr}
            title={vr ? t.vr : t.vrNone}
            onClick={() => void enterVr()}
            className="flex h-9 items-center gap-1.5 rounded-full border border-cyan-300/50 bg-cyan-400/15 px-3 text-xs font-semibold backdrop-blur hover:border-cyan-200 disabled:opacity-45"
          >
            <Glasses className="h-4 w-4 text-cyan-200" />
            {t.vr}
          </button>
        </div>
      </div>

      {/* loading */}
      {(!art || (progress.n > 0 && progress.k < Math.min(progress.n, 6))) && (
        <div className="pointer-events-none absolute left-1/2 top-20 flex -translate-x-1/2 items-center gap-2 rounded-full bg-black/55 px-3 py-1.5 text-xs text-white/80 backdrop-blur">
          <Loader2 className="h-3.5 w-3.5 animate-spin text-cyan-300" />
          {art ? t.loadingArt(progress.k, progress.n) : t.loading}
        </div>
      )}

      {/* near a work */}
      {near && !focus && (
        <button
          type="button"
          onClick={() => setFocus(near)}
          className="absolute bottom-24 left-1/2 max-w-[80vw] -translate-x-1/2 truncate rounded-full border border-cyan-300/50 bg-black/60 px-4 py-2 text-sm font-semibold backdrop-blur hover:border-cyan-200 sm:bottom-14"
        >
          {near.mine && <span className="mr-1.5 text-amber-300">★</span>}
          {near.title} · <span className="text-cyan-200">{t.view}</span>
        </button>
      )}

      {/* help */}
      <p className="pb-safe pointer-events-none absolute inset-x-0 bottom-2 hidden text-center text-[11px] text-white/50 sm:block">
        {touch ? t.help.touch : t.help.desktop}
      </p>

      {touch && <Joystick onMove={(x, y) => sceneRef.current && (sceneRef.current.stick = { x, y })} />}

      {focus && <ArtCard art={focus} t={t} onClose={() => setFocus(null)} />}
    </div>
  );
}

function ArtCard({ art, t, onClose }: { art: Artwork; t: ReturnType<typeof museumStrings>; onClose: () => void }) {
  return (
    <div className="absolute inset-x-3 bottom-3 z-10 mx-auto max-w-md rounded-2xl border border-cyan-300/40 bg-[#070912]/90 p-3 shadow-[0_0_40px_-8px_rgba(61,242,255,0.5)] backdrop-blur-xl sm:bottom-auto sm:right-4 sm:top-20 sm:left-auto sm:w-96">
      <button type="button" aria-label={t.close} onClick={onClose} className="absolute right-2 top-2 rounded-full p-1.5 text-white/70 hover:bg-white/10 hover:text-white">
        <X className="h-4 w-4" />
      </button>
      <Media key={art.key} cid={art.image} title={art.title} />
      {art.mine && <p className="mb-1 text-xs font-semibold text-amber-300">★ {t.yourPiece}</p>}
      <h2 className="pr-6 font-display text-lg font-bold">{art.title}</h2>
      {art.about && <p className="text-sm text-white/70">{art.about}</p>}
      <dl className="mt-2 grid grid-cols-3 gap-2 text-xs">
        <div>
          <dt className="text-white/45">{t.card.collection}</dt>
          <dd className="font-medium">{art.collection}</dd>
        </div>
        <div>
          <dt className="text-white/45">{t.card.chain}</dt>
          <dd className="font-medium capitalize">{art.chain ?? "—"}</dd>
        </div>
        <div>
          <dt className="text-white/45">{t.card.token}</dt>
          <dd className="font-medium">#{art.tokenId}</dd>
        </div>
      </dl>
    </div>
  );
}

/** The work itself: a picture, or a film when the picture will not open (the NICS AI Agents are films). */
function Media({ cid, title }: { cid: string; title: string }) {
  const [film, setFilm] = useState(false);
  const cls = "mb-3 max-h-[42vh] w-full rounded-lg bg-black/40 object-contain";
  if (film) return <video src={ipfsImage(cid) ?? undefined} className={cls} autoPlay muted loop playsInline controls />;
  return <img src={ipfsImage(cid) ?? undefined} alt={title} className={cls} onError={() => setFilm(true)} />;
}

/** A thumb stick for phones: bottom left, -1..1 on both axes. */
function Joystick({ onMove }: { onMove: (x: number, y: number) => void }) {
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const base = useRef<HTMLDivElement>(null);
  const id = useRef<number | null>(null);
  const R = 46;
  const update = (e: React.PointerEvent) => {
    const r = base.current!.getBoundingClientRect();
    let x = e.clientX - (r.left + r.width / 2);
    let y = e.clientY - (r.top + r.height / 2);
    const d = Math.hypot(x, y);
    if (d > R) {
      x = (x / d) * R;
      y = (y / d) * R;
    }
    setKnob({ x, y });
    onMove(x / R, y / R);
  };
  const end = () => {
    id.current = null;
    setKnob({ x: 0, y: 0 });
    onMove(0, 0);
  };
  return (
    <div
      ref={base}
      className="absolute bottom-20 left-5 h-32 w-32 touch-none rounded-full border border-cyan-300/40 bg-black/35 backdrop-blur"
      onPointerDown={(e) => {
        id.current = e.pointerId;
        e.currentTarget.setPointerCapture(e.pointerId);
        update(e);
      }}
      onPointerMove={(e) => id.current === e.pointerId && update(e)}
      onPointerUp={end}
      onPointerCancel={end}
    >
      <div
        className="absolute left-1/2 top-1/2 h-14 w-14 rounded-full border border-cyan-200/70 bg-cyan-400/25 shadow-[0_0_18px_rgba(61,242,255,0.5)]"
        style={{ transform: `translate(calc(-50% + ${knob.x}px), calc(-50% + ${knob.y}px))` }}
      />
    </div>
  );
}
