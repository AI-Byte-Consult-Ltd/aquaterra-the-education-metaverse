import type { ReactNode } from "react";
import type { Crop } from "./api";
import type { FarmStrings } from "./strings";

/** Crops as options of a <Choice>: a large icon with the growing time, in the order of the crop groups. */
export const cropOptions = (crops: Crop[], t: FarmStrings) =>
  Object.keys(t.groups).flatMap((k) =>
    crops.filter((x) => x.group === k).map((x) => (
      <option key={x.key} value={x.key} data-icon={t.icons[x.key] ?? "🌱"} data-note={t.hours(x.hours)} data-mark={x.rare}>{t.crops[x.key] ?? x.key}</option>
    )),
  );

/** Name of the chosen crop, what it gives, and the button to plant it. */
export function CropFooter({ c, t, note, children }: { c: Crop; t: FarmStrings; note: string; children: ReactNode }) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-3 px-0.5">
        <span className="font-semibold">{t.icons[c.key]} {t.crops[c.key] ?? c.key}</span>
        <span className="text-sm text-muted-foreground">{note}</span>
      </div>
      {children}
    </div>
  );
}
