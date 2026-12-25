import { Castle } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageContext";
import { Shell } from "@/game/state/ui";
import { EstateBoard } from "@/game/levels/EstateBoard";
import { estateStrings } from "@/game/levels/strings";

export default function Estates() {
  const { language } = useLanguage();
  return (
    <Shell title={estateStrings(language).title} icon={Castle} accent="text-indigo-300">
      <EstateBoard full />
    </Shell>
  );
}
