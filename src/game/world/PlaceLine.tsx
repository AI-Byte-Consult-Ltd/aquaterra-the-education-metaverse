import { useEffect, useState, type ReactNode, type RefObject } from "react";
import { MapPin, Share2 } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/i18n/LanguageContext";
import { nativeShare } from "@/native/native";
import { PIER_NAME } from "@/game/lanterns/pier";
import { HILLS_NAME } from "@/game/founders/hills";
import { PARK_NAME } from "@/game/founders/monuments";
import { lanternStrings } from "@/game/lanterns/strings";
import { worldStrings } from "./strings";
import type { Plot, World } from "./generator";
import type { WorldRenderer } from "./renderer";

/** "Goldgrass Plains › Quill Walk": where a plot lies ("Lot 3" away from the streets). Names of the world stay English in every language. */
export const placeName = (world: World, plot: Plot) =>
  [world.districts[plot.district]?.name, plot.road >= 0 ? world.roads[plot.road]?.name : plot.address.split(",")[0]].filter(Boolean).join(" › ");

/**
 * The corner of the map. Far out it shows the numbers of the world (children); zoomed in, where the district names
 * no longer fit on the screen, it says where the resident is looking. A tap hands the place on to a friend.
 */
export default function PlaceLine({ world, renderer, covered, children }: { world: World; /** A card lies over the lower half of a phone screen. */ covered: boolean; renderer: RefObject<WorldRenderer | null>; children: ReactNode }) {
  const { language } = useLanguage();
  const [place, setPlace] = useState<Plot | { pier: string } | { park: true } | { hills: true } | null>(null);
  useEffect(() => {
    const look = () => setPlace(renderer.current?.placeHere(covered && window.innerWidth < 768 ? window.innerHeight * 0.25 : undefined) ?? null);
    look();
    const id = window.setInterval(look, 300);
    return () => window.clearInterval(id);
  }, [renderer, covered]);
  const box = "absolute left-3 right-14 top-3 rounded-md bg-background/75 px-2.5 py-1.5 text-xs backdrop-blur md:right-auto";
  if (!place) return <div className={`pointer-events-none text-muted-foreground ${box}`}>{children}</div>;
  const name = "park" in place ? PARK_NAME : "hills" in place ? HILLS_NAME : "pier" in place ? `${place.pier} › ${PIER_NAME}` : placeName(world, place);
  const share = async () => {
    const url = `${window.location.origin}/world?at=${encodeURIComponent("pier" in place || "park" in place || "hills" in place ? name : place.address)}`;
    if (await nativeShare({ title: "AquaTerra World", text: name, url })) return;
    try {
      await navigator.clipboard.writeText(`${name}\n${url}`);
      toast.success(worldStrings(language).copied);
    } catch {
      /* clipboard may be blocked; the name is on the screen */
    }
  };
  return (
    <button onClick={() => void share()} title={lanternStrings(language).sharePlace} className={`flex min-h-9 w-fit max-w-[calc(100%-4.25rem)] items-center gap-2 text-start hover:text-cyan-100 ${box} !right-auto`}>
      <MapPin className="h-4 w-4 shrink-0 text-cyan-300" />
      <span dir="ltr" className="min-w-0 truncate text-sm font-semibold">{name}</span>
      <Share2 className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
    </button>
  );
}
