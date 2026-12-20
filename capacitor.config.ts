import type { CapacitorConfig } from "@capacitor/cli";

/**
 * AquaTerra World native app for Google Play and the App Store (Capacitor).
 * Same package id as the earlier Google Play app (TWA in android/), so this build is an
 * update of the same listing. The game files ship inside the app (webDir), so it opens
 * offline; game data comes from the n8n webhooks through native HTTP (CapacitorHttp),
 * which needs no CORS rule for the app's own origin.
 * Build: npm run app:sync, then native/android (Gradle) or native/ios (Xcode / Codemagic).
 */
const config: CapacitorConfig = {
  appId: "com.aibyteconsult.aquaterra",
  appName: "AquaTerra World",
  webDir: "dist-app",
  backgroundColor: "#070b16",
  android: { path: "native/android", backgroundColor: "#070b16" },
  ios: { path: "native/ios", backgroundColor: "#070b16", contentInset: "never" },
  server: { androidScheme: "https" },
  plugins: {
    CapacitorHttp: { enabled: true },
    SplashScreen: { launchShowDuration: 0, launchAutoHide: true, backgroundColor: "#070b16", showSpinner: false },
    LocalNotifications: { smallIcon: "ic_stat_aquaterra", iconColor: "#22d3ee" },
    // Sign in with Google only (src/game/account/google.ts); other providers are not bundled
    SocialLogin: { providers: { google: true, facebook: false, apple: false, twitter: false }, logLevel: 1 },
  },
};

export default config;
