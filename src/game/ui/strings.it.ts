import type { UiStrings } from "./strings";

/*
 * Small texts that used to be written straight into pages and cards (My plots, invites, browser
 * notifications, plot view, Not found and a few buttons). Each language is one typed object.
 */

const n = (v: number) => v.toLocaleString("en");

export const it: UiStrings = {
  network: "Nessuna connessione con la città. Riprova.",
  signIn: "Accedi",
  loading: "Caricamento…",
  profile: "Profilo",
  myPlots: {
    title: "I miei lotti",
    summary: (plots: number, districts: number, built: number, farms: number, works: number, piers: number): string =>
      `${n(plots)} lotti in ${districts} ${districts === 1 ? "quartiere" : "quartieri"} · ${built} costruiti · ${farms} fattorie · ${works} aziende · ${piers} moli`,
    allOnMap: "Tutti sulla mappa",
    search: "Indirizzo o quartiere",
    allDistricts: "Tutti i quartieri",
    filters: { all: "Tutti", empty: "Terreno libero", built: "Costruiti", farm: "Fattorie", works: "Aziende", pier: "Moli" } as Record<string, string>,
    noLand: ["Non possiedi ancora terreni. Apri la ", "mappa del mondo", " e compra un lotto."] as [string, string, string],
    floors: (f: number): string => `${f} piani`,
    foundation: "Fondamenta",
    cottage: "Cottage",
    access: { private: "privato", public: "pubblico" } as Record<string, string>,
    onMap: "Sulla mappa",
    openPlot: "Apri lotto",
    noMatch: "Nessun lotto corrisponde.",
  },
  invite: {
    title: "Porta un vicino",
    viaPlay: (handle: string, gift: number, reward: number) => `Condividi AquaTerra con un amico. Quando si registra e indica te, @${handle}, riceve subito ${n(gift)} Tide. Quando fa il suo primo acquisto, tu ricevi ${n(reward)} Tide.`,
    play: (b: number, bd: number, a: number, ad: number) => `Se il tuo amico gioca in ${bd} giorni diversi, riceve altri ${n(b)}. Se gioca ${ad} giorni nelle prime due settimane e possiede un lotto, anche tu ricevi ${n(a)}.`,
    rules: (d: number) => `Il premio per l'acquisto arriva ${d} giorni dopo l'acquisto. I Tide regalati si spendono nel mondo e non si possono inviare.`,
    viaLink: (gift: number, reward: number) => `Un amico che si unisce con il tuo link riceve subito ${n(gift)} Tide. Quando fa il suo primo acquisto, tu ricevi ${n(reward)} Tide.`,
    copy: "Copia l'invito",
    copied: "Copiato",
    share: "Condividi",
    shareText: (handle: string, gift: number) => `Unisciti a me in AquaTerra World, un mondo di simulazione vivo. Scarica l'app, registrati e indica me, @${handle}, in Wallet → Porta un vicino: ricevi ${n(gift)} Tide in più.`,
    shareLink: (gift: number) => `Unisciti a me in AquaTerra World, un mondo di simulazione vivo. Registrati con il mio link e ricevi ${n(gift)} Tide in più:`,
    placeholder: "Chi ti ha invitato? @nome dell'amico",
    getGift: "Ricevi il regalo",
    gift: (v: number) => `Regalo di benvenuto: +${n(v)} Tide`,
    invitedBy: (who: string) => `Invitato da ${who}`,
    stats: (joined: number, settled: number, earned: number) => `Arrivati con il tuo invito: ${n(joined)} · stabiliti: ${n(settled)} · guadagnati: ${n(earned)} Tide`,
    youWereInvited: (who: string) => ` · ti ha invitato ${who}`,
    errors: {
      not_found: "Nessun residente con questo nome.",
      self: "È il tuo nome.",
      already: "Hai già indicato l'amico che ti ha invitato.",
      too_late: "Un amico si può indicare solo nei primi giorni nel mondo.",
      full: "Questo amico ha già invitato il numero massimo di vicini.",
      disabled: "Gli inviti sono sospesi in questo momento.",
    } as Record<string, string>,
  },
  webPush: {
    title: "Resta aggiornato",
    body: "Ricevi una notifica quando inizia un bonus Tide, arriva la Carovana Stellare o una tempesta colpisce la costa.",
    turnOn: "Attiva",
    notNow: "Non ora",
    close: "Chiudi",
    on: "Le notifiche sono attive. Ti avviseremo di bonus Tide, Carovana Stellare e tempeste.",
  },
  plot: {
    workers: "Lavoratori",
    lives: (people: number): string => `${people} ${people === 1 ? "persona vive" : "persone vivono"} qui e lavorano nelle aziende e fattorie del proprietario.`,
    company: "Azienda",
    buildPier: "Costruisci un molo",
    materials: "Materiali",
    storeCovers: (v: number) => `Il tuo deposito ne copre ${n(v)} TIDE.`,
    depot: "Quelli mancanti vengono dal Deposito dei costruttori, compresi nel prezzo.",
    industry: "Industria",
    workforce: "Forza lavoro e ordini della città",
    jobs: (workers: number, jobs: number, pct: number) => `${workers} su ${jobs} posti occupati · produzione ${pct}%`,
    moreHomes: ". Più case portano più lavoratori.",
    demolish: (pct: number) => `La demolizione restituisce il ${pct}% dei materiali e da 1 a 12 attrezzi al tuo deposito.`,
  },
  firstResident: {
    label: "Primo residente",
    about: "Uno dei primi ad abitare AquaTerra. Il tuo primo acquisto di Tide porta in regalo un Faro di NICS per il tuo lotto.",
    buyNote: "Regalo del primo residente: il tuo primo acquisto di Tide porta anche un Faro di NICS per il tuo lotto (una volta per residente).",
  },
  promoTitle: (pct: number) => `Bonus Tide: +${pct}%`,
  promoToast: (pct: number, from: string, to: string) => `Ogni pacchetto Tide include il ${pct}% di Tide in più (${from} → ${to}). Per un tempo limitato.`,
  promoGet: "Ottieni Tide",
  promo: (pct: number, ends: string) => `Ogni pacchetto Tide include il ${pct}% di Tide in più, aggiunto al tuo wallet con l'acquisto. Termina tra ${ends}.`,
  planet: { loading: "Caricamento del pianeta…", none: "Nessun pianeta con questo numero." },
  notFound: { text: "Ops! Pagina non trovata", home: "Torna alla home" },
  state: { ideas: "Idee per NICS", rich: "I residenti più ricchi", ideasTitle: "Idee dai residenti.", ideasBody: "NICS AI raccoglie le idee dei residenti per il mondo e le passa al Consiglio. Il Consiglio le mette ai voti e i residenti decidono." },
};
