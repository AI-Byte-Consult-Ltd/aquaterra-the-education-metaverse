import { lazy, Suspense } from "react";
import { Toaster } from "@/components/ui/toaster";
import { isPlayBuild, isStoreBuild } from "@/lib/storeBuild";
import { isNativeApp } from "@/native/native";
import OfflineBanner from "@/native/OfflineBanner";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { LanguageProvider } from "@/i18n/LanguageContext";
import { visibleLanguages } from "@/i18n/translations";
import { AccountProvider } from "@/game/account/AccountContext";
import RequireAccount from "@/game/account/RequireAccount";
import ReferralWatcher from "@/game/referral/ReferralWatcher";
import { EconomyProvider } from "@/game/economy/EconomyContext";
import Index from "./pages/Index";
import City from "./pages/City";
import LandMap from "./pages/LandMap";
import Login from "./pages/Login";
import DeleteAccount from "./pages/DeleteAccount";
import Profile from "./pages/Profile";
import Admin from "./pages/Admin";
import Wallet from "./pages/Wallet";
import MyPlots from "./pages/MyPlots";
import StateHome from "./pages/state/StateHome";
import ChamberPage from "./pages/state/ChamberPage";
import VotesPage from "./pages/state/VotesPage";
import ProposalPage from "./pages/state/ProposalPage";
import ProposePage from "./pages/state/ProposePage";
import { DistrictsPage, JournalPage, LawsPage } from "./pages/state/RecordsPages";
import ArcadeHome from "./pages/arcade/ArcadeHome";
import PlayPage from "./pages/arcade/PlayPage";
import SetupPage from "./pages/arcade/SetupPage";
import { CharterPage } from "./pages/state/CharterPage";
import { CodexChapter, CodexPage } from "./pages/state/CodexPage";
import Roads from "./pages/Roads";
import Heritage from "./pages/Heritage";
import Rainbowland from "./pages/Rainbowland";
import PrismHills from "./pages/PrismHills";
import Quests from "./pages/Quests";
import Orbit from "./pages/Orbit";
import Farm from "./pages/Farm";
import Market from "./pages/Market";
import Prices from "./pages/Prices";
import Industry from "./pages/Industry";
import Tech from "./pages/Tech";
import Workshop from "./pages/Workshop";
import Career from "./pages/Career";
import Sea from "./pages/Sea";
import Hunt from "./pages/Hunt";
import Season from "./pages/Season";
import Census from "./pages/Census";
import Contest from "./pages/Contest";
import NewYearLand from "./pages/NewYearLand";
import Founders from "./pages/Founders";
import Costs from "./pages/Costs";
import { hasCosts } from "@/game/costs/data";
import { canSupport } from "@/game/support/card";
import Decor from "./pages/Decor";
import Kitchen from "./pages/Kitchen";
import Plus from "./pages/Plus";
import Nft from "./pages/Nft";
import Garage from "./pages/Garage";
import Freight from "./pages/Freight";
import News from "./pages/News";
import Guilds from "./pages/Guilds";
import Titles from "./pages/Titles";
import Estates from "./pages/Estates";
import Storm from "./pages/Storm";
import Bonds from "./pages/Bonds";
import Naming from "./pages/Naming";
import Social from "./pages/Social";
import Orders from "./pages/Orders";
import Projects from "./pages/Projects";
import Caravan from "./pages/Caravan";
import Ideas from "./pages/Ideas";
import Agency from "./pages/Agency";
import Mind from "./pages/Mind";
import Rich from "./pages/Rich";
import Offers from "./pages/Offers";
import Shop from "./pages/Shop";
import Workers from "./pages/Workers";
import Bank from "./pages/Bank";
import Terms from "./pages/Terms";
import Privacy from "./pages/Privacy";
import NotFound from "./pages/NotFound";
import VisitTracker from "@/game/visits/VisitTracker";
import Start from "./pages/Start";
import { LaunchGate } from "@/game/start/launch";
import { SoundScene } from "@/game/sound/hooks";
import { FloatingSoundButton } from "@/game/sound/SoundButton";
import WebPushSync from "@/game/push/WebPushSync";
// three.js comes only with the museum page
const Museum = lazy(() => import("./pages/Museum"));

