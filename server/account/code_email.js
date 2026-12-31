// The sign-in code email in the language of the player. n8n "[62 PUBLIC] AquaTerra Account".
// NOT applied to production from here. To apply (then publish, and sign in once by email to check):
//  1. Validate Account: add  lang: String(b.lang || '').slice(0, 2)  to the returned json. The site sends lang since this change.
//  2. Add a Code node "Code Email Text" between "Code Issued?" (true) and "Send Code Email", with this file as its code
//     and these last two lines instead of the export:
//       const e = codeEmail($('Validate Account').first().json.lang, $input.first().json.code);
//       return [{ json: { ...$input.first().json, subject: e.subject, html: e.html } }];
//  3. Send Code Email: subject = {{ $json.subject }}, html = {{ $json.html }}. toEmail stays as it is.
// The code stays first in the subject, so it is read from the notification without opening the email. Unknown language = English.
const TEXT = {
  en: ['is your AquaTerra code', 'Your code to enter AquaTerra World:', 'The code works for 15 minutes. If you did not ask to sign in, just delete this email.'],
  vi: ['là mã AquaTerra của bạn', 'Mã để vào AquaTerra World:', 'Mã có hiệu lực trong 15 phút. Nếu bạn không yêu cầu đăng nhập, hãy xóa email này.'],
  zh: ['是你的 AquaTerra 驗證碼', '進入 AquaTerra World 的驗證碼：', '驗證碼 15 分鐘內有效。如果你沒有要求登入，請直接刪除這封郵件。'],
  id: ['adalah kode AquaTerra kamu', 'Kode untuk masuk ke AquaTerra World:', 'Kode berlaku 15 menit. Jika kamu tidak meminta masuk, hapus saja email ini.'],
  fr: ['est votre code AquaTerra', 'Votre code pour entrer dans AquaTerra World :', 'Le code est valable 15 minutes. Si vous n’avez rien demandé, supprimez cet e-mail.'],
  de: ['ist dein AquaTerra-Code', 'Dein Code für AquaTerra World:', 'Der Code gilt 15 Minuten. Wenn du dich nicht anmelden wolltest, lösche diese E-Mail einfach.'],
  it: ['è il tuo codice AquaTerra', 'Il tuo codice per entrare in AquaTerra World:', 'Il codice vale 15 minuti. Se non hai chiesto di accedere, elimina questa email.'],
  es: ['es tu código de AquaTerra', 'Tu código para entrar en AquaTerra World:', 'El código vale 15 minutos. Si no pediste entrar, borra este correo.'],
  pt: ['é o seu código AquaTerra', 'Seu código para entrar no AquaTerra World:', 'O código vale por 15 minutos. Se você não pediu para entrar, apague este e-mail.'],
  ja: ['が AquaTerra の確認コードです', 'AquaTerra World に入るためのコード:', 'コードの有効期限は15分です。心当たりがない場合は、このメールを削除してください。'],
  ko: ['AquaTerra 인증 코드입니다', 'AquaTerra World 입장 코드:', '코드는 15분 동안 유효합니다. 로그인을 요청하지 않았다면 이 메일을 삭제하세요.'],
  tr: ['AquaTerra kodun', 'AquaTerra World giriş kodun:', 'Kod 15 dakika geçerlidir. Giriş istemediysen bu e-postayı silmen yeterli.'],
  th: ['คือรหัส AquaTerra ของคุณ', 'รหัสเข้าสู่ AquaTerra World:', 'รหัสใช้ได้ 15 นาที หากคุณไม่ได้ขอเข้าสู่ระบบ ให้ลบอีเมลนี้'],
  ar: ['هو رمز AquaTerra الخاص بك', 'رمزك لدخول AquaTerra World:', 'الرمز صالح لمدة 15 دقيقة. إذا لم تطلب تسجيل الدخول فاحذف هذه الرسالة.'],
  bg: ['е твоят код за AquaTerra', 'Твоят код за вход в AquaTerra World:', 'Кодът важи 15 минути. Ако не си искал вход, просто изтрий този имейл.'],
};
function codeEmail(lang, code) {
  const key = Object.prototype.hasOwnProperty.call(TEXT, lang) ? lang : 'en';
  const [subject, intro, note] = TEXT[key];
  return {
    subject: code + ' ' + subject,
    html: '<div dir="' + (key === 'ar' ? 'rtl' : 'ltr') + '" style="font-family:Arial,sans-serif"><p style="font-size:15px">' + intro
      + '</p><p dir="ltr" style="font-size:32px;font-weight:bold;letter-spacing:6px">' + code
      + '</p><p style="font-size:13px;color:#666">' + note + '</p></div>',
  };
}
export { codeEmail, TEXT };
