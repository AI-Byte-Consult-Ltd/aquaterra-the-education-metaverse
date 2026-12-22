/** The sign-up of a new resident without a screen: a name NICS suggests and a random home, both changed later in the profile. */
import { saveDisplayName, type Player } from "@/game/account/api";
import { skipResidence } from "@/game/state/api";
import { suggestName } from "./names";

/** The named player, or null when it did not work (the sign-up screen asks then). */
export async function settle(session: string): Promise<Player | null> {
  // the home is the server's pick (skip = not chosen yet, so the first real choice stays free); without one the map places them
  const [named] = await Promise.all([saveDisplayName(session, suggestName()), skipResidence(session).catch(() => null)]);
  return named.ok ? named.data.player : null;
}
