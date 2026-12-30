import { Link } from "react-router-dom";
import { isStoreBuild } from "@/lib/storeBuild";
import { ArrowLeft, ShieldCheck } from "lucide-react";

/** Privacy policy of AquaTerra World (website, Microsoft Store and Google Play apps). English only. */
const SECTIONS: { id: string; title: string; body: string[] }[] = [
  {
    id: "who",
    title: "Who we are",
    body: [
      "AquaTerra World is run by AI Byte Consult Ltd., a company registered in Bulgaria. Contact: info@aibyteconsult.com.",
      "This policy covers the website aquaterra.aibyteconsult.com and the AquaTerra World apps from Microsoft Store and Google Play, which show the same website.",
    ],
  },
  {
    id: "collect",
    title: "What we collect",
    body: [
      "Account: your email address, used only to send you a one-time sign-in code and to keep your account. Other residents never see it; they see your citizen name and @handle, which you choose.",
      "Game data: what you do in the world (plots, buildings, Tide balance and transfers, votes, quests, farms, orders, travel). This is needed for the world to work and is visible to others where the game shows it, for example the owner of a plot.",
      "Payments: when you buy Tide, we keep the pack, amount, time and payment reference. Card payments are processed by Revolut, purchases in the apps by Microsoft or Google Play; we never see or store your card details. Crypto payments are public on the blockchain.",
      "Support for our costs: when you support a line of the costs page by card, we keep the line, amount, time and payment reference. Without sign-in we do not store who you are. For monthly support we also keep your account email and pass it to Revolut, which charges your card every month until you stop it on that page. Deleting your account stops it too.",
      "Wallets: if you link a crypto wallet address (for example to swap old NFTs), we store the public address. We never ask for private keys or recovery phrases.",
      "NICS AI conversations: only if you agree, stored under an anonymous resident number, with emails, links and phone numbers removed. You can say no and still play.",
      "Visits: our own counter without cookies. A visitor is counted once a day; IP addresses are not stored.",
    ],
  },
  {
    id: "use",
    title: "How we use it",
    body: [
      "To run the game and your account, to process purchases, to keep the world fair (limits, fraud checks), and to improve AquaTerra and NICS AI. We do not sell your account or game data.",
    ],
  },
  {
    id: "ads",
    title: "Videos for a reward (Android app)",
    body: [
      "The website and the Microsoft Store app show no third-party advertising. In the Android app you can choose to watch a short video ad to speed up a field or a building. No ad is loaded until you tap that button, and the game works fully without it.",
      "The videos come from Google AdMob. When you ask for one, Google and its advertising partners receive data from your device, such as the advertising ID, IP address (which shows the approximate region), device and app information and how you interact with the ad. They use it to show and measure ads and to prevent fraud. How Google uses data: policies.google.com/technologies/partner-sites.",
      "In the European Economic Area, the United Kingdom and Switzerland Google first asks for your consent. You can change your choice at any time in the app under Profile → Ad privacy choices. You can also delete or reset the advertising ID in the settings of your phone.",
      "We send Google only a random number for each video, never your email or name. Google tells our server that the video was watched, and we keep that number, the time and the plot it was used on so that each reward is given once.",
    ],
  },
  {
    id: "playgames",
    title: "Google Play Games (Android app)",
    body: [
      "If you have a Google Play Games profile, Google signs you in to it when the Android app starts. The app then tells Google Play Games which AquaTerra achievements you have reached and how far you are with the others. We do not send your email, your AquaTerra name or your Tide, and we do not store your Play Games name or number.",
      "Who sees your Play Games profile and achievements is set in the Google Play Games app. There you can also turn off automatic sign-in and delete your Play Games data. AquaTerra works fully without it.",
    ],
  },
  {
    id: "share",
    title: "Who we share it with",
    body: [
      "Only the services that make AquaTerra work: our own servers, the email service that sends sign-in codes, Revolut, Microsoft and Google for payments, Google AdMob for videos you choose to watch in the Android app, Google Play Games for achievements in the Android app, and public blockchains for crypto transactions you make yourself.",
    ],
  },
  {
    id: "keep",
    title: "How long we keep it",
    body: [
      "As long as your account exists. Payment records are kept as long as accounting law requires. NICS AI conversations you agreed to share may be kept for training under an anonymous resident number.",
    ],
  },
  {
    id: "delete",
    title: "Deleting your account",
    body: [
      "You can delete your AquaTerra World account yourself at any time: in the app under Profile → Delete account, or in any browser at aquaterra.aibyteconsult.com/delete-account. You sign in with a one-time code to confirm, and deletion happens at once.",
      "Deleted at once: your email, sign-in codes and sessions, citizen name, @handle, avatar, linked wallet addresses, NICS AI conversations and consent, ideas, notices and position on the map.",
      "What stays: land, buildings and other things you built stay in the world under an anonymous record with no link to you. Payment and Tide ledger records are kept without your email, as accounting law requires and to prevent fraud. Revolut, Microsoft and Google keep their own payment records.",
      "No access to your email any more? Write to info@aibyteconsult.com.",
    ],
  },
  {
    id: "rights",
    title: "Your rights",
    body: [
      "Under the GDPR you can ask to see, correct, export or delete your data, and you can withdraw consent at any time. Write to info@aibyteconsult.com from the email of your account. You can also complain to the Bulgarian Commission for Personal Data Protection.",
      "AquaTerra is not meant for children under 13.",
    ],
  },
];

const Privacy = () => (
  <div className="min-h-screen bg-background text-foreground">
    <div className="mx-auto max-w-2xl px-4 py-6">
      <Link to={isStoreBuild ? "/world" : "/"} className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" />
        AquaTerra World
      </Link>
      <h1 className="mb-1 flex items-center gap-2 font-display text-2xl font-bold">
        <ShieldCheck className="h-6 w-6 text-primary" />
        Privacy Policy
      </h1>
      <p className="mb-6 text-xs text-muted-foreground">Updated 30 December 2026</p>
      {SECTIONS.map((s) => (
        <section key={s.id} id={s.id} className="mb-6 scroll-mt-4">
          <h2 className="mb-2 font-display text-lg font-bold">{s.title}</h2>
          {s.body.map((p) => (
            <p key={p} className="mb-2 text-sm text-muted-foreground">{p}</p>
          ))}
        </section>
      ))}
    </div>
  </div>
);

export default Privacy;
