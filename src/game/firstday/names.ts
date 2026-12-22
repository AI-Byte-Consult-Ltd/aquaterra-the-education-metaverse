/** A ready citizen name for the sign-up screen, e.g. "Coral Otter 27". Never made from the email or the Google name. */
const FIRST = ["Amber", "Azure", "Bright", "Calm", "Coral", "Crystal", "Golden", "Jade", "Lunar", "Misty", "Opal", "Pearl", "Quiet", "River", "Silver", "Solar", "Sunny", "Swift", "Teal", "Velvet"];
const SECOND = ["Comet", "Crane", "Dolphin", "Falcon", "Fern", "Fox", "Harbor", "Heron", "Island", "Lagoon", "Lark", "Lotus", "Maple", "Otter", "Panda", "Reef", "Robin", "Sail", "Tide", "Willow"];

export const suggestName = (random: () => number = Math.random): string => {
  const pick = (list: string[]) => list[Math.floor(random() * list.length)];
  return `${pick(FIRST)} ${pick(SECOND)} ${10 + Math.floor(random() * 90)}`;
};
