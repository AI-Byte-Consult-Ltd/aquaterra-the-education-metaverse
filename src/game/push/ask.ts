/** Asks for notifications after a tap, in the app or in the browser. */
import { isNativeApp } from "@/native/native";
import { askNativePush, nativePushState } from "@/native/push";
import { enableWebPush, webPushPermission } from "./webPush";

/** True when there is nothing to ask: already on, refused, or not possible here. */
export const pushAsked = async (): Promise<boolean> => (isNativeApp ? (await nativePushState()) !== "ask" : webPushPermission() !== "default");
export const askPush = (session: string): Promise<boolean> => (isNativeApp ? askNativePush() : enableWebPush(session));
