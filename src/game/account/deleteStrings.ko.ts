import type { DeleteStrings } from "./deleteStrings";

/* Texts of the Delete account page (src/pages/DeleteAccount.tsx). The confirm word stays DELETE in every language. */

const MAIL = "info@aibyteconsult.com";

export const ko: DeleteStrings = {
  back: "AquaTerra World",
  title: "AquaTerra World 계정 삭제",
  intro: "AquaTerra World(AI Byte Consult Ltd). 앱이나 브라우저에서 이 페이지를 통해 계정을 삭제할 수 있습니다. 삭제는 즉시 이루어지며 되돌릴 수 없습니다.",
  deletedTitle: "즉시 삭제되는 항목",
  deleted: ["이메일 주소, 로그인 코드, 세션.", "시민 이름, @핸들, 아바타.", "연결된 암호화폐 지갑 주소.", "NICS AI와의 대화와 동의, 작성한 아이디어와 아이디어 지지 내역.", "알림, 접속 상태, 지도상의 위치."],
  keptTitle: "남는 항목",
  kept: ["직접 만든 것(토지, 건물, 농장, 도로, Tide)은 세계에 남습니다. 아무도 로그인할 수 없고 회원님과 연결되지 않는 익명의 \"이전 주민\" 기록으로 옮겨집니다.", "결제 및 Tide 원장 기록(금액, 시간, 결제 번호)은 회계법에 따라, 그리고 부정 사용 방지를 위해 이메일 없이 보관됩니다. Revolut, Microsoft, Google은 각자의 정책에 따라 결제 기록을 보관합니다."],
  again: "나중에 같은 이메일로 다시 로그인하면 비어 있는 새 계정으로 시작합니다. 삭제한 계정의 Tide와 토지는 복구할 수 없습니다.",
  errSession: "세션이 종료되었습니다. 다시 로그인하세요.",
  errFounder: `창립자 계정은 여기에서 삭제할 수 없습니다. ${MAIL}(으)로 문의하세요.`,
  errOther: `문제가 발생했습니다. 다시 시도하거나 ${MAIL}(으)로 문의하세요.`,
  done: "계정이 삭제되었습니다.",
  home: "AquaTerra World로 돌아가기",
  signInFirst: "본인 확인을 위해 먼저 계정 이메일로 로그인하세요. 일회용 코드를 보내 드립니다.",
  signIn: "로그인하고 삭제하기",
  noAccess: `해당 이메일을 더 이상 사용할 수 없나요? ${MAIL}(으)로 연락하시면 도와드리겠습니다.`,
  signedAs: "로그인 계정:",
  typeTo: ["확인하려면", "를 입력하세요."] as [string, string],
  button: "내 계정 삭제",
  more: ["자세한 내용은", "개인정보 처리방침", "을 참고하세요."] as [string, string, string],
};
