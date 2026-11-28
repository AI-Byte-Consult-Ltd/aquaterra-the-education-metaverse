/* Small drawn silhouettes of the two towers, so their sections never look alike. */
import type { TowerId } from "./api";

export default function TowerSilhouette({ tower, className = "" }: { tower: TowerId; className?: string }) {
  if (tower === "first-light")
    return (
      <svg viewBox="0 0 40 64" className={className} aria-hidden>
        <defs>
          <linearGradient id="fl-g" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#a5f3fc" />
            <stop offset="1" stopColor="#0e7490" />
          </linearGradient>
        </defs>
        <circle cx="20" cy="6" r="4" fill="#fde68a" opacity="0.9" />
        <path d="M12 62 V18 L20 11 L28 18 V62 Z" fill="url(#fl-g)" />
        <path d="M8 62 V30 H12 V62 Z M28 62 V30 H32 V62 Z" fill="#155e75" />
        {[22, 28, 34, 40, 46, 52].map((y) => <rect key={y} x="15" y={y} width="10" height="2" rx="1" fill="#ecfeff" opacity="0.55" />)}
      </svg>
    );
  return (
    <svg viewBox="0 0 40 64" className={className} aria-hidden>
      <defs>
        <linearGradient id="sl-g" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ddd6fe" />
          <stop offset="1" stopColor="#6d28d9" />
        </linearGradient>
      </defs>
      <path d="M20 1 L22 14 L18 14 Z" fill="#e9d5ff" />
      <path d="M16 62 L18 14 H22 L24 62 Z" fill="url(#sl-g)" />
      <path d="M12 62 L16 40 H24 L28 62 Z" fill="#5b21b6" opacity="0.8" />
      {[20, 27, 34, 41, 48, 55].map((y) => <rect key={y} x="19" y={y} width="2" height="3" rx="1" fill="#f5f3ff" opacity="0.6" />)}
    </svg>
  );
}
