import type { DeleteStrings } from "./deleteStrings";

/* Texts of the Delete account page (src/pages/DeleteAccount.tsx). The confirm word stays DELETE in every language. */

const MAIL = "info@aibyteconsult.com";

export const tr: DeleteStrings = {
  back: "AquaTerra World",
  title: "AquaTerra World hesabını sil",
  intro: "AquaTerra World, AI Byte Consult Ltd. Hesabını burada, uygulamada ya da herhangi bir tarayıcıda silebilirsin. Silme hemen gerçekleşir ve geri alınamaz.",
  deletedTitle: "Hemen silinenler",
  deleted: [
    "E-posta adresin, giriş kodların ve oturumların.",
    "Vatandaş adın, @handle adın ve avatarın.",
    "Bağlı kripto cüzdan adreslerin.",
    "NICS AI ile konuşmaların ve verdiğin onay, fikirlerin ve fikirlere desteğin.",
    "Bildirimlerin, çevrimiçi durumun ve haritadaki konumun.",
  ],
  keptTitle: "Kalanlar",
  kept: [
    "İnşa ettiklerin dünyada kalır (arazi, binalar, çiftlikler, yollar, Tide): kimsenin giriş yapamayacağı ve seninle bağlantısı olmayan anonim bir \"eski sakin\" kaydına geçer.",
    "Ödeme ve Tide defteri kayıtları (tutar, zaman, ödeme referansı), muhasebe yasasının gerektirdiği şekilde ve dolandırıcılığı önlemek için e-postan olmadan saklanır. Revolut, Microsoft ve Google kendi ödeme kayıtlarını kendi politikalarına göre saklar.",
  ],
  again: "Daha sonra aynı e-postayla tekrar giriş yaparsan yeni ve boş bir hesapla başlarsın. Silinen hesabın Tide'ı ve arazisi geri getirilemez.",
  errSession: "Oturumun sona erdi. Lütfen tekrar giriş yap.",
  errFounder: `Kurucu hesabı buradan silinemez. Şu adrese yaz: ${MAIL}.`,
  errOther: `Bir şeyler ters gitti. Tekrar dene ya da şu adrese yaz: ${MAIL}.`,
  done: "Hesabın silindi.",
  home: "AquaTerra World'e dön",
  signInFirst: "Sen olduğunu doğrulamak için önce hesabın e-postasıyla giriş yap. Tek kullanımlık bir kod göndeririz.",
  signIn: "Silmek için giriş yap",
  noAccess: `O e-postaya artık erişimin yok mu? ${MAIL} adresine yaz, yardımcı olalım.`,
  signedAs: "Giriş yapılan hesap:",
  typeTo: ["Onaylamak için", "yaz."] as [string, string],
  button: "Hesabımı sil",
  more: ["Daha fazlası:", "gizlilik politikası", "."] as [string, string, string],
};
