import { useSyncExternalStore } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { useLanguage } from "@/i18n/LanguageContext";
import { cn } from "@/lib/utils";
import { useLocation } from "react-router-dom";
import { sound } from "./engine";
import { sceneFor } from "./hooks";
import { soundStrings } from "./strings";

export const useSoundSettings = () => useSyncExternalStore(sound.subscribe, sound.getSettings, sound.getSettings);

/** Round speaker button: opens on/off and the two volume sliders. */
const SoundButton = ({ className, dark }: { className?: string; dark?: boolean }) => {
  const { language } = useLanguage();
  const t = soundStrings(language);
  const s = useSoundSettings();
  const Icon = s.on ? Volume2 : VolumeX;
  return (
    <Popover>
      <PopoverTrigger
        aria-label={t.sound}
        title={s.on ? t.on : t.off}
        className={cn(
          "flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-colors",
          dark ? "border-white/25 bg-black/30 text-white/85 backdrop-blur hover:border-white/60" : "border-border bg-background/60 text-foreground/80 hover:border-primary",
          !s.on && "opacity-70",
          className,
        )}
      >
        <Icon className="h-4 w-4" />
      </PopoverTrigger>
      <PopoverContent align="end" className="w-64 space-y-4">
        <label className="flex items-center justify-between gap-3 text-sm font-semibold">
          {s.on ? t.on : t.off}
          <Switch checked={s.on} onCheckedChange={(on) => sound.update({ on })} />
        </label>
        <div className={cn("space-y-3", !s.on && "pointer-events-none opacity-40")}>
          <div className="space-y-1.5">
            <div className="text-xs text-muted-foreground">{t.music}</div>
            <Slider value={[Math.round(s.music * 100)]} max={100} step={5} onValueChange={([v]) => sound.update({ music: v / 100 })} />
          </div>
          <div className="space-y-1.5">
            <div className="text-xs text-muted-foreground">{t.effects}</div>
            <Slider
              value={[Math.round(s.sfx * 100)]}
              max={100}
              step={5}
              onValueChange={([v]) => sound.update({ sfx: v / 100 })}
              onValueCommit={() => sound.play("coin")}
            />
          </div>
        </div>
        <p className="text-[11px] leading-snug text-muted-foreground">{t.hint}</p>
      </PopoverContent>
    </Popover>
  );
};

export default SoundButton;

/** On game pages without their own speaker in the bar: a small one bottom-left. */
export const FloatingSoundButton = () => {
  const { pathname } = useLocation();
  const path = pathname.replace(/\/+$/, "") || "/";
  // the big button of /workers stands there
  if (sceneFor(path) !== "game" || path === "/workers") return null;
  return <SoundButton dark className="fixed bottom-4 left-4 z-40 shadow-lg" />;
};
