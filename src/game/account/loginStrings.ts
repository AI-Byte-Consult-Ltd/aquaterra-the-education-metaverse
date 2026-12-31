/** What a newcomer gets, and the way out of a browser built into another app. Short, so all languages stay in one file. */
import type { Language } from "@/i18n/translations";

export interface LoginStrings {
  perksTitle: string;
  /** All true from the first minute: the welcome Tide, the plot NICS AI picks (firstday), the first field. */
  perks: [string, string, string];
  inAppText: string;
  inAppOpen: string;
  inAppHow: string;
  orGoogle: string;
}

const en: LoginStrings = {
  perksTitle: "Your start in the world",
  perks: ["1,000 Tide for your first land", "A plot picked for you by NICS AI", "Your first field right away"],
  inAppText: "Signing in works best in your own browser.",
  inAppOpen: "Open in browser",
  inAppHow: "Nothing happened? Tap ⋯ at the top and choose “Open in browser”.",
  orGoogle: "or try Google here",
};

const all: Partial<Record<Language, LoginStrings>> = {
  en,
  vi: {
    perksTitle: "Khởi đầu của bạn",
    perks: ["1.000 Tide cho mảnh đất đầu tiên", "NICS AI chọn sẵn một lô đất cho bạn", "Có ngay cánh đồng đầu tiên"],
    inAppText: "Đăng nhập dễ nhất trong trình duyệt của bạn.",
    inAppOpen: "Mở trong trình duyệt",
    inAppHow: "Không thấy gì? Chạm ⋯ ở trên cùng rồi chọn “Mở trong trình duyệt”.",
    orGoogle: "hoặc thử Google tại đây",
  },
  zh: {
    perksTitle: "你的起點",
    perks: ["1,000 Tide 買你的第一塊地", "NICS AI 為你挑選一塊地", "馬上擁有第一塊田"],
    inAppText: "用你自己的瀏覽器登入最順利。",
    inAppOpen: "在瀏覽器中開啟",
    inAppHow: "沒有反應？點上方的 ⋯，選擇「在瀏覽器中開啟」。",
    orGoogle: "或在這裡試試 Google",
  },
  id: {
    perksTitle: "Awalmu di dunia ini",
    perks: ["1.000 Tide untuk tanah pertamamu", "Petak tanah pilihan NICS AI untukmu", "Ladang pertamamu langsung siap"],
    inAppText: "Masuk paling lancar lewat browser kamu sendiri.",
    inAppOpen: "Buka di browser",
    inAppHow: "Tidak terjadi apa-apa? Ketuk ⋯ di atas lalu pilih “Buka di browser”.",
    orGoogle: "atau coba Google di sini",
  },
  fr: {
    perksTitle: "Votre départ dans le monde",
    perks: ["1 000 Tide pour votre première terre", "Un terrain choisi pour vous par NICS AI", "Votre premier champ tout de suite"],
    inAppText: "La connexion marche mieux dans votre navigateur.",
    inAppOpen: "Ouvrir dans le navigateur",
    inAppHow: "Rien ne se passe ? Touchez ⋯ en haut, puis « Ouvrir dans le navigateur ».",
    orGoogle: "ou essayez Google ici",
  },
  de: {
    perksTitle: "Dein Start in der Welt",
    perks: ["1.000 Tide für dein erstes Land", "Ein Grundstück, das NICS AI für dich aussucht", "Dein erstes Feld sofort"],
    inAppText: "Die Anmeldung klappt am besten in deinem eigenen Browser.",
    inAppOpen: "Im Browser öffnen",
    inAppHow: "Nichts passiert? Tippe oben auf ⋯ und wähle „Im Browser öffnen“.",
    orGoogle: "oder versuche Google hier",
  },
  it: {
    perksTitle: "Il tuo inizio nel mondo",
    perks: ["1.000 Tide per la tua prima terra", "Un lotto scelto per te da NICS AI", "Subito il tuo primo campo"],
    inAppText: "L'accesso funziona meglio nel tuo browser.",
    inAppOpen: "Apri nel browser",
    inAppHow: "Non succede nulla? Tocca ⋯ in alto e scegli “Apri nel browser”.",
    orGoogle: "oppure prova Google qui",
  },
  es: {
    perksTitle: "Tu comienzo en el mundo",
    perks: ["1.000 Tide para tu primera tierra", "Una parcela que NICS AI elige para ti", "Tu primer campo al momento"],
    inAppText: "El acceso funciona mejor en tu propio navegador.",
    inAppOpen: "Abrir en el navegador",
    inAppHow: "¿No pasa nada? Toca ⋯ arriba y elige «Abrir en el navegador».",
    orGoogle: "o prueba Google aquí",
  },
  pt: {
    perksTitle: "Seu começo no mundo",
    perks: ["1.000 Tide para sua primeira terra", "Um lote escolhido para você pela NICS AI", "Seu primeiro campo na hora"],
    inAppText: "Entrar funciona melhor no seu próprio navegador.",
    inAppOpen: "Abrir no navegador",
    inAppHow: "Nada aconteceu? Toque em ⋯ no topo e escolha “Abrir no navegador”.",
    orGoogle: "ou tente o Google aqui",
  },
  ja: {
    perksTitle: "この世界での第一歩",
    perks: ["最初の土地のための 1,000 Tide", "NICS AI があなたに選ぶ区画", "最初の畑をすぐに"],
    inAppText: "サインインはお使いのブラウザが最もスムーズです。",
    inAppOpen: "ブラウザで開く",
    inAppHow: "何も起きない場合は、上の ⋯ から「ブラウザで開く」を選んでください。",
    orGoogle: "またはここで Google を試す",
  },
  ko: {
    perksTitle: "이 세계에서의 첫걸음",
    perks: ["첫 땅을 위한 1,000 Tide", "NICS AI가 골라 주는 토지", "바로 시작하는 첫 밭"],
    inAppText: "평소 쓰는 브라우저에서 로그인이 가장 잘 됩니다.",
    inAppOpen: "브라우저에서 열기",
    inAppHow: "반응이 없나요? 위쪽 ⋯ 을 누르고 “브라우저에서 열기”를 선택하세요.",
    orGoogle: "또는 여기서 Google 사용",
  },
  tr: {
    perksTitle: "Dünyadaki başlangıcın",
    perks: ["İlk toprağın için 1.000 Tide", "NICS AI'nin senin için seçtiği bir arsa", "İlk tarlan hemen hazır"],
    inAppText: "Giriş en iyi kendi tarayıcında çalışır.",
    inAppOpen: "Tarayıcıda aç",
    inAppHow: "Bir şey olmadı mı? Üstteki ⋯ simgesine dokun ve “Tarayıcıda aç”ı seç.",
    orGoogle: "ya da burada Google'ı dene",
  },
  th: {
    perksTitle: "จุดเริ่มต้นของคุณ",
    perks: ["1,000 Tide สำหรับที่ดินผืนแรก", "ที่ดินที่ NICS AI เลือกให้คุณ", "แปลงปลูกแรกเริ่มได้ทันที"],
    inAppText: "เข้าสู่ระบบได้ดีที่สุดในเบราว์เซอร์ของคุณเอง",
    inAppOpen: "เปิดในเบราว์เซอร์",
    inAppHow: "ไม่มีอะไรเกิดขึ้น? แตะ ⋯ ด้านบนแล้วเลือก “เปิดในเบราว์เซอร์”",
    orGoogle: "หรือลอง Google ที่นี่",
  },
  ar: {
    perksTitle: "بدايتك في هذا العالم",
    perks: ["1,000 Tide لأرضك الأولى", "قطعة أرض يختارها لك NICS AI", "حقلك الأول فورًا"],
    inAppText: "يعمل تسجيل الدخول بأفضل شكل في متصفحك.",
    inAppOpen: "افتح في المتصفح",
    inAppHow: "لم يحدث شيء؟ اضغط ⋯ في الأعلى واختر «افتح في المتصفح».",
    orGoogle: "أو جرّب Google هنا",
  },
  bg: {
    perksTitle: "Твоето начало в света",
    perks: ["1 000 Tide за първата ти земя", "Парцел, избран за теб от NICS AI", "Първата ти нива веднага"],
    inAppText: "Входът работи най-добре в твоя браузър.",
    inAppOpen: "Отвори в браузъра",
    inAppHow: "Нищо не става? Докосни ⋯ горе и избери „Отвори в браузъра“.",
    orGoogle: "или опитай Google тук",
  },
};

export const loginStrings = (lang: Language): LoginStrings => all[lang] ?? en;
