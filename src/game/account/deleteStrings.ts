/* Texts of the Delete account page (src/pages/DeleteAccount.tsx). The confirm word stays DELETE in every language. */
import type { Language } from "@/i18n/translations";
import { bg } from "./deleteStrings.bg";
import { it } from "./deleteStrings.it";
import { es } from "./deleteStrings.es";
import { pt } from "./deleteStrings.pt";
import { ja } from "./deleteStrings.ja";
import { ko } from "./deleteStrings.ko";
import { de } from "./deleteStrings.de";
import { ar } from "./deleteStrings.ar";
import { th } from "./deleteStrings.th";
import { tr } from "./deleteStrings.tr";

const MAIL = "info@aibyteconsult.com";

const en = {
  back: "AquaTerra World",
  title: "Delete your AquaTerra World account",
  intro: "AquaTerra World by AI Byte Consult Ltd. You can delete your account here, in the app or in any browser. Deletion happens at once and cannot be undone.",
  deletedTitle: "Deleted at once",
  deleted: [
    "Your email address, sign-in codes and sessions.",
    "Your citizen name, @handle and avatar.",
    "Linked crypto wallet addresses.",
    "Your conversations with NICS AI and your consent, your ideas and your support for ideas.",
    "Your notices, presence and position on the map.",
  ],
  keptTitle: "What stays",
  kept: [
    "What you built stays in the world (land, buildings, farms, roads, Tide): it passes to an anonymous \"former resident\" record that nobody can sign in to and that has no link to you.",
    "Payment and Tide ledger records (amount, time, payment reference) are kept without your email, as accounting law requires and to prevent fraud. Revolut, Microsoft and Google keep their own payment records under their own policies.",
  ],
  again: "If you sign in again later with the same email, you start a new, empty account. Tide and land of the deleted account cannot be restored.",
  errSession: "Your session has ended. Please sign in again.",
  errFounder: `The Founder account cannot be deleted here. Write to ${MAIL}.`,
  errOther: `Something went wrong. Please try again, or write to ${MAIL}.`,
  done: "Your account has been deleted.",
  home: "Back to AquaTerra World",
  signInFirst: "To confirm it is you, sign in with the email of the account first. We send a one-time code.",
  signIn: "Sign in to delete",
  noAccess: `No access to that email any more? Write to ${MAIL} and we will help.`,
  signedAs: "Signed in as",
  typeTo: ["Type", "to confirm."] as [string, string],
  button: "Delete my account",
  more: ["More in our", "privacy policy", "."] as [string, string, string],
};
export type DeleteStrings = typeof en;

const vi: DeleteStrings = {
  back: "AquaTerra World",
  title: "Xóa tài khoản AquaTerra World",
  intro: "AquaTerra World của AI Byte Consult Ltd. Bạn có thể xóa tài khoản tại đây, trong ứng dụng hoặc trên bất kỳ trình duyệt nào. Việc xóa diễn ra ngay lập tức và không thể hoàn tác.",
  deletedTitle: "Bị xóa ngay",
  deleted: [
    "Địa chỉ email, mã đăng nhập và phiên đăng nhập.",
    "Tên công dân, @tên và ảnh đại diện.",
    "Địa chỉ ví tiền mã hóa đã liên kết.",
    "Các cuộc trò chuyện với NICS AI và sự đồng ý của bạn, ý tưởng và lượt ủng hộ ý tưởng.",
    "Thông báo, trạng thái trực tuyến và vị trí trên bản đồ.",
  ],
  keptTitle: "Những gì còn lại",
  kept: [
    "Những gì bạn xây vẫn ở lại thế giới (đất, công trình, trang trại, đường, Tide): chúng chuyển sang một hồ sơ \"cư dân cũ\" ẩn danh, không ai đăng nhập được và không liên quan đến bạn.",
    "Hồ sơ thanh toán và sổ Tide (số tiền, thời gian, mã thanh toán) được giữ lại không kèm email, theo yêu cầu của luật kế toán và để chống gian lận. Revolut, Microsoft và Google giữ hồ sơ thanh toán riêng theo chính sách của họ.",
  ],
  again: "Nếu sau này bạn đăng nhập lại bằng cùng email, bạn sẽ bắt đầu một tài khoản mới, trống. Tide và đất của tài khoản đã xóa không thể khôi phục.",
  errSession: "Phiên đăng nhập đã hết. Vui lòng đăng nhập lại.",
  errFounder: `Không thể xóa tài khoản Nhà sáng lập tại đây. Hãy viết tới ${MAIL}.`,
  errOther: `Đã có lỗi. Vui lòng thử lại hoặc viết tới ${MAIL}.`,
  done: "Tài khoản của bạn đã bị xóa.",
  home: "Về AquaTerra World",
  signInFirst: "Để xác nhận đó là bạn, trước tiên hãy đăng nhập bằng email của tài khoản. Chúng tôi gửi một mã dùng một lần.",
  signIn: "Đăng nhập để xóa",
  noAccess: `Không còn truy cập được email đó? Hãy viết tới ${MAIL}, chúng tôi sẽ giúp.`,
  signedAs: "Đã đăng nhập với",
  typeTo: ["Gõ", "để xác nhận."],
  button: "Xóa tài khoản của tôi",
  more: ["Xem thêm trong", "chính sách quyền riêng tư", "."],
};

