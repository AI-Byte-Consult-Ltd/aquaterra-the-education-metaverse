/*
 * Sharing the game with a friend. In the Google Play app the link is the store page (a link to the
 * website would not reach the app) and the friend names the inviter by @handle; elsewhere it is the
 * personal /start?ref= link, so the server knows who invited whom.
 */
import { storeKind } from "@/lib/storeBuild";
import { nativeShare } from "@/native/native";
import { inviteLink, SITE } from "./api";

export const PLAY_URL = "https://play.google.com/store/apps/details?id=com.aibyteconsult.aquaterra";
export const viaPlay = storeKind === "play";

/** Where a friend should go: the store in the Play app, else the personal link (or the site for a nameless resident). */
export const shareUrl = (handle: string | null) => (viaPlay ? PLAY_URL : handle ? inviteLink(handle) : `${SITE}/start`);

/** System share sheet, then the browser's, then the clipboard. "copied" lets the caller say so. */
export async function shareInvite(text: string, url: string): Promise<"shared" | "copied" | "failed"> {
  if (await nativeShare({ title: "AquaTerra World", text, url })) return "shared";
  if (navigator.share) {
    try {
      await navigator.share({ title: "AquaTerra World", text, url });
      return "shared";
    } catch (e) {
      if ((e as Error)?.name === "AbortError") return "shared"; // closed by the resident
    }
  }
  try {
    await navigator.clipboard.writeText(`${text} ${url}`);
    return "copied";
  } catch {
    return "failed";
  }
}
