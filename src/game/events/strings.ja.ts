import type { NewsStrings } from "./strings";

const span = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return d ? `${d}日${h}時間` : h ? `${h}時間${m}分` : `${m}分`;
};

export const ja: NewsStrings = {
  span,
  title: "マーケットニュース",
  short: "マーケットニュース",
  intro:
    "世界は生きていて、価格も動きます。干ばつ、嵐、鉱脈の発見、建設ブームが、関連する品のリザーブ価格を1~3日間動かします。リザーブへの売却、交易路、貨物契約、建材デポ、すべてに影響します。高騰したら売り、下落したら待ちましょう。",
  now: "現在のニュース",
  quiet: "市場は静かです。日付が変わると新しい出来事が起こるかもしれません。",
  past: "最近",
  ends: (s) => `終了まで${s}`,
  nextDay: (s) => `次のニュースまで${s}`,
  pct: (p: number) => `${p > 0 ? "+" : ""}${p}%`,
  goods: "現在の価格",
  failed: "都市に接続できません。もう一度お試しください。",
  kind: {
    drought: { emoji: "🌵", title: "干ばつ", text: "南部一帯の畑が乾き、果物、野菜、穀物が不足しています。" },
    bumper: { emoji: "🌾", title: "大豊作", text: "納屋があふれ、果物、野菜、穀物が安くなっています。" },
    stormsea: { emoji: "🌊", title: "嵐で船が出られません", text: "海が荒れ、魚、ムール貝、エビが品薄です。" },
    calmsea: { emoji: "🐟", title: "凪の海、満杯の網", text: "凪が続き大漁です。海産物が安くなっています。" },
    boom: { emoji: "🏗️", title: "建設ブーム", text: "至るところにクレーン。レンガ、コンクリート、鋼鉄、ガラス、建材の需要が高まっています。" },
    orestrike: { emoji: "⛏️", title: "鉱脈発見", text: "丘に豊かな新鉱脈。鉄、銅、石が豊富です。" },
    goldrush: { emoji: "🪙", title: "ゴールドラッシュ", text: "今日は誰もが金を求めています。" },
    oilglut: { emoji: "🛢️", title: "石油の供給過剰", text: "タンクは満杯。石油が安くなっています。" },
    festival: { emoji: "🌷", title: "花祭り", text: "街中の通りが飾られ、花が高く売れます。" },
    frost: { emoji: "❄️", title: "農園に霜", text: "冷え込んだ夜が茶とコーヒーに打撃を与えました。" },
    techfair: { emoji: "🤖", title: "テクノロジーフェア", text: "クラフト品が街の話題です。" },
    timber: { emoji: "🪵", title: "木材の供給過剰", text: "木材、粘土、砂が市場にあふれています。" },
  } as Record<string, { emoji: string; title: string; text: string }>,
};