const zh: DeleteStrings = {
  back: "AquaTerra World",
  title: "刪除你的 AquaTerra World 帳號",
  intro: "AquaTerra World 由 AI Byte Consult Ltd 提供。你可以在這裡、在 App 內或任何瀏覽器中刪除帳號。刪除會立即生效，無法復原。",
  deletedTitle: "立即刪除",
  deleted: [
    "你的電子郵件地址、登入碼與登入工作階段。",
    "你的公民名稱、@名稱與頭像。",
    "已連結的加密錢包地址。",
    "你與 NICS AI 的對話和你的同意、你的點子與你對點子的支持。",
    "你的通知、在線狀態與地圖上的位置。",
  ],
  keptTitle: "會保留的內容",
  kept: [
    "你建造的東西會留在世界中（土地、建築、農場、道路、Tide）：它們轉給一個匿名的「前居民」紀錄，沒有人能登入，也與你沒有任何關聯。",
    "付款與 Tide 帳本紀錄（金額、時間、付款編號）會在去除電子郵件後保留，這是會計法規的要求，也用於防止詐騙。Revolut、Microsoft 和 Google 依各自政策保存自己的付款紀錄。",
  ],
  again: "如果之後你用同一個電子郵件再次登入，會開始一個全新的空帳號。已刪除帳號的 Tide 和土地無法恢復。",
  errSession: "你的登入已過期，請重新登入。",
  errFounder: `創辦人帳號無法在這裡刪除。請寫信到 ${MAIL}。`,
  errOther: `出了點問題。請再試一次，或寫信到 ${MAIL}。`,
  done: "你的帳號已刪除。",
  home: "回到 AquaTerra World",
  signInFirst: "為了確認是你本人，請先用該帳號的電子郵件登入。我們會寄送一次性驗證碼。",
  signIn: "登入後刪除",
  noAccess: `無法再使用那個電子郵件？請寫信到 ${MAIL}，我們會協助你。`,
  signedAs: "目前登入：",
  typeTo: ["輸入", "以確認。"],
  button: "刪除我的帳號",
  more: ["詳情請見我們的", "隱私權政策", "。"],
};

