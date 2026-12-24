import type { TourStrings } from "./strings";

export const tr: TourStrings = {
  label: "Tur",
  stepOf: (i: number, n: number) => `${i} / ${n}`,
  next: "İleri",
  back: "Geri",
  skip: "Turu atla",
  done: "Keşfe başla",
  close: "Turu kapat",
  steps: {
    drop: {
      title: "Bu ışıldayan damla sensin",
      body: "Ev semtindesin. Nereye gidersen git damla seninle gelir. Kendini bulmak için istediğin zaman sol alttaki düğmeye dokun.",
      action: "Bana göster",
    },
    plot: {
      title: "Her toprak parçası bir arsadır",
      body: "Kara ve su, her birinin kendi adresi olan arsalara bölünmüştür. Boyutunu, iklimini, manzarasını ve fiyatını görmek için bir arsaya dokun. Adresi yukarıdan ara.",
    },
    buy: {
      title: "Tide ile arazi al",
      body: (balance: string | null) =>
        `${balance ? `Sende ${balance} TIDE var. ` : ""}Bulunduğun semtte boş bir arsa alabilirsin: ona, sonra Satın al'a dokun. Arazin her gün Tide kazandırır; cüzdanından topla.`,
      action: "Cüzdanı aç",
    },
    build: {
      title: "Arsana inşa et",
      body: "Sahip olduğun bir arsaya dokun ve Arsayı aç'a bas. Temelle başla, sonra 10, 30 ve 60 kata çık. İzin ücreti hazineye gider; yüksek binalar daha çok kazandırır.",
    },
    travel: {
      title: "Dünyayı gez",
      body: "Başka yerde arazi almak için oraya git. Bir istasyona, limana ya da havalimanına dokun; araba, tren, feribot ya da uçak seç. Yol parası Tide ile ödenir, yolculuk vergisi hazineye gider.",
    },
    goal: {
      title: "Hedefin: Terra Incognita'ya ulaşmak",
      body: "Uzak batıda, boğazın ötesinde, sisin altında haritası çıkarılmamış topraklar var. Yerleşimci'den İnşaatçı'ya büyü: arazi al, inşa et ve bütün şehrin boğaza köprü kurmasına yardım et. Kıyılarına ilk kaşifler ad verecek.",
      action: "Köprüyü gör",
    },
  },
};
