import { useState } from "react";
import { Heart } from "lucide-react";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { useLanguage } from "@/i18n/LanguageContext";
import { canSupport } from "@/game/support/card";
import { supportStrings } from "@/game/support/strings";
import SupportDialog from "@/game/support/SupportDialog";

const Footer = () => {
  const { t, language } = useLanguage();
  const [support, setSupport] = useState(false);

  const footerLinks = {
    product: {
      title: t("ft_product"),
      links: [
        { name: t("ft_product_1"), href: "/start" },
        { name: t("ft_product_2"), href: "/mind" },
        { name: t("ft_product_3"), href: "/map" },
        { name: t("ft_product_4"), href: "/tech" },
      ],
    },
    resources: {
      title: t("ft_resources"),
      links: [
        { name: t("ft_resources_1"), href: "#" },
        { name: t("ft_resources_2"), href: "#" },
        { name: t("ft_resources_3"), href: "#" },
        { name: t("ft_resources_4"), href: "#" },
      ],
    },
    company: {
      title: t("ft_company"),
      links: [
        { name: t("ft_company_1"), href: "#" },
        { name: t("ft_company_2"), href: "#" },
        { name: t("ft_company_3"), href: "#" },
        { name: t("ft_company_4"), href: "#" },
      ],
    },
    legal: {
      title: t("ft_legal"),
      links: [
        { name: t("ft_legal_1"), href: "/privacy" },
        { name: t("ft_legal_2"), href: "/terms" },
        { name: t("ft_legal_3"), href: "#" },
        { name: t("ft_legal_4"), href: "/privacy#rights" },
      ],
    },
  };

  return (
    <footer className="border-t border-border bg-card/50">
      <div className="container py-12 lg:py-16">
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8">
          <div className="col-span-2 md:col-span-4 lg:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <img src="/logo-256.png" alt="AquaTerra" className="w-10 h-10" />
              <span className="font-display font-bold text-xl text-foreground">AquaTerra World</span>
            </div>
            <p className="text-muted-foreground text-sm mb-6">
              {t("ft_brand_desc")}
            </p>
            <LanguageSwitcher />
            {canSupport && (
              <>
                <button
                  type="button"
                  onClick={() => setSupport(true)}
                  className="mt-4 flex min-h-11 items-center gap-2 rounded-lg border border-rose-300/50 bg-rose-400/10 px-4 text-sm font-semibold text-rose-100 hover:border-rose-200"
                >
                  <Heart className="h-4 w-4 shrink-0 text-rose-300" />
                  {supportStrings(language).menu}
                </button>
                <SupportDialog open={support} onOpenChange={setSupport} />
              </>
            )}
          </div>

          {Object.values(footerLinks).map((section) => (
            <div key={section.title}>
              <h4 className="font-display font-semibold text-foreground mb-4">{section.title}</h4>
              <ul className="space-y-3">
                {section.links.map((link) => (
                  <li key={link.name}>
                    <a href={link.href} className="text-muted-foreground text-sm hover:text-primary transition-colors">{link.name}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-border">
        <div className="container py-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-muted-foreground text-sm">
            © 2011–2026 AI Byte Consult Ltd. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            <a href="#" className="text-muted-foreground hover:text-primary transition-colors text-sm">Twitter</a>
            <a href="#" className="text-muted-foreground hover:text-primary transition-colors text-sm">Discord</a>
            <a href="#" className="text-muted-foreground hover:text-primary transition-colors text-sm">LinkedIn</a>
            <a href="#" className="text-muted-foreground hover:text-primary transition-colors text-sm">YouTube</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;