import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ClipboardList, Loader2, Sprout, Users } from "lucide-react";
import { Panel, btnMain, btnSoft } from "@/game/bank/ui";
import { mapLink } from "@/game/arcade/registry";
import { Choice } from "@/components/Choice";
import { CropFooter, cropOptions } from "./CropPicker";
import { plantAllPlan, type Crop, type FarmPlot, type Growth } from "./api";
import { goodName, type FarmStrings } from "./strings";
import type { GrowthStrings } from "./growthStrings";

/** One crop on every free field at once. Shown from two free fields up: one field has its own button. */
export function PlantAll({ crops, plots, free, growth, t, g, first, busy, onPlant }: {
  crops: Crop[]; plots: FarmPlot[]; free: number; growth: Growth; t: FarmStrings; g: GrowthStrings; first?: string; busy: string | null; onPlant: (crop: string) => void;
}) {
  const open = useMemo(() => plots.filter((p) => !p.field && !p.block), [plots]);
  const fits = crops.filter((c) => (c.source ?? "farm") === "farm" && open.some((p) => !!p.water === !!c.water));
  const [pick, setPick] = useState(first ?? "");
  const c = fits.find((x) => x.key === pick) ?? fits[0];
  if (open.length < 2 || !c) return null;
  const plan = plantAllPlan(c, plots, free, growth.rareMax - growth.rareNow);
  const button = (after?: () => void) => (
    <button type="button" className={`${btnMain} h-auto min-h-[3.25rem] w-full min-w-0 flex-1 py-1 text-base leading-tight`} disabled={busy !== null || plan.fields < 1} onClick={() => { onPlant(c.key); after?.(); }}>
      {busy === "plantall" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sprout className="h-4 w-4" />}{g.allButton(plan.fields, plan.cost)}
    </button>
  );
  return (
    <div className="space-y-2 rounded-xl border border-emerald-300/40 bg-emerald-400/10 p-3">
      <p className="font-semibold">{g.all}</p>
      <p className="text-xs text-muted-foreground">{g.allNote}</p>
      <div className="flex items-stretch gap-2">
        <Choice
          iconOnly aria-label={t.choose} value={c.key} onChange={(e) => setPick(e.target.value)}
          className="h-[3.25rem] w-16 shrink-0 rounded-xl border border-border bg-muted/50"
          footer={(close) => (
            <CropFooter c={c} t={t} note={t.hours(c.hours)}>
              {button(close)}
            </CropFooter>
          )}
        >
          {cropOptions(fits, t)}
        </Choice>
        {button()}
      </div>
      {c.rare && <p className="text-xs text-muted-foreground">{g.rareNote(growth.rareNow, growth.rareMax)}</p>}
      {plan.fields < 1 && !(c.rare && growth.rareNow >= growth.rareMax) && <p className="text-xs text-amber-200">{g.noMoney}</p>}
    </div>
  );
}

/** How the farm earns more: the bonus of touching fields, workers, free land next door. */
export function FarmNotes({ growth, g }: { growth: Growth; g: GrowthStrings }) {
  const { staff, nextDoor } = growth;
  return (
    <div className="space-y-1 text-xs text-muted-foreground">
      {growth.groupPct > 0 && <p>{g.bonusNote(growth.groupPct, growth.groupMaxPct)}</p>}
      {nextDoor.length > 0 && (
        <p>
          {g.nextDoor}:{" "}
          {nextDoor.map((p, i) => (
            <span key={p.plotId}>{i > 0 && ", "}<Link to={`${mapLink(p.address)}&open=1`} className="text-primary underline">{p.address}</Link> ({g.tiles(p.tiles)})</span>
          ))}
        </p>
      )}
      {staff && staff.jobs > 0 && staff.output < 1 && (
        <p className="text-amber-200"><Users className="me-1 inline h-3.5 w-3.5" />{g.staff(staff.people, staff.jobs, Math.round(staff.output * 100))} {g.staffHint}.</p>
      )}
    </div>
  );
}

export function HarvestOrders({ growth, t, g, busy, onDeliver }: {
  growth: Growth; t: FarmStrings; g: GrowthStrings; busy: string | null; onDeliver: (id: number) => void;
}) {
  return (
    <Panel title={g.orders} icon={ClipboardList}>
      <p className="text-xs text-muted-foreground">{g.ordersNote}</p>
      {growth.orders.length === 0 ? (
        <p className="text-sm text-muted-foreground">{g.noOrders}</p>
      ) : (
        <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {growth.orders.map((o) => (
            <li key={o.id} className="space-y-2 rounded-xl border border-border bg-background/40 p-3">
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-semibold">{goodName(t, o.crop)} × {t.n(o.qty)}</span>
                <span className="shrink-0 text-xs text-muted-foreground">{g.hoursLeft(Math.max(1, Math.ceil((new Date(o.expiresAt).getTime() - Date.now()) / 3600000)))}</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-muted"><div className="h-full bg-emerald-400" style={{ width: `${Math.min(100, (o.have / o.qty) * 100)}%` }} /></div>
              <p className="text-xs text-muted-foreground">{g.orderLine(o.have, o.qty)}</p>
              <button type="button" className={`${o.have >= o.qty ? btnMain : btnSoft} w-full`} disabled={busy !== null || o.have < o.qty} onClick={() => onDeliver(o.id)}>
                {busy === "order:" + o.id && <Loader2 className="h-4 w-4 animate-spin" />}{g.deliver(o.reward)}
              </button>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
