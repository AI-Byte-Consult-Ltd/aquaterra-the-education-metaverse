import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import heroBg from "@/assets/hero-bg.jpg";
import { useLanguage } from "@/i18n/LanguageContext";
import { useAccount } from "@/game/account/AccountContext";
import { isStoreBuild } from "@/lib/storeBuild";

export const MS_STORE_URL = "https://apps.microsoft.com/detail/9P7SN42L2RXL";
export const PLAY_URL = "https://play.google.com/store/apps/details?id=com.aibyteconsult.aquaterra";

const Hero = () => {
  const { t } = useLanguage();
  // one tap less: straight to the map, or to the one sign-in screen
  const { player } = useAccount();

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      <div className="absolute inset-0 bg-cover bg-center bg-no-repeat" style={{ backgroundImage: `url(${heroBg})` }} />
      <div className="absolute inset-0 bg-gradient-to-b from-background/80 via-background/40 to-background" />
      <div className="absolute inset-0 bg-gradient-to-r from-background/60 via-transparent to-background/60" />
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-3xl animate-pulse-glow" />
      <div className="absolute bottom-1/4 right-1/4 w-72 h-72 bg-secondary/20 rounded-full blur-3xl animate-pulse-glow" style={{ animationDelay: "1.5s" }} />

      <div className="container relative z-10 pt-32 pb-20 lg:pt-40 lg:pb-32">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 glass px-4 py-2 rounded-full mb-8 animate-fade-up">
            <span className="w-2 h-2 bg-primary rounded-full animate-pulse" />
            <span className="text-sm text-muted-foreground">{t("hero_badge")}</span>
          </div>

          <h1 className="font-display text-5xl md:text-6xl lg:text-7xl xl:text-8xl font-bold mb-6 leading-tight animate-fade-up">
            {t("hero_welcome")}{" "}
            <span className="gradient-text text-glow block md:inline">{t("hero_brand")}</span>
          </h1>

          <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed animate-fade-up-delayed">
            {t("hero_sub1")}{" "}
            <span className="text-primary font-semibold">NICS AI</span>.{" "}
            {t("hero_sub2")}
          </p>

          <div className="mx-auto grid max-w-sm grid-cols-2 gap-3 sm:flex sm:max-w-none sm:items-stretch sm:justify-center sm:gap-4 animate-fade-up" style={{ animationDelay: "0.4s" }}>
            <Button variant="glow" size="xl" asChild className="col-span-2 h-14 w-full sm:h-auto sm:w-auto">
              <Link to={player ? "/world" : "/login?next=/world"}>{t("hero_cta1")}</Link>
            </Button>
            {!isStoreBuild && (
              <a
                href={MS_STORE_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Microsoft Store"
                className="inline-flex min-w-0 items-center justify-center gap-2 rounded-xl border border-white/25 bg-black px-1.5 py-2.5 text-left sm:gap-3 sm:px-5 text-white transition hover:border-white/60"
              >
                <svg className="h-6 w-6 shrink-0" viewBox="0 0 23 23" aria-hidden="true">
                  <rect x="0" y="0" width="11" height="11" fill="#F25022" />
                  <rect x="12" y="0" width="11" height="11" fill="#7FBA00" />
                  <rect x="0" y="12" width="11" height="11" fill="#00A4EF" />
                  <rect x="12" y="12" width="11" height="11" fill="#FFB900" />
                </svg>
                <span className="leading-tight">
                  <span className="block text-[11px] text-white/75 sm:text-xs">{t("hero_store_pre")}</span>
                  <span className="block whitespace-nowrap text-[13px] font-semibold sm:text-lg">Microsoft Store</span>
                </span>
              </a>
            )}
            {!isStoreBuild && (
              <a
                href={PLAY_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Google Play"
                className="inline-flex min-w-0 items-center justify-center gap-2 rounded-xl border border-white/25 bg-black px-1.5 py-2.5 text-left sm:gap-3 sm:px-5 text-white transition hover:border-white/60"
              >
                <svg className="h-6 w-6 shrink-0" viewBox="0 0 26 28" aria-hidden="true">
                  <path d="M1.2 0.6 14.6 14 1.2 27.4C0.8 27.1 0.5 26.6 0.5 26V2C0.5 1.4 0.8 0.9 1.2 0.6Z" fill="#00D7FE" />
                  <path d="M19.1 9.5 14.6 14 1.2 0.6C1.6 0.3 2.2 0.3 2.8 0.6L19.1 9.5Z" fill="#00F076" />
                  <path d="M19.1 18.5 2.8 27.4C2.2 27.7 1.6 27.7 1.2 27.4L14.6 14 19.1 18.5Z" fill="#FF3A44" />
                  <path d="M24.2 12.3C25.4 13 25.4 15 24.2 15.7L19.1 18.5 14.6 14 19.1 9.5 24.2 12.3Z" fill="#FFD400" />
                </svg>
                <span className="leading-tight">
                  <span className="block text-[11px] text-white/75 sm:text-xs">{t("hero_play_pre")}</span>
                  <span className="block whitespace-nowrap text-[13px] font-semibold sm:text-lg">Google Play</span>
                </span>
              </a>
            )}
          </div>

          <div className="grid grid-cols-3 gap-4 md:gap-8 max-w-xl mx-auto mt-16 animate-fade-up" style={{ animationDelay: "0.6s" }}>
            <div className="text-center">
              <div className="font-display whitespace-nowrap text-2xl md:text-4xl font-bold text-foreground mb-1">{t("hero_stat1_value")}</div>
              <div className="text-muted-foreground text-sm">{t("hero_stat1_label")}</div>
            </div>
            <div className="text-center">
              <div className="font-display whitespace-nowrap text-2xl md:text-4xl font-bold text-foreground mb-1">{t("hero_stat2_value")}</div>
              <div className="text-muted-foreground text-sm">{t("hero_stat2_label")}</div>
            </div>
            <div className="text-center">
              <div className="font-display whitespace-nowrap text-2xl md:text-4xl font-bold text-foreground mb-1">{t("hero_stat3_value")}</div>
              <div className="text-muted-foreground text-sm">{t("hero_stat3_label")}</div>
            </div>
          </div>
        </div>
      </div>

      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-float">
        <div className="w-6 h-10 border-2 border-muted-foreground/30 rounded-full flex justify-center pt-2">
          <div className="w-1 h-2 bg-primary rounded-full animate-pulse" />
        </div>
      </div>
    </section>
  );
};

export default Hero;
