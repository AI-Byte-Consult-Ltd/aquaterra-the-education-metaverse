import type { MuseumStrings } from "./strings";

export const tr: MuseumStrings = {
  title: "Dijital Sanat Müzesi",
  short: "Müze",
  sign: "AQUATERRA · DİJİTAL SANAT MÜZESİ",
  intro:
    "First Light City'nin kalbinde bir ışık salonu. AquaTerra koleksiyonlarının NFT eserleri arasında gez ve duvarlarda kendi parçalarını bul.",
  enter: "Müzeye gir",
  back: "Şehre dön",
  loading: "Salonlar açılıyor…",
  loadingArt: (k: number, n: number) => `Eserler asılıyor · ${k} / ${n}`,
  works: (n: number) => `Duvarlarda ${n} eser`,
  yours: (n: number) => (n ? `${n} tanesi senin` : "Kendi NFT'lerini burada göstermek için Miras Limanı'nda cüzdan bağla"),
  yourPiece: "Senin koleksiyonundan",
  help: {
    desktop: "Yürümek için WASD ya da oklar · koşmak için Shift · bakmak için sürükle · yakınlaşmak için tekerlek · görmek için bir esere tıkla",
    touch: "Yürümek için sol çubuk · bakmak için sürükle · görmek için bir esere dokun",
  },
  vr: "VR'a gir",
  vrNone: "VR için bir başlık tarayıcısı gerekir (Meta Quest ve benzerleri)",
  quality: { high: "Parıltı açık", low: "Parıltı kapalı" },
  view: "Salonda gör",
  close: "Kapat",
  noWebgl: "Bu cihaz 3D sahneleri gösteremiyor. Daha yeni bir tarayıcı ya da başka bir cihaz dene.",
  card: {
    collection: "Koleksiyon",
    chain: "Zincir",
    token: "Token",
  },
  you: "Sen",
};
