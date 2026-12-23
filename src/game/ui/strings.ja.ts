import type { UiStrings } from "./strings";

/*
 * Small texts that used to be written straight into pages and cards (My plots, invites, browser
 * notifications, plot view, Not found and a few buttons). Each language is one typed object.
 */

const n = (v: number) => v.toLocaleString("en");

export const ja: UiStrings = {
  network: "都市に接続できません。もう一度お試しください。",
  signIn: "サインイン",
  loading: "読み込み中…",
  profile: "プロフィール",
  myPlots: {
    title: "自分の区画",
    summary: (plots, districts, built, farms, works, piers) => `${districts}地区に${n(plots)}区画 · 建設済み${built} · 農場${farms} · 会社${works} · 桟橋${piers}`,
    allOnMap: "すべて地図で見る",
    search: "住所または地区",
    allDistricts: "すべての地区",
    filters: { all: "すべて", empty: "空き地", built: "建設済み", farm: "農場", works: "会社", pier: "桟橋" } as Record<string, string>,
    noLand: ["まだ土地を持っていません。", "世界地図", "を開いて区画を買いましょう。"] as [string, string, string],
    floors: (f) => `${f}階建て`,
    foundation: "基礎",
    cottage: "コテージ",
    access: { private: "非公開", public: "公開" } as Record<string, string>,
    onMap: "地図で見る",
    openPlot: "区画を開く",
    noMatch: "一致する区画はありません。",
  },
  invite: {
    title: "ご近所さんを招く",
    viaPlay: (handle, gift, reward) => `友達にAquaTerraを紹介しましょう。友達が登録して@${handle}と入力すると、すぐに${n(gift)} Tideを受け取れます。友達が最初の購入をすると、あなたに${n(reward)} Tideが入ります。`,
    viaLink: (gift, reward) => `あなたのリンクから参加した友達は、すぐに${n(gift)} Tideを受け取れます。友達が最初の購入をすると、あなたに${n(reward)} Tideが入ります。`,
    copy: "招待をコピー",
    copied: "コピーしました",
    share: "シェア",
    shareText: (handle, gift) => `生きたシミュレーション世界「AquaTerra World」で一緒に遊びませんか。アプリを入れて登録し、ウォレット → ご近所さんを招く で@${handle}と入力すると、${n(gift)} Tideが追加でもらえます。`,
    shareLink: (gift) => `生きたシミュレーション世界「AquaTerra World」で一緒に遊びませんか。このリンクから登録すると${n(gift)} Tideが追加でもらえます:`,
    placeholder: "招待した友達の@名前",
    getGift: "ギフトを受け取る",
    gift: (v) => `ウェルカムギフト: +${n(v)} Tide`,
    invitedBy: (who) => `招待した人: ${who}`,
    stats: (joined, settled, earned) => `招待で参加: ${n(joined)} · 定住: ${n(settled)} · 獲得: ${n(earned)} Tide`,
    youWereInvited: (who) => ` · 招待した人: ${who}`,
    errors: {
      not_found: "この名前の住民はいません。",
      self: "それは自分の名前です。",
      already: "招待した友達はすでに登録済みです。",
      too_late: "友達を登録できるのは、世界に来て最初の数日間だけです。",
      full: "この友達は招待の上限に達しています。",
      disabled: "招待は現在停止中です。",
    } as Record<string, string>,
  },
  webPush: {
    title: "最新情報を受け取る",
    body: "Tideボーナスの開始、星のキャラバンの到着、嵐の接近を通知でお知らせします。",
    turnOn: "オンにする",
    notNow: "今はしない",
    close: "閉じる",
    on: "通知はオンです。Tideボーナス、星のキャラバン、嵐をお知らせします。",
  },
  plot: {
    workers: "働き手",
    lives: (people) => `ここに${people}人が住み、所有者の会社や農場で働いています。`,
    company: "会社",
    buildPier: "桟橋を建てる",
    materials: "資材",
    storeCovers: (v) => `うち${n(v)} TIDE分は倉庫の資材でまかなえます。`,
    depot: "足りない分は建材デポから届き、価格に含まれています。",
    industry: "工業",
    workforce: "労働力と都市の注文",
    jobs: (workers, jobs, pct) => `仕事${jobs}件中${workers}件が充足 · 生産${pct}%`,
    moreHomes: "。家が増えると働き手も増えます。",
    demolish: (pct) => `取り壊すと資材の${pct}%が倉庫に戻ります。`,
  },
  firstResident: {
    label: "最初の住民",
    about: "AquaTerraに最初に定住した一人です。最初のTide購入で、区画に置けるNICSビーコンをプレゼントします。",
    buyNote: "最初の住民へのギフト: 最初のTide購入で、区画に置けるNICSビーコンも付いてきます(1人1回)。",
  },
  promoTitle: (pct) => `Tideボーナス: +${pct}%`,
  promoToast: (pct, from, to) => `すべてのTideパックに${pct}%増量(${from} → ${to})。期間限定です。`,
  promoGet: "Tideを手に入れる",
  promo: (pct, ends) => `すべてのTideパックが${pct}%増量され、購入と同時にウォレットに入ります。終了まで${ends}。`,
  planet: { loading: "惑星を読み込んでいます…", none: "この番号の惑星はありません。" },
  notFound: { text: "ページが見つかりません", home: "ホームに戻る" },
  state: { ideas: "NICSへのアイデア", rich: "資産ランキング", ideasTitle: "住民のアイデア。", ideasBody: "NICS AIが住民のアイデアを集めて評議会に届けます。評議会のメンバーが開発に採用するか、見送るかを決めます。" },
};