const id: DeleteStrings = {
  back: "AquaTerra World",
  title: "Hapus akun AquaTerra World-mu",
  intro: "AquaTerra World oleh AI Byte Consult Ltd. Kamu bisa menghapus akun di sini, di aplikasi, atau di browser mana pun. Penghapusan terjadi seketika dan tidak bisa dibatalkan.",
  deletedTitle: "Langsung dihapus",
  deleted: [
    "Alamat email, kode masuk, dan sesimu.",
    "Nama warga, @nama, dan avatarmu.",
    "Alamat dompet kripto yang tertaut.",
    "Percakapanmu dengan NICS AI dan persetujuanmu, idemu, dan dukunganmu untuk ide.",
    "Pemberitahuan, status kehadiran, dan posisimu di peta.",
  ],
  keptTitle: "Yang tetap ada",
  kept: [
    "Apa yang kamu bangun tetap ada di dunia (tanah, bangunan, ladang, jalan, Tide): semuanya beralih ke catatan \"mantan warga\" anonim yang tidak bisa dimasuki siapa pun dan tidak terhubung denganmu.",
    "Catatan pembayaran dan buku besar Tide (jumlah, waktu, referensi pembayaran) disimpan tanpa emailmu, sesuai hukum akuntansi dan untuk mencegah penipuan. Revolut, Microsoft, dan Google menyimpan catatan pembayaran mereka sendiri sesuai kebijakan masing-masing.",
  ],
  again: "Jika nanti kamu masuk lagi dengan email yang sama, kamu memulai akun baru yang kosong. Tide dan tanah dari akun yang dihapus tidak bisa dipulihkan.",
  errSession: "Sesimu telah berakhir. Silakan masuk lagi.",
  errFounder: `Akun Pendiri tidak bisa dihapus di sini. Tulis ke ${MAIL}.`,
  errOther: `Terjadi kesalahan. Coba lagi, atau tulis ke ${MAIL}.`,
  done: "Akunmu telah dihapus.",
  home: "Kembali ke AquaTerra World",
  signInFirst: "Untuk memastikan ini kamu, masuk dulu dengan email akun tersebut. Kami mengirim kode sekali pakai.",
  signIn: "Masuk untuk menghapus",
  noAccess: `Tidak bisa lagi mengakses email itu? Tulis ke ${MAIL} dan kami akan membantu.`,
  signedAs: "Masuk sebagai",
  typeTo: ["Ketik", "untuk mengonfirmasi."],
  button: "Hapus akunku",
  more: ["Selengkapnya di", "kebijakan privasi", " kami."],
};

const fr: DeleteStrings = {
  back: "AquaTerra World",
  title: "Supprimer votre compte AquaTerra World",
  intro: "AquaTerra World par AI Byte Consult Ltd. Vous pouvez supprimer votre compte ici, dans l'appli ou dans n'importe quel navigateur. La suppression est immédiate et irréversible.",
  deletedTitle: "Supprimé immédiatement",
  deleted: [
    "Votre adresse e-mail, vos codes de connexion et vos sessions.",
    "Votre nom de citoyen, votre @pseudo et votre avatar.",
    "Les adresses de portefeuilles crypto liées.",
    "Vos conversations avec NICS AI et votre consentement, vos idées et votre soutien aux idées.",
    "Vos notifications, votre présence et votre position sur la carte.",
  ],
  keptTitle: "Ce qui reste",
  kept: [
    "Ce que vous avez construit reste dans le monde (terrains, bâtiments, fermes, routes, Tide) : tout passe à un profil anonyme « ancien résident » auquel personne ne peut se connecter et qui n'a aucun lien avec vous.",
    "Les enregistrements de paiement et du registre Tide (montant, date, référence de paiement) sont conservés sans votre e-mail, comme l'exige la loi comptable et pour prévenir la fraude. Revolut, Microsoft et Google conservent leurs propres enregistrements selon leurs propres politiques.",
  ],
  again: "Si vous vous reconnectez plus tard avec le même e-mail, vous commencez un nouveau compte vide. Les Tide et terrains du compte supprimé ne peuvent pas être restaurés.",
  errSession: "Votre session a expiré. Veuillez vous reconnecter.",
  errFounder: `Le compte du Fondateur ne peut pas être supprimé ici. Écrivez à ${MAIL}.`,
  errOther: `Une erreur s'est produite. Réessayez ou écrivez à ${MAIL}.`,
  done: "Votre compte a été supprimé.",
  home: "Retour à AquaTerra World",
  signInFirst: "Pour confirmer que c'est bien vous, connectez-vous d'abord avec l'e-mail du compte. Nous envoyons un code à usage unique.",
  signIn: "Se connecter pour supprimer",
  noAccess: `Vous n'avez plus accès à cet e-mail ? Écrivez à ${MAIL} et nous vous aiderons.`,
  signedAs: "Connecté en tant que",
  typeTo: ["Tapez", "pour confirmer."],
  button: "Supprimer mon compte",
  more: ["Plus d'informations dans notre", "politique de confidentialité", "."],
};

const registry: Partial<Record<Language, DeleteStrings>> = { en, vi, zh, id, fr, bg, it, de, ar, es, pt, ja, ko, th, tr };
export const deleteStrings = (lang: Language): DeleteStrings => registry[lang] ?? en;
