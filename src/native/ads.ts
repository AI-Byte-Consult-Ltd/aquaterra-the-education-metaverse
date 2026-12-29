/*
 * Videos for a reward (Google AdMob), only in the Android app and only after a tap on the button.
 * Nothing of the ad service starts before that tap: first Google's consent window where the law asks for it
 * (EU, UK), then the video. The app never grants the reward: Google tells our server (server/ads/ads.sql).
 * iOS: off. Before turning it on, native/ios needs GADApplicationIdentifier in Info.plist, or the app stops at start.
 */
import { Capacitor } from "@capacitor/core";

export const videosSupported = Capacitor.getPlatform() === "android" && Capacitor.isPluginAvailable("AdMob");

export type VideoResult = "watched" | "closed" | "consent" | "none";
const USED = "aq_ads";
const LOAD_MS = 30000;

const plugin = () => import("@capacitor-community/admob");
let started: Promise<void> | null = null;

/** Shows one video. "watched": Google counted it to the end; the server hears about it from Google. */
export const showVideo = async (unit: string, ticket: string): Promise<VideoResult> => {
  if (!videosSupported) return "none";
  const { AdMob, AdmobConsentStatus, MaxAdContentRating, RewardAdPluginEvents } = await plugin();
  try {
    localStorage.setItem(USED, "1");
  } catch {
    /* private mode */
  }
  try {
    let consent = await AdMob.requestConsentInfo();
    if (consent.status === AdmobConsentStatus.REQUIRED && consent.isConsentFormAvailable) consent = await AdMob.showConsentForm();
    if (!consent.canRequestAds) return "consent";
    started ??= AdMob.initialize({ maxAdContentRating: MaxAdContentRating.ParentalGuidance });
    await started;
  } catch {
    started = null;
    return "none";
  }

  const off: { remove: () => Promise<void> }[] = [];
  try {
    let watched = false;
    let end: (r: VideoResult) => void = () => undefined;
    const over = new Promise<VideoResult>((resolve) => (end = resolve));
    off.push(await AdMob.addListener(RewardAdPluginEvents.Rewarded, () => { watched = true; }));
    off.push(await AdMob.addListener(RewardAdPluginEvents.Dismissed, () => end(watched ? "watched" : "closed")));
    off.push(await AdMob.addListener(RewardAdPluginEvents.FailedToShow, () => end("none")));
    const ready = await Promise.race([
      AdMob.prepareRewardVideoAd({ adId: unit, ssv: { customData: ticket } }).then(() => true),
      new Promise<boolean>((resolve) => setTimeout(() => resolve(false), LOAD_MS)),
    ]);
    if (!ready) return "none";
    AdMob.showRewardVideoAd().catch(() => end(watched ? "watched" : "closed"));
    return await over;
  } catch {
    return "none"; // no video for this resident right now
  } finally {
    for (const l of off) void l.remove().catch(() => undefined);
  }
};

/** The resident must be able to change the choice later (EU, UK). Asked only on devices that have used videos. */
export const canChangeAdConsent = async (): Promise<boolean> => {
  if (!videosSupported) return false;
  try {
    if (!localStorage.getItem(USED)) return false;
    const { AdMob } = await plugin();
    return String((await AdMob.requestConsentInfo()).privacyOptionsRequirementStatus) === "REQUIRED";
  } catch {
    return false;
  }
};
export const changeAdConsent = async () => {
  try {
    await (await plugin()).AdMob.showPrivacyOptionsForm();
  } catch {
    /* closed */
  }
};
