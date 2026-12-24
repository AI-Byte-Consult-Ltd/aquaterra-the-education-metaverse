import type { VoteStrings } from "./voteStrings";

const n = (v: number) => v.toLocaleString("en");

export const tr: VoteStrings = {
  title: "Sakinler oyluyor", question: "Bu AquaTerra'ya gelsin mi?", rule: "Bir sakin, bir oy. Çoğunluk evet derse yaparız.",
  yes: "Evet", no: "Hayır", later: "Sonra", until: (d) => `Oylamanın bitişi: ${d}`, by: (a) => `Fikir: ${a}`,
  thanks: "Oyun sayıldı. Teşekkürler!", tally: (y, a) => `${n(y)} evet · ${n(a)} hayır`,
  resultTitle: "Sakinler karar verdi", passed: "Çoğunluk evet dedi. Yapıyoruz.", failed: "Çoğunluk sağlanamadı, bu yüzden yapılmayacak.",
  pill: "Bir fikri oyla", close: "Kapat", all: "Tüm fikirler", signIn: "Oy vermek için giriş yap", open: "7 günlüğüne oylamaya sun", opened: "Sakinler artık oy verebilir.",
  vetoed: "Kurucu bu fikri veto etti.", vetoRule: "Kurucu bir fikri veto edebilir ve nedenini açıklamak zorundadır.", onlyVote: "Bir fikri yalnızca sakinlerin oyu kabul eder ya da reddeder.",
  veto: "Veto et", vetoPh: "Vetonun nedeni, herkes görür", vetoDone: "Fikir veto edildi.",
  errors: { founder: "Veto hakkı yalnızca Kurucu'dadır.", note: "Vetonun nedenini yaz.", session: "Lütfen tekrar giriş yap.", closed: "Bu oylama bitti.", voted: "Zaten oy verdin.", voting: "Oylama zaten açık.", council: "Oylamayı yalnızca Konsey üyeleri açar.", not_found: "Bu oylama artık yok.", network: "Bağlantı yok. Lütfen tekrar dene." },
};
