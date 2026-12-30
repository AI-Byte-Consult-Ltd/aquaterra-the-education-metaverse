/*
 * Achievements of AquaTerra in Google Play Games.
 *  - `of`: which number of the server counts (server/playgames/playgames.sql);
 *  - `steps`: how many are needed; more than 1 shows a progress bar in Play Games;
 *  - `id`: the ID from Play Console, "" until it is created there. Nothing is sent without an ID.
 * Names, icons and points: press/play-games/build.mjs makes the import file for Play Console from this list.
 */
export interface Achievement { key: string; of: string; steps: number; points: number; id: string }
const a = (key: string, of: string, steps: number, points: number, id = ""): Achievement => ({ key, of, steps, points, id });

export const ACHIEVEMENTS: Achievement[] = [
  a("first_light", "resident", 1, 5, "CgkIxqP8k6wOEAIQHQ"),
  a("first_seed", "plant", 1, 10, "CgkIxqP8k6wOEAIQGQ"),
  a("first_harvest", "harvest", 1, 10, "CgkIxqP8k6wOEAIQCg"),
  a("first_journey", "trips", 1, 10, "CgkIxqP8k6wOEAIQFw"),
  a("first_quest", "quests", 1, 10, "CgkIxqP8k6wOEAIQDg"),
  a("first_find", "forage", 1, 10, "CgkIxqP8k6wOEAIQCA"),
  a("first_game", "arcade", 1, 10, "CgkIxqP8k6wOEAIQBg"),
  a("landowner", "plots", 1, 20, "CgkIxqP8k6wOEAIQBA"),
  a("own_roof", "homes", 1, 30, "CgkIxqP8k6wOEAIQEA"),
  a("skyline", "towers", 1, 60, "CgkIxqP8k6wOEAIQFA"),
  a("land_5", "plots", 5, 50, "CgkIxqP8k6wOEAIQGw"),
  a("level_3", "level", 3, 60, "CgkIxqP8k6wOEAIQCw"),
  a("harvest_25", "harvest", 25, 30, "CgkIxqP8k6wOEAIQBw"),
  a("harvest_200", "harvest", 200, 70, "CgkIxqP8k6wOEAIQGg"),
  a("trips_25", "trips", 25, 30, "CgkIxqP8k6wOEAIQDw"),
  a("places_10", "places", 10, 50, "CgkIxqP8k6wOEAIQIQ"),
  a("first_catch", "sea", 1, 20, "CgkIxqP8k6wOEAIQEw"),
  a("sea_25", "sea", 25, 50, "CgkIxqP8k6wOEAIQCQ"),
  a("forage_50", "forage", 50, 40, "CgkIxqP8k6wOEAIQFg"),
  a("wins_10", "arcade_won", 10, 40, "CgkIxqP8k6wOEAIQIA"),
  a("streak_7", "streak", 7, 30, "CgkIxqP8k6wOEAIQHg"),
  a("streak_30", "streak", 30, 75, "CgkIxqP8k6wOEAIQDQ"),
  a("quests_30", "quests", 30, 50, "CgkIxqP8k6wOEAIQGA"),
  a("civic_voice", "civic", 1, 20, "CgkIxqP8k6wOEAIQHw"),
  a("craft_10", "craft", 10, 40, "CgkIxqP8k6wOEAIQHA"),
  a("freight_5", "freight", 5, 40, "CgkIxqP8k6wOEAIQDA"),
  a("city_10", "city", 10, 40, "CgkIxqP8k6wOEAIQFQ"),
  a("guild", "guild", 1, 20, "CgkIxqP8k6wOEAIQBQ"),
  a("visits_10", "visits", 10, 30, "CgkIxqP8k6wOEAIQEg"),
  a("wheels", "vehicles", 1, 40, "CgkIxqP8k6wOEAIQEQ"),
];

/** What to report to Google for these numbers of the server. Unlocking twice does no harm. */
export const toReport = (progress: Record<string, unknown>, list: Achievement[] = ACHIEVEMENTS) =>
  list.flatMap(({ id, of, steps }) => {
    const n = Math.min(steps, Math.floor(Number(progress[of]) || 0));
    return id && n > 0 ? [{ id, steps: steps > 1 ? n : 0 }] : [];
  });
