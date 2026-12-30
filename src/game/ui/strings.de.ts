import type { UiStrings } from "./strings";

/*
 * Small texts that used to be written straight into pages and cards (My plots, invites, browser
 * notifications, plot view, Not found and a few buttons). Each language is one typed object.
 */

const n = (v: number) => v.toLocaleString("en");

export const de: UiStrings = {
  network: "Keine Verbindung zur Stadt. Bitte versuch es erneut.",
  signIn: "Anmelden",
  loading: "Lädt…",
  profile: "Profil",
  myPlots: {
    title: "Meine Grundstücke",
    summary: (plots: number, districts: number, built: number, farms: number, works: number, piers: number): string =>
      `${n(plots)} Grundstücke in ${districts} ${districts === 1 ? "Bezirk" : "Bezirken"} · ${built} bebaut · ${farms} Farmen · ${works} Firmen · ${piers} Stege`,
    allOnMap: "Alle auf der Karte",
    search: "Adresse oder Bezirk",
    allDistricts: "Alle Bezirke",
    filters: { all: "Alle", empty: "Freies Land", built: "Bebaut", farm: "Farmen", works: "Firmen", pier: "Stege" } as Record<string, string>,
    noLand: ["Du besitzt noch kein Land. Öffne die ", "Weltkarte", " und kauf ein Grundstück."] as [string, string, string],
    floors: (f: number): string => `${f} Etagen`,
    foundation: "Fundament",
    cottage: "Cottage",
    access: { private: "privat", public: "öffentlich" } as Record<string, string>,
    onMap: "Auf der Karte",
    openPlot: "Grundstück öffnen",
    noMatch: "Keine passenden Grundstücke.",
  },
  invite: {
    title: "Bring einen Nachbarn mit",
    viaPlay: (handle: string, gift: number, reward: number) => `Teile AquaTerra mit einem Freund. Wenn er sich registriert und dich, @${handle}, angibt, bekommt er sofort ${n(gift)} Tide. Wenn er zum ersten Mal kauft, bekommst du ${n(reward)} Tide.`,
    play: (b: number, bd: number, a: number, ad: number) => `Spielt dein Freund an ${bd} verschiedenen Tagen, bekommt er ${n(b)} dazu. Spielt er in den ersten zwei Wochen an ${ad} Tagen und besitzt ein Grundstück, bekommst du auch ${n(a)}.`,
    rules: (d: number) => `Die Belohnung für den Kauf kommt ${d} Tage nach dem Kauf. Geschenkte Tide gibst du in der Welt aus, verschicken kannst du sie nicht.`,
    viaLink: (gift: number, reward: number) => `Ein Freund, der über deinen Link beitritt, bekommt sofort ${n(gift)} Tide. Wenn er zum ersten Mal kauft, bekommst du ${n(reward)} Tide.`,
    copy: "Einladung kopieren",
    copied: "Kopiert",
    share: "Teilen",
    shareText: (handle: string, gift: number) => `Komm zu mir nach AquaTerra World, einer lebendigen Simulationswelt. Hol dir die App, registriere dich und gib mich, @${handle}, unter Wallet → Bring einen Nachbarn mit an: Du bekommst ${n(gift)} Tide extra.`,
    shareLink: (gift: number) => `Komm zu mir nach AquaTerra World, einer lebendigen Simulationswelt. Registriere dich über meinen Link und bekomm ${n(gift)} Tide extra:`,
    placeholder: "Eingeladen von? @Name des Freundes",
    getGift: "Geschenk holen",
    gift: (v: number) => `Willkommensgeschenk: +${n(v)} Tide`,
    invitedBy: (who: string) => `Eingeladen von ${who}`,
    stats: (joined: number, settled: number, earned: number) => `Über deine Einladung beigetreten: ${n(joined)} · niedergelassen: ${n(settled)} · verdient: ${n(earned)} Tide`,
    youWereInvited: (who: string) => ` · du wurdest von ${who} eingeladen`,
    errors: {
      not_found: "Kein Bewohner mit diesem Namen.",
      self: "Das ist dein eigener Name.",
      already: "Du hast den Freund, der dich eingeladen hat, schon angegeben.",
      too_late: "Einen Freund kannst du nur in deinen ersten Tagen in der Welt angeben.",
      full: "Dieser Freund hat schon die meisten Nachbarn eingeladen.",
      disabled: "Einladungen sind gerade pausiert.",
    } as Record<string, string>,
  },
  webPush: {
    title: "Bleib auf dem Laufenden",
    body: "Erhalte eine Benachrichtigung, wenn ein Tide-Bonus startet, die Sternenkarawane ankommt oder ein Sturm die Küste trifft.",
    turnOn: "Einschalten",
    notNow: "Jetzt nicht",
    close: "Schließen",
    on: "Benachrichtigungen sind an. Wir sagen dir Bescheid bei Tide-Boni, der Sternenkarawane und Stürmen.",
  },
  plot: {
    workers: "Arbeiter",
    lives: (people: number): string => `${people} ${people === 1 ? "Person wohnt" : "Personen wohnen"} hier und arbeiten in den Firmen und Farmen des Besitzers.`,
    company: "Firma",
    buildPier: "Steg bauen",
    materials: "Materialien",
    storeCovers: (v: number) => `Dein Lager deckt ${n(v)} TIDE davon.`,
    depot: "Fehlende kommen aus dem Bauherren-Depot, im Preis enthalten.",
    industry: "Industrie",
    workforce: "Arbeitskräfte und Stadtaufträge",
    jobs: (workers: number, jobs: number, pct: number) => `${workers} von ${jobs} Arbeitsplätzen besetzt · Leistung ${pct}%`,
    moreHomes: ". Mehr Häuser bringen mehr Arbeiter.",
    demolish: (pct: number) => `Ein Abriss gibt ${pct}% der Materialien und 1 bis 12 Werkzeuge in dein Lager zurück.`,
  },
  firstResident: {
    label: "Erster Bewohner",
    about: "Einer der ersten Menschen, die sich in AquaTerra niedergelassen haben. Dein erster Tide-Kauf bringt dir ein NICS-Leuchtfeuer für dein Grundstück als Geschenk.",
    buyNote: "Geschenk für erste Bewohner: Dein erster Tide-Kauf bringt auch ein NICS-Leuchtfeuer für dein Grundstück (einmal pro Bewohner).",
  },
  promoTitle: (pct: number) => `Tide-Bonus: +${pct}%`,
  promoToast: (pct: number, from: string, to: string) => `Jedes Tide-Paket kommt mit ${pct}% extra Tide (${from} → ${to}). Nur für kurze Zeit.`,
  promoGet: "Tide holen",
  promo: (pct: number, ends: string) => `Jedes Tide-Paket kommt mit ${pct}% extra Tide, die mit dem Kauf in deine Wallet kommen. Endet in ${ends}.`,
  planet: { loading: "Planet wird geladen…", none: "Kein Planet mit dieser Nummer." },
  notFound: { text: "Hoppla! Seite nicht gefunden", home: "Zur Startseite" },
  state: { ideas: "Ideen für NICS", rich: "Reichste Bewohner", ideasTitle: "Ideen der Bewohner.", ideasBody: "NICS AI sammelt die Ideen der Bewohner für die Welt und gibt sie an den Rat weiter. Der Rat stellt sie zur Abstimmung, und die Bewohner entscheiden." },
};