/** Old /city links (plot and address search params) open the world. */
const CityRedirect = () => {
  const { search } = useLocation();
  return <Navigate to={`/world${search}`} replace />;
};

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <LanguageProvider>
      <AccountProvider>
      <EconomyProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <VisitTracker />
          <LaunchGate />
          <SoundScene />
          {isNativeApp && <OfflineBanner />}
          <FloatingSoundButton />
          <ReferralWatcher />
          {!isNativeApp && <WebPushSync />}
          <Routes>
            <Route path="/" element={isStoreBuild ? <Navigate to="/world" replace /> : <Index />} />
            {/* the same page in one language: /vi/, /id/, ... for search engines and shared links */}
            {visibleLanguages.map((l) => (
              <Route key={l.code} path={`/${l.code}`} element={isStoreBuild ? <Navigate to="/world" replace /> : <Index />} />
            ))}
            <Route path="/start" element={<Start />} />
            <Route path="/login" element={<Login />} />
            <Route path="/terms" element={<Terms />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/delete-account" element={<DeleteAccount />} />
            <Route path="/world" element={<City />} />
            <Route path="/profile" element={<RequireAccount><Profile /></RequireAccount>} />
            <Route path="/wallet" element={<RequireAccount><Wallet /></RequireAccount>} />
            <Route path="/plots" element={<RequireAccount><MyPlots /></RequireAccount>} />
            <Route path="/council" element={<Navigate to="/state/council" replace />} />
            <Route path="/state" element={<StateHome />} />
            <Route path="/state/new" element={<RequireAccount><ProposePage /></RequireAccount>} />
            <Route path="/state/laws" element={<LawsPage />} />
            <Route path="/state/charter" element={<CharterPage />} />
            <Route path="/titles" element={<Titles />} />
            <Route path="/state/codex" element={<CodexPage />} />
            <Route path="/state/codex/:chapter" element={<CodexChapter />} />
            <Route path="/bank" element={<Bank />} />
            <Route path="/roads" element={<Roads />} />
            <Route path="/heritage" element={isPlayBuild ? <Navigate to="/world" replace /> : <RequireAccount><Heritage /></RequireAccount>} />
            <Route path="/rainbowland" element={<Rainbowland />} />
            <Route path="/prism-hills" element={<PrismHills />} />
            <Route path="/quests" element={<Quests />} />
            <Route path="/orbit" element={<Orbit />} />
            <Route path="/farm" element={<Farm />} />
            <Route path="/market" element={<Market />} />
            <Route path="/prices" element={<Prices />} />
            <Route path="/industry" element={<Industry />} />
            <Route path="/tech" element={<Tech />} />
            <Route path="/workshop" element={<Workshop />} />
            <Route path="/career" element={<Career />} />
            <Route path="/sea" element={<Sea />} />
            <Route path="/hunt" element={<Hunt />} />
            <Route path="/season" element={<Season />} />
            <Route path="/census" element={<Census />} />
            <Route path="/contest" element={<Contest />} />
            <Route path="/newyear" element={<NewYearLand />} />
            <Route path="/founders" element={<Founders />} />
            {canSupport && hasCosts && <Route path="/costs" element={<Costs />} />}
            <Route path="/decor" element={<Decor />} />
            <Route path="/kitchen" element={<Kitchen />} />
            <Route path="/plus" element={<Plus />} />
            <Route path="/nft" element={isPlayBuild ? <Navigate to="/world" replace /> : <Nft />} />
            <Route path="/garage" element={<Garage />} />
            <Route path="/freight" element={<Freight />} />
            <Route path="/news" element={<News />} />
            <Route path="/guilds" element={<Guilds />} />
            <Route path="/estates" element={<Estates />} />
            <Route path="/storm" element={<Storm />} />
            <Route path="/bonds" element={<Bonds />} />
            <Route path="/naming" element={<Naming />} />
            <Route path="/square" element={<Social />} />
            <Route path="/museum" element={<RequireAccount><Suspense fallback={<div className="fixed inset-0 bg-[#05060c]" />}><Museum /></Suspense></RequireAccount>} />
            <Route path="/orders" element={<Orders />} />
            <Route path="/projects" element={<Projects />} />
            <Route path="/caravan" element={<Caravan />} />
            <Route path="/ideas" element={<Ideas />} />
            <Route path="/agency" element={<Agency />} />
            <Route path="/mind" element={<Mind />} />
            <Route path="/rich" element={<Rich />} />
            <Route path="/shop" element={<Shop />} />
            <Route path="/workers" element={<RequireAccount><Workers /></RequireAccount>} />
            <Route path="/offers" element={<Offers />} />
            <Route path="/state/journal" element={<JournalPage />} />
            <Route path="/state/districts" element={<DistrictsPage />} />
            <Route path="/state/votes" element={<VotesPage />} />
            <Route path="/state/p/:id" element={<ProposalPage />} />
            <Route path="/state/:chamber" element={<ChamberPage />} />
            <Route path="/arcade" element={<ArcadeHome />} />
            <Route path="/arcade/play/:plotId" element={<RequireAccount><PlayPage /></RequireAccount>} />
            <Route path="/arcade/setup/:plotId" element={<RequireAccount><SetupPage /></RequireAccount>} />
            <Route path="/admin" element={<RequireAccount><Admin /></RequireAccount>} />
            <Route path="/city" element={<CityRedirect />} />
            <Route path="/map" element={<LandMap />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
      </EconomyProvider>
      </AccountProvider>
    </LanguageProvider>
  </QueryClientProvider>
);

export default App;
