import "./index.css";
import { loadLanguage } from "./i18n/packs";
import { showEnglishForNow, startLanguage } from "./i18n/translations";

// The texts of the player's language first, then the game: only that language is downloaded (lang-packs.ts).
void (async () => {
  const game = import("./start");
  const lang = startLanguage();
  if (!(await loadLanguage(lang)) && !(await loadLanguage(lang))) showEnglishForNow();
  (await game).start();
})();
