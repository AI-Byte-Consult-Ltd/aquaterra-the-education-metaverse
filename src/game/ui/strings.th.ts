import type { UiStrings } from "./strings";

/*
 * Small texts that used to be written straight into pages and cards (My plots, invites, browser
 * notifications, plot view, Not found and a few buttons). Each language is one typed object.
 */

const n = (v: number) => v.toLocaleString("en");

export const th: UiStrings = {
  network: "เชื่อมต่อกับเมืองไม่ได้ กรุณาลองอีกครั้ง",
  signIn: "เข้าสู่ระบบ",
  loading: "กำลังโหลด…",
  profile: "โปรไฟล์",
  myPlots: {
    title: "ที่ดินของฉัน",
    summary: (plots: number, districts: number, built: number, farms: number, works: number, piers: number): string =>
      `${n(plots)} แปลงใน ${districts} เขต · มีสิ่งก่อสร้าง ${built} · ฟาร์ม ${farms} · บริษัท ${works} · ท่าเรือ ${piers}`,
    allOnMap: "ทั้งหมดบนแผนที่",
    search: "ที่อยู่หรือเขต",
    allDistricts: "ทุกเขต",
    filters: { all: "ทั้งหมด", empty: "ที่ดินเปล่า", built: "มีสิ่งก่อสร้าง", farm: "ฟาร์ม", works: "บริษัท", pier: "ท่าเรือ" } as Record<string, string>,
    noLand: ["คุณยังไม่มีที่ดิน เปิด ", "แผนที่โลก", " แล้วซื้อที่ดินสักแปลง"] as [string, string, string],
    floors: (f: number): string => `${f} ชั้น`,
    foundation: "ฐานราก",
    cottage: "บ้านเดี่ยว",
    access: { private: "ส่วนตัว", public: "สาธารณะ" } as Record<string, string>,
    onMap: "บนแผนที่",
    openPlot: "เปิดที่ดิน",
    noMatch: "ไม่มีที่ดินที่ตรงกัน",
  },
  invite: {
    title: "ชวนเพื่อนบ้าน",
    viaPlay: (handle: string, gift: number, reward: number) => `แชร์ AquaTerra ให้เพื่อน เมื่อเพื่อนสมัครและระบุชื่อคุณ @${handle} เพื่อนได้ ${n(gift)} Tide ทันที เมื่อเพื่อนซื้อครั้งแรก คุณได้ ${n(reward)} Tide`,
    play: (b: number, bd: number, a: number, ad: number) => `ถ้าเพื่อนเล่นครบ ${bd} วัน (คนละวันกัน) เพื่อนจะได้เพิ่ม ${n(b)} ถ้าเพื่อนเล่น ${ad} วันในสองสัปดาห์แรกและมีที่ดิน คุณก็ได้ ${n(a)} ด้วย`,
    rules: (d: number) => `รางวัลจากการซื้อจะมาถึงหลังการซื้อ ${d} วัน Tide ของขวัญใช้จ่ายในโลกนี้เท่านั้น ส่งต่อให้คนอื่นไม่ได้`,
    viaLink: (gift: number, reward: number) => `เพื่อนที่เข้าร่วมด้วยลิงก์ของคุณได้ ${n(gift)} Tide ทันที เมื่อเพื่อนซื้อครั้งแรก คุณได้ ${n(reward)} Tide`,
    copy: "คัดลอกคำเชิญ",
    copied: "คัดลอกแล้ว",
    share: "แชร์",
    shareText: (handle: string, gift: number) => `มาอยู่ด้วยกันใน AquaTerra World โลกจำลองที่มีชีวิต ดาวน์โหลดแอป สมัคร แล้วระบุชื่อฉัน @${handle} ในกระเป๋า → ชวนเพื่อนบ้าน: คุณได้เพิ่ม ${n(gift)} Tide`,
    shareLink: (gift: number) => `มาอยู่ด้วยกันใน AquaTerra World โลกจำลองที่มีชีวิต สมัครด้วยลิงก์ของฉันแล้วรับเพิ่ม ${n(gift)} Tide:`,
    placeholder: "ใครชวนคุณมา @ชื่อ ของเพื่อน",
    getGift: "รับของขวัญ",
    gift: (v: number) => `ของขวัญต้อนรับ: +${n(v)} Tide`,
    invitedBy: (who: string) => `ชวนโดย ${who}`,
    stats: (joined: number, settled: number, earned: number) => `เข้าร่วมด้วยคำเชิญของคุณ: ${n(joined)} · ตั้งถิ่นฐานแล้ว: ${n(settled)} · ได้รับ: ${n(earned)} Tide`,
    youWereInvited: (who: string) => ` · คุณได้รับคำเชิญจาก ${who}`,
    errors: {
      not_found: "ไม่มีผู้อยู่อาศัยชื่อนี้",
      self: "นั่นเป็นชื่อของคุณเอง",
      already: "คุณระบุเพื่อนที่ชวนคุณไปแล้ว",
      too_late: "ระบุชื่อเพื่อนได้เฉพาะในวันแรก ๆ ของคุณในโลก",
      full: "เพื่อนคนนี้ชวนเพื่อนบ้านครบจำนวนสูงสุดแล้ว",
      disabled: "ตอนนี้หยุดรับคำเชิญชั่วคราว",
    } as Record<string, string>,
  },
  webPush: {
    title: "ไม่พลาดข่าว",
    body: "รับการแจ้งเตือนเมื่อโบนัส Tide เริ่ม คาราวานดวงดาวมาถึง หรือพายุเข้าชายฝั่ง",
    turnOn: "เปิด",
    notNow: "ไว้ก่อน",
    close: "ปิด",
    on: "เปิดการแจ้งเตือนแล้ว เราจะแจ้งเรื่องโบนัส Tide คาราวานดวงดาว และพายุ",
  },
  plot: {
    workers: "คนงาน",
    lives: (people: number): string => `มีคนอยู่ที่นี่ ${people} คน และทำงานในบริษัทและฟาร์มของเจ้าของ`,
    company: "บริษัท",
    buildPier: "สร้างท่าเรือ",
    materials: "วัสดุ",
    storeCovers: (v: number) => `คลังเก็บของคุณช่วยจ่ายส่วนนี้ ${n(v)} TIDE`,
    depot: "ส่วนที่ขาดมาจากคลังวัสดุก่อสร้างโดยรวมอยู่ในราคาแล้ว",
    industry: "อุตสาหกรรม",
    workforce: "แรงงานและคำสั่งซื้อของเมือง",
    jobs: (workers: number, jobs: number, pct: number) => `มีคนทำงาน ${workers} จาก ${jobs} ตำแหน่ง · กำลังผลิต ${pct}%`,
    moreHomes: " บ้านมากขึ้นนำคนงานมามากขึ้น",
    demolish: (pct: number) => `การรื้อคืนวัสดุ ${pct}% และเครื่องมือ 1 ถึง 12 ชิ้นเข้าคลังเก็บของคุณ`,
  },
  firstResident: {
    label: "ผู้อยู่อาศัยกลุ่มแรก",
    about: "หนึ่งในคนกลุ่มแรกที่ตั้งถิ่นฐานใน AquaTerra การซื้อ Tide ครั้งแรกของคุณมาพร้อมประภาคาร NICS สำหรับที่ดินของคุณเป็นของขวัญ",
    buyNote: "ของขวัญผู้อยู่อาศัยกลุ่มแรก: การซื้อ Tide ครั้งแรกของคุณมาพร้อมประภาคาร NICS สำหรับที่ดินของคุณด้วย (คนละหนึ่งครั้ง)",
  },
  promoTitle: (pct: number) => `โบนัส Tide: +${pct}%`,
  promoToast: (pct: number, from: string, to: string) => `ทุกแพ็ก Tide ได้ Tide เพิ่ม ${pct}% (${from} → ${to}) ในเวลาจำกัด`,
  promoGet: "รับ Tide",
  promo: (pct: number, ends: string) => `ทุกแพ็ก Tide ได้ Tide เพิ่ม ${pct}% เข้ากระเป๋าพร้อมการซื้อ สิ้นสุดในอีก ${ends}`,
  planet: { loading: "กำลังโหลดดาวเคราะห์…", none: "ไม่มีดาวเคราะห์หมายเลขนี้" },
  notFound: { text: "อุ๊ย! ไม่พบหน้านี้", home: "กลับหน้าแรก" },
  state: { ideas: "ไอเดียสำหรับ NICS", rich: "ผู้อยู่อาศัยที่มั่งคั่งที่สุด", ideasTitle: "ไอเดียจากผู้อยู่อาศัย", ideasBody: "NICS AI รวบรวมไอเดียของผู้อยู่อาศัยสำหรับโลกและส่งต่อให้สภา สภาจะเปิดลงคะแนน และผู้อยู่อาศัยเป็นผู้ตัดสิน" },
};
