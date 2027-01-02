import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { isPlayBuild } from "@/lib/storeBuild";
import { nativeShare } from "@/native/native";
import { Link, useLocation, useNavigate, useNavigationType, useSearchParams } from "react-router-dom";
import { ArrowLeft, Building2, Coins, Cpu, Crown, Gamepad2, Footprints, HelpCircle, Sailboat, Landmark, Link2, Loader2, Maximize2, MapPin, RotateCcw, RotateCw, Route as RoadIcon, Search, UserRound, Users, Waves, X, ZoomIn, ZoomOut, Tent, Hammer, Store, Frame, Gem, Handshake } from "lucide-react";
import { NicsChatButton } from "@/game/nics/NicsChat";
import WorldMenu from "@/game/world/WorldMenu";
import SoundButton from "@/game/sound/SoundButton";
import { toast } from "sonner";
import { fetchLanterns, type Lanterns } from "@/game/lanterns/api";
import { PIER_DISTRICT, hasPier, pierDistrict, pierMiddle } from "@/game/lanterns/pier";
import { homesOf, neighboursOf, newNeighbour } from "@/game/lanterns/neighbours";
import { BenchBar, HomeArrow, NeighbourPill } from "@/game/lanterns/MapExtras";
import { lanternStrings } from "@/game/lanterns/strings";
import LanternCard from "@/game/lanterns/LanternCard";
import { useStory } from "@/game/story/useStory";
import { lookForScrap } from "@/game/story/scraps";
import StoryLayer, { StoryPill, TowerLift, nextStep, type Shown } from "@/game/story/StoryLayer";
import SteleCard from "@/game/founders/SteleCard";
import { plateNames, STELES, type SteleId } from "@/game/founders/steles";
import { VISIT } from "@/game/founders/expoLand";
import { isPark, MONUMENTS, PARK_MID, PARK_NAME } from "@/game/founders/monuments";
import { HILLS, HILLS_MID, HILLS_NAME, isHills, type AnyMonument } from "@/game/founders/hills";
import { hillStrings } from "@/game/founders/hillStrings";
import { monumentStrings } from "@/game/founders/monumentStrings";
import MonumentCard from "@/game/founders/MonumentCard";
import { useFounders } from "@/game/founders/useFounders";
import { WALL_AT } from "@/game/founders/park";
import HundredPanel from "@/game/hundred/HundredPanel";
import HundredPill from "@/game/hundred/HundredPill";
import { fireworksOn, leftOf, phaseOf } from "@/game/hundred/state";
import { hundredStrings } from "@/game/hundred/strings";
import type { FoundersAnswer } from "@/game/exchange/api";
import PlaceLine from "@/game/world/PlaceLine";
import { nextVote, useVotes, type IdeaVote } from "@/game/ideas/votes";
import { VotePill, VoteWindow } from "@/game/ideas/VoteCard";
import { useLanguage } from "@/i18n/LanguageContext";
import { findPlotByAddress, findStreets, sharedWorld, type Kind, type Plot, type Street, type World } from "@/game/world/generator";
import { buildingFor, builtBuilding, hasHouse, nftBuilding, type Building, type Built } from "@/game/world/buildings";
import PlotView from "@/game/build/PlotView";
import { useIslands, workTiles } from "@/game/islands/useIslands";
import TowerPanel from "@/game/heritage/TowerPanel";
import type { TowerId } from "@/game/heritage/api";
import { towerOnPlot } from "@/game/world/landmarks";
import PlotPreview from "@/game/build/PlotPreview";
import { fetchFields } from "@/game/farm/api";
import { Garland, WinterGift } from "@/game/winter/Festive";
import { snowOn, useSnow, useWinter } from "@/game/winter/season";
import { caravanSpot, fetchCaravan } from "@/game/caravan/api";
import { caravanStrings } from "@/game/caravan/strings";
import { sendAllStrings } from "@/game/crew/sendAllStrings";
import { loadStaff, staffPlan, type Walker } from "@/game/orders/workers";
import type { MapField } from "@/game/farm/map";
import { buildOn, fetchBuildMap, fetchMyBuildings, toBuilt, type BuildRules, type MyBuilding } from "@/game/build/api";
import { buildStrings } from "@/game/build/strings";
import { WorldRenderer } from "@/game/world/renderer";
import { worldLocale, worldStrings } from "@/game/world/strings";
import { useAccount } from "@/game/account/AccountContext";
import { accountStrings } from "@/game/account/strings";
import { useEconomy, type PlotOwner } from "@/game/economy/EconomyContext";
import { buyPlot, dailyIncome } from "@/game/economy/api";
import { plotPrice } from "@/game/economy/pricing";
import { economyStrings } from "@/game/economy/strings";
import TideChip from "@/game/economy/TideChip";
import type { CivicId } from "@/game/world/civic";
import { fetchCivic, fetchProposals, toAnswer, type Proposal } from "@/game/state/api";
import { stateStrings } from "@/game/state/strings";
import { chamberOf } from "@/game/state/ui";
import { buyHub, fetchNetwork, guestFee, plotFee, travel, type HubInfo, type Location, type NetworkInfo } from "@/game/travel/api";
import { TripPlayer, dropHue } from "@/game/travel/drop";
import type { HubKind, Leg } from "@/game/travel/network";
import { travelStrings } from "@/game/travel/strings";
import { DEFAULT_PIER_RULES, fetchPiers, pierDraw, setPierIndex, type Pier, type PierRules } from "@/game/build/piers";
import { HubCard, TravelOptions, boatsFare, locationPoint, tripMoves, tripSegments } from "@/game/travel/ui";
import PlotArcade from "@/game/arcade/PlotArcade";
import { fetchArcadeMap, type MapAttraction } from "@/game/arcade/api";
import { arcadeStrings } from "@/game/arcade/strings";
import { DEFAULT_LAWS, dealDuty, useLaws } from "@/game/bank/api";
import { bankStrings } from "@/game/bank/strings";
import { rainbowStrings } from "@/game/rainbowland/strings";
import { nftStrings } from "@/game/nft/strings";
import { roadsStrings } from "@/game/roads/strings";
import { questsStrings } from "@/game/quests/strings";
import { orbitStrings } from "@/game/orbit/strings";
import { huntStrings } from "@/game/hunt/strings";
import { seasonStrings } from "@/game/season/strings";
import { censusStrings } from "@/game/census/strings";
import { contestStrings } from "@/game/contest/strings";
import { fetchLandDrive, landDriveShown } from "@/game/landdrive/api";
import { landDriveStrings } from "@/game/landdrive/strings";
import { LandDrivePill, landDriveNote, useLandDrive } from "@/game/landdrive/LandDrivePill";
import { settlePlus } from "@/game/plus/store";
import { plusStrings } from "@/game/plus/strings";
import { foundersStrings } from "@/game/founders/strings";
import { decorStrings } from "@/game/decor/strings";
import { garageStrings } from "@/game/garage/strings";
import { freightStrings } from "@/game/freight/strings";
import { newsStrings } from "@/game/events/strings";
import { guildStrings } from "@/game/guilds/strings";
import { estateStrings } from "@/game/levels/strings";
import { stormStrings } from "@/game/storm/strings";
import { bondStrings } from "@/game/bonds/strings";
import { namingStrings } from "@/game/naming/strings";
import { useHonorName } from "@/game/naming/api";
import { museumStrings } from "@/game/museum/strings";
import { socialStrings } from "@/game/social/strings";
import { seaStrings } from "@/game/sea/strings";
import { farmStrings } from "@/game/farm/strings";
import { agencyStrings } from "@/game/agency/strings";
import { saleStrings } from "@/game/agency/saleStrings";
import { fetchDeals, handleIn, waiting } from "@/game/people/api";
import ResidentCard from "@/game/people/ResidentCard";
import { GuestFeeEditor } from "@/game/people/GuestFeeEditor";
import { peopleStrings } from "@/game/people/strings";
import { useSales } from "@/game/agency/useSales";
import PlotSale from "@/game/agency/PlotSale";
import PlotStepper from "@/game/build/PlotStepper";
import { isAbroad, plotPath } from "@/game/build/plotPath";
import type { OwnedPlot } from "@/game/economy/api";
import { stepWords } from "@/game/ui/stepWords";
import { priceWords } from "@/game/market/priceWords";
import { RoadsHere } from "@/game/roads/RoadsHere";
import { BridgeCard } from "@/game/roads/BridgeCard";
import { BRIDGE_ENDS, isleEnds } from "@/game/travel/network";
import { isleStrings } from "@/game/projects/isleStrings";
import { ISLE_BRIDGE, ISLE_NAME, SIGNAL } from "@/game/world/signalIsle";
import { useBankT } from "@/game/bank/ui";
import { avatarOf, fetchResidents, type ResidentsMap } from "@/game/residents/api";
import { readCachedRank, writeCachedRank } from "@/game/career/api";
import { spread } from "@/game/residents/avatars";
import AvatarPreview from "@/game/residents/AvatarPreview";
import { codexStrings } from "@/game/state/codex";
import { titleStrings } from "@/game/nobility/strings";
import { useMapTitles } from "@/game/nobility/hooks";
import { residentsStrings } from "@/game/residents/strings";
import { useMyAvatar } from "@/game/residents/useMyAvatar";
import Tour from "@/game/tour/Tour";
import { tourStrings } from "@/game/tour/strings";
import { bridgeSite, isFogDistrict, setProjectsDone } from "@/game/world/fog";
import { fetchBriefing, fetchProjects, type Briefing as BriefingData } from "@/game/projects/api";
import { projectStrings } from "@/game/projects/strings";
import Briefing, { briefingSeen, markBriefingSeen } from "@/game/projects/Briefing";
import { useHome } from "@/game/home/useHome";
import { layoutThings, loadArrangement, saveArrangement, homePlot, type Arrangement, type NftThing, type Thing } from "@/game/home/things";
import { useForest } from "@/game/forage/useForest";
import { ForestCard, ForestPill } from "@/game/forage/ForestCard";
import { forageStrings } from "@/game/forage/strings";
import { BUILDING_KINDS } from "@/game/nft/api";
import ThingCard from "@/game/home/ThingCard";
import FirstDayCard from "@/game/firstday/FirstDayCard";
import { useFirstDay } from "@/game/firstday/api";
import HarvestPill from "@/game/farm/HarvestPill";
import { MapTools, NewsStack } from "@/game/world/Overlay";
import NextGoal from "@/game/home/NextGoal";
import AwayCard from "@/game/away/AwayCard";
import { awayWorthShowing, fetchAway, type Away } from "@/game/away/api";
import { syncFirstSteps, type FirstSteps } from "@/game/home/firstSteps";
import { packStrings } from "@/game/exchange/packs";
import LoginOffer from "@/game/shop/LoginOffer";
import { offerDue } from "@/game/shop/loginOffer";
import { useRateBanner } from "@/game/rate/useRateBanner";
import PromoPill from "@/game/exchange/PromoPill";
import PushBanner from "@/game/push/PushBanner";
import RateBanner from "@/game/rate/RateBanner";
import { shopStrings } from "@/game/shop/strings";
import StarterOffer, { starterOfferSeen } from "@/game/home/StarterOffer";
import VisitPanel from "@/game/home/VisitPanel";
import { nextGoal, visitedToday, type GoalKey } from "@/game/home/goals";
import { homeStrings } from "@/game/home/strings";
import { COLOR_HEX } from "@/game/decor/api";
import { fetchSocial } from "@/game/social/api";
import { canSupport, homeStands, useSupportCard } from "@/game/support/card";
import { supportStrings } from "@/game/support/strings";
import SupportCard from "@/game/support/SupportCard";
import SupportDialog from "@/game/support/SupportDialog";

const ARCADE_GLYPH: Record<MapAttraction["template"], string> = { quiz: "?", crystals: "◆", maze: "#", range: "◎", race: "≈" };

/** One tile is 20 × 20 m in the game world. */
const TILE_M2 = 400;
const TILE_M = 20;

type Selection =
  | { kind: "plot"; plot: Plot }
  | { kind: "tower"; id?: TowerId }
  | { kind: "civic"; id: CivicId }
  | { kind: "stele"; id: SteleId }
  /** Expo Park or Expo Hills: one of the monuments, or the place itself. */
  | { kind: "monument"; id: AnyMonument | null; hills?: boolean }
  /** The wall of the 100 Founders of 2027. */
  | { kind: "wall" }
  /** The finished Bridge to Terra Incognita: its owner, its toll, for sale. */
  | { kind: "bridge" }
  /** Signal Isle: its cloud, its bridge, its land. */
  | { kind: "isle" }
  | { kind: "tile"; tile: Kind; district: number }
  | { kind: "hub"; id: string }
  | { kind: "thing"; id: string }
  | { kind: "lanterns"; district: string }
  | null;

/** Road tiles: tapping one shows the roads of its district, to buy or repair. */
const ROAD_TILES = new Set<Kind>(["road", "street", "bridge"] as Kind[]);

/**
 * Tiles of a station, a harbour's shore or an airport that open its card when tapped: how far
 * from the hub, and which kind of hub (an airport's runway opens the airport, never the
 * harbour or station next to it).
 */
const HUB_TILES: Partial<Record<Kind, [number, HubKind]>> = {
  station: [2, "station"],
  rail: [1, "station"],
  terminal: [50, "airport"],
  apron: [50, "airport"],
  runway: [50, "airport"],
  pier: [4, "port"],
  shallow: [2, "port"],
  ocean: [2, "port"],
  beach: [2, "port"],
};

/**
 * The map stays in memory while another page is open, so the arrow back shows it at once, where it was left.
 * It belongs to one resident and one language; anybody else gets a new one.
 */
let kept: { r: WorldRenderer; key: string } | null = null;

/** What the map showed when it was last open: it is there at once when the resident comes back, and then refreshed. */
const seen: { built: Map<number, Built>; nft: Map<number, Building> } = { built: new Map(), nft: new Map() };

/** Marks an address that the map wrote itself, so that it is not read as a link to follow. */
const OWN_URL = { ownUrl: true };

const City = () => {
  const { language } = useLanguage();
  const navigate = useNavigate();
  const t = worldStrings(language);
  const ta = accountStrings(language);
  const { player, session, signOut, status } = useAccount();
  // guests look around freely; land, Tide and saving need an account
  const settleIn = useCallback(() => navigate(`/login?next=${encodeURIComponent("/world" + window.location.search)}`), [navigate]);
  const te = economyStrings(language);
  const ts = stateStrings(language);
  const tBank = bankStrings(language);
  const tr = roadsStrings(language);
  const tq = questsStrings(language);
  const to = orbitStrings(language);
  const tfarm = farmStrings(language);
  const tsea = seaStrings(language);
  const thunt = huntStrings(language);
  const tseason = seasonStrings(language);
  const tcensus = censusStrings(language);
  const tcontest = contestStrings(language);
  const tland = landDriveStrings(language);
  const [landKey, setLandKey] = useState(0);
  const landDrive = useLandDrive(session, landKey);
  const tplus = plusStrings(language);
  const tfound = foundersStrings(language);
  const tmon = monumentStrings(language);
  const tdecor = decorStrings(language);
  const tforage = forageStrings(language);
  const tbonds = bondStrings(language);
  const tnaming = namingStrings(language);
  const tmuseum = museumStrings(language);
  const tgarage = garageStrings(language);
  const tfreight = freightStrings(language);
  const tnews = newsStrings(language);
  const tguild = guildStrings(language);
  const testate = estateStrings(language);
  const tstorm = stormStrings(language);
  const tsocial = socialStrings(language);
  const tagency = agencyStrings(language);
  const tt = travelStrings(language);
  // open votes, for the lights on the plaza buildings and their cards
  const [openVotes, setOpenVotes] = useState<Proposal[]>([]);
  const [who, setWho] = useState<{ handle: string; plotId?: number } | null>(null);
  const [dealsWaiting, setDealsWaiting] = useState(0);
  const openResident = useRef<(handle: string) => void>(() => undefined);
  openResident.current = (handle) => (session ? setWho({ handle }) : settleIn());
  useEffect(() => {
    if (session && !who) void fetchDeals(session).then((r) => r.ok && setDealsWaiting(waiting(r.data)));
  }, [session, who]);
  const [toVote, setToVote] = useState(0);
  useEffect(() => {
    let stop = false;
    const load = async () => {
      const r = await fetchProposals(session, "open");
      if (!stop && r.ok) setOpenVotes(r.data.proposals);
      if (session) {
        const c = await fetchCivic(session);
        if (!stop && c.ok) setToVote(c.data.toVote);
      }
    };
    void load();
    const id = window.setInterval(load, 60_000);
    return () => {
      stop = true;
      window.clearInterval(id);
    };
  }, [session]);
  // votes still to cast, and amendments to my own proposals that wait for my answer
  const stateCalls = toVote + openVotes.reduce((n, p) => n + toAnswer(p), 0);
  const civicOpen = useMemo(() => {
    const m = new Map<CivicId, Proposal[]>();
    for (const p of openVotes) {
      if (p.status !== "voting") continue;
      const ch = chamberOf(p.stageBody);
      const id: CivicId | null = ch === "council" || ch === "assembly" || ch === "mayors" ? ch : null;
      if (id) m.set(id, [...(m.get(id) ?? []), p]);
    }
    return m;
  }, [openVotes]);
  useEffect(() => {
    if (rendererRef.current) rendererRef.current.busyCivic = new Set(civicOpen.keys());
  }, [civicOpen]);
  // winter holidays: snow and lights until 5 January
  const winter = useWinter();
  const snow = useSnow();
  useEffect(() => {
    const r = rendererRef.current;
    if (!r) return;
    r.setWinter(winter);
    r.snowfall = snow;
  }, [winter, snow]);
  // farms: what grows on each plot, drawn on its tiles
  const [fieldsKey, setFieldsKey] = useState(0);
  const [fieldList, setFieldList] = useState<{ id: number; ready: number }[]>([]);
  const fieldsRef = useRef<{ map: Map<number, MapField>; wilt: number; skew: number }>({ map: new Map(), wilt: 48, skew: 0 });
  useEffect(() => {
    let stop = false;
    const load = async () => {
      const r = await fetchFields();
      if (stop || !r.ok) return;
      fieldsRef.current = {
        map: new Map(r.data.fields.map(([id, crop, planted, ready]) => [id, { crop, planted, ready }])),
        wilt: r.data.wiltHours,
        // the server clock decides when a crop is ripe
        skew: r.data.now - Date.now() / 1000,
      };
      const f = fieldsRef.current;
      setFieldList(r.data.fields.map(([id, , , ready]) => ({ id, ready: ready - f.skew })));
      rendererRef.current?.setFields(f.map, f.wilt, Date.now() / 1000 + f.skew);
    };
    void load();
    const id = window.setInterval(load, 60_000);
    return () => {
      stop = true;
      window.clearInterval(id);
    };
  }, [fieldsKey]);
  // arcade attractions: a sign over each plot that has one
  const tg = arcadeStrings(language);
  const attractionsRef = useRef<Map<number, { ai: boolean; glyph: string }>>(new Map());
  useEffect(() => {
    let stop = false;
    const load = async () => {
      const r = await fetchArcadeMap();
      if (stop || !r.ok) return;
      attractionsRef.current = new Map(r.data.attractions.map((a) => [a.plotId, { ai: a.ai, glyph: ARCADE_GLYPH[a.template] ?? "?" }]));
      if (rendererRef.current) rendererRef.current.attractions = attractionsRef.current;
    };
    void load();
    const id = window.setInterval(load, 120_000);
    return () => {
      stop = true;
      window.clearInterval(id);
    };
  }, []);
  // plots residents sell: a board with the price stands on each
  const sales = useSales(session);
  const saleWord = saleStrings(language).sign;
  const salesRef = useRef({ signs: sales.signs, word: saleWord });
  salesRef.current = { signs: sales.signs, word: saleWord };
  useEffect(() => {
    const r = rendererRef.current;
    if (r) [r.sales, r.saleWord] = [sales.signs, saleWord];
  }, [sales.signs, saleWord]);
  // the Lantern Pier: one lantern for every home of its district, and the ribbons residents chose
  // the names on the signposts at the steles and the arch
  const founderRoll = useFounders(session);
  const steleNamesRef = useRef<WorldRenderer["steleNames"]>({});
  const monumentOwnersRef = useRef<WorldRenderer["monumentOwners"]>({});
  const showNames = useCallback((d: FoundersAnswer) => {
    steleNamesRef.current = Object.fromEntries(STELES.map((x) => [x.id, plateNames(x.id, d.people ?? [], d.friends ?? [])]));
    monumentOwnersRef.current = Object.fromEntries([...(d.monuments ?? []), ...(d.hills ?? [])].filter((m) => m.sold && m.name).map((m) => [m.id, m.name]));
    if (rendererRef.current) [rendererRef.current.steleNames, rendererRef.current.monumentOwners] = [steleNamesRef.current, monumentOwnersRef.current];
  }, []);
  useEffect(() => {
    if (founderRoll) showNames(founderRoll);
  }, [founderRoll, showNames]);
  const hundred = founderRoll?.hundred ?? null;
  const thundred = hundredStrings(language);
  const showWall = () => {
    if (!hundred || !rendererRef.current) return;
    rendererRef.current.setWall({ taken: new Set(hundred.wall.map((w) => w.n)), label: phaseOf(hundred) === "over" ? thundred.wall : `${thundred.wall} · ${thundred.left(leftOf(hundred), hundred.seats)}` });
    rendererRef.current.fireworks = fireworksOn(hundred);
  };
  const showWallRef = useRef(showWall);
  showWallRef.current = showWall;
  useEffect(() => showWallRef.current(), [hundred, language]);
  const [lanterns, setLanterns] = useState<Lanterns>({ homes: [], ribbons: new Map(), founders: new Map() });
  const lanternsRef = useRef(lanterns);
  const takeLanterns = useCallback((l: Lanterns) => {
    lanternsRef.current = l;
    setLanterns(l);
    rendererRef.current?.setLanterns(l.homes, l.ribbons, l.founders);
  }, []);
  useEffect(() => {
    let stop = false;
    const load = async () => {
      const r = await fetchLanterns();
      if (!stop && r.ok) takeLanterns(r.data);
    };
    void load();
    const id = window.setInterval(load, 60_000);
    return () => {
      stop = true;
      window.clearInterval(id);
    };
  }, [takeLanterns]);
  // residents vote on ideas: the window opens by itself once per visit, the button brings it back
  const { votes, replace: replaceVote } = useVotes(session, language);
  const [voteOpen, setVoteOpen] = useState<IdeaVote | null>(null);
  const voteAsked = useRef(false);
  const economy = useEconomy();
  const tb = buildStrings(language);
  // what residents built, from the construction office
  const [built, setBuilt] = useState<Map<number, Built>>(seen.built);
  const builtRef = useRef(built);
  const [buildRules, setBuildRules] = useState<BuildRules | null>(null);
  const [myBuildings, setMyBuildings] = useState<MyBuilding[]>([]);
  const [buildingsKnown, setBuildingsKnown] = useState(false);
  // the home of the Starter Pack, paid and not built yet
  const [freeHome, setFreeHome] = useState(false);
  const [plotOpen, setPlotOpen] = useState<Plot | null>(null);
  // the tour opens from its button; newcomers get the first-minutes cards instead
  const tTour = tourStrings(language);
  const [tourOpen, setTourOpen] = useState(false);
  // the morning briefing pops up by themselves only until the resident starts
  // doing something: once they pick a place or open a plot, those cards stay away for this visit
  // instead of coming back one after another every time a window is closed
  const quietRef = useRef(false);
  // the Bridge to Terra Incognita (City Projects): drawn across the strait with its progress
  const tp = projectStrings(language);
  const tpack = packStrings(language);
  const [bridgePct, setBridgePct] = useState<number | null>(null);
  const bridgeRef = useRef<WorldRenderer["bridge"]>(null);
  // Signal Isle and the stone bridge to it, the same way
  const tisle = isleStrings(language);
  const [islePct, setIslePct] = useState<number | null>(null);
  const isleBridgeRef = useRef<WorldRenderer["isleBridge"]>(null);
  // morning briefing of NICS AI: opening the world counts the day streak; the card shows once a day
  const [briefing, setBriefing] = useState<BriefingData | null>(null);
  const [briefingOpen, setBriefingOpen] = useState(false);
  // the first minutes of a newcomer, one step after another; the other cards wait
  const first = useFirstDay(session);
  const [finale, setFinale] = useState<number | null>(null);
  const firstOn = first.on || finale !== null;
  // a resident who comes back sees first what changed since the last visit, then the briefing
  const [away, setAway] = useState<Away | null>(null);
  const awayShown = !!away && !!first.data && !firstOn;
  useEffect(() => {
    if (session) void fetchAway(session).then((a) => a && awayWorthShowing(a) && !quietRef.current && setAway(a));
  }, [session]);
  const briefingShown = briefingOpen && !!first.data && !firstOn && !awayShown;
  useEffect(() => {
    if (!session || !player?.email) return;
    const email = player.email;
    void fetchBriefing(session).then((r) => {
      if (!r.ok) return;
      void first.reload(); // the briefing opens the daily chest, a gift may be in it
      setBriefing(r.data);
      if (!briefingSeen(email, r.data.day) && !quietRef.current) setBriefingOpen(true);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session, player?.email]);
  const closeBriefing = () => {
    if (player?.email && briefing) markBriefingSeen(player.email, briefing.day);
    setBriefingOpen(false);
  };
  const loadBuilt = useCallback(async () => {
    const [m, mine] = await Promise.all([fetchBuildMap(), session ? fetchMyBuildings(session) : Promise.resolve(null)]);
    if (m.ok) {
      const next = toBuilt(m.data.buildings);
      builtRef.current = seen.built = next;
      setBuilt(next);
      setBuildRules(m.data.rules);
      rendererRef.current?.setBuilt(next);
    }
    if (mine?.ok) {
      setMyBuildings(mine.data.mine);
      setFreeHome(!!mine.data.freeHome);
      setBuildingsKnown(true);
    }
  }, [session]);
  useEffect(() => {
    void loadBuilt();
    const id = window.setInterval(() => void loadBuilt(), 60_000);
    return () => window.clearInterval(id);
  }, [loadBuilt]);
  const ownedRef = useRef<Map<number, boolean>>(new Map());
  useEffect(() => {
    ownedRef.current = new Map([...economy.owners].map(([id, o]) => [id, o.mine]));
    if (rendererRef.current) rendererRef.current.owned = ownedRef.current;
  }, [economy.owners]);
  // residents get the land registry with their wallet; a guest asks for it here
  const { refresh: refreshLand } = economy;
  useEffect(() => {
    if (status === "guest") void refreshLand();
  }, [status, refreshLand]);
  const city = useMemo(sharedWorld, []);
  const isle = useMemo(() => isleEnds(city), [city]);
  // a veiled land opens by itself once its city project is done (the Bridge charts Terra Incognita):
  // the mist lifts, its districts are named on the map and its plots can be picked and bought
  const [veilGen, setVeilGen] = useState(0);
  useEffect(() => {
    void fetchProjects().then((r) => {
      if (r.ok && setProjectsDone(r.data.projects.filter((p) => p.status === "done").map((p) => p.key))) {
        rendererRef.current?.refreshFog();
        setVeilGen((g) => g + 1);
      }
      const sb = r.ok ? r.data.projects.find((p) => p.key === SIGNAL) : undefined;
      if (sb) {
        setIslePct(sb.pct);
        isleBridgeRef.current = { ...ISLE_BRIDGE, pct: sb.pct, label: tisle.label };
        if (rendererRef.current) rendererRef.current.isleBridge = isleBridgeRef.current;
      }
      const b = r.ok ? r.data.projects.find((p) => p.key === "bridge") : undefined;
      // the bridge is drawn where it crosses to the veiled land, measured on the world as generated
      const site = bridgeSite(city);
      if (!b || !site) return;
      setBridgePct(b.pct);
      bridgeRef.current = { ...site, pct: b.pct, label: tp.projects.bridge.label };
      if (rendererRef.current) rendererRef.current.bridge = bridgeRef.current;
    });
  }, [city, tp, tisle]);
  // the Star Caravan: the merchant camps on the plaza while he is in town
  const tcar = caravanStrings(language);
  const caravanRef = useRef<{ x: number; y: number; label: string } | null>(null);
  const caravanSeen = useRef(false);
  const [caravan, setCaravan] = useState<{ here: boolean; until: number } | null>(null);
  const [nowTick, setNowTick] = useState(() => Date.now());
  useEffect(() => {
    let stop = false;
    const load = async () => {
      const r = await fetchCaravan();
      if (stop || !r.ok) return;
      const skew = r.data.now - Date.now() / 1000;
      const until = (r.data.here ? r.data.leaves ?? r.data.now : r.data.next) - skew;
      setCaravan({ here: r.data.here, until });
      caravanRef.current = r.data.here ? { ...caravanSpot(city.center), label: `✦ ${tcar.merchant}` } : null;
      if (rendererRef.current) rendererRef.current.caravan = caravanRef.current;
      // from the caravan page: look at his camp
      if (caravanRef.current && !caravanSeen.current && new URLSearchParams(window.location.search).get("caravan")) {
        caravanSeen.current = true;
        rendererRef.current?.focusPoint(caravanRef.current.x, caravanRef.current.y, 1.2);
      }
    };
    void load();
    const id = window.setInterval(load, 60_000);
    const tick = window.setInterval(() => setNowTick(Date.now()), 30_000);
    return () => {
      stop = true;
      window.clearInterval(id);
      window.clearInterval(tick);
    };
  }, [tcar, city]);
  const rendererRef = useRef<WorldRenderer | null>(null);
  // islands that residents raise on their water plots (server/build/islands.sql)
  const { islands, gen: landGen, reload: loadIslands, works: landWorks } = useIslands(city, rendererRef);
  // piers on the shore (server/build/piers.sql): drawn on the map, priced into boats
  const [piers, setPiers] = useState<Map<number, Pier>>(new Map());
  const [pierRules, setPierRules] = useState<PierRules>(DEFAULT_PIER_RULES);
  const piersRef = useRef<Map<number, Pier>>(new Map());
  const loadPiers = useCallback(async () => {
    const r = await fetchPiers();
    if (!r) return;
    piersRef.current = r.piers;
    setPiers(r.piers);
    setPierRules(r.rules);
  }, []);
  useEffect(() => {
    void loadPiers();
    const id = window.setInterval(() => void loadPiers(), 60_000);
    return () => window.clearInterval(id);
  }, [loadPiers]);
  useEffect(() => {
    setPierIndex(city, piers, (id) => !!economy.owners.get(id)?.mine, pierRules);
    rendererRef.current?.setPiers(pierDraw(city, piers.values()));
  }, [city, piers, pierRules, economy.owners]);
  // workers: NPC residents walking from homes to the companies and fields of their owner
  const workersRef = useRef<Walker[]>([]);
  useEffect(() => {
    let stop = false;
    const load = async () => {
      const groups = await loadStaff(true);
      if (stop) return;
      workersRef.current = staffPlan(city, groups).walkers;
      if (rendererRef.current) rendererRef.current.workers = workersRef.current;
    };
    void load();
    const id = window.setInterval(load, 120_000);
    return () => {
      stop = true;
      window.clearInterval(id);
    };
  }, [city]);
  const [params, setParams] = useSearchParams();
  // the walk in the forest: the card with the basket is open
  const [walk, setWalk] = useState(() => new URLSearchParams(window.location.search).get("forest") === "1");

  // --- where the resident stands, and the transport network -----------------
  const [net, setNet] = useState<NetworkInfo | null>(null);
  const [me, setMe] = useState<Location | null>(null);
  const [travelling, setTravelling] = useState(false);
  const travellingRef = useRef(false);
  const centred = useRef(false);
  const [myAvatar] = useMyAvatar(session, player?.email);
  const avatar = useMemo(() => avatarOf(myAvatar, dropHue(player?.email ?? "guest")), [myAvatar, player?.email]);
  const hue = avatar.hue;
  const placeDrop = useCallback(
    (loc: Location | null) => {
      const r = rendererRef.current;
      if (!r) return;
      r.player = loc ? { x: loc.x, y: loc.y, hue, label: tt.you, style: avatar.style } : null;
    },
    [hue, avatar.style, tt.you],
  );
  // a new avatar or colour shows at once, where the resident stands
  useEffect(() => {
    const r = rendererRef.current;
    if (r?.player) {
      r.player.hue = hue;
      r.player.style = avatar.style;
    }
  }, [hue, avatar.style]);

  // --- the other residents: real people, where they really are --------------
  const tres = residentsStrings(language);
  const tcodex = codexStrings(language);
  const ttitles = titleStrings(language);
  const mapTitles = useMapTitles(session);
  const mapTitlesRef = useRef(mapTitles);
  useEffect(() => {
    mapTitlesRef.current = mapTitles;
    if (rendererRef.current) rendererRef.current.titles = mapTitles;
  }, [mapTitles]);
  const [crowd, setCrowd] = useState<ResidentsMap | null>(null);
  const [showCrowd, setShowCrowd] = useState(true);
  const companionRef = useRef<string | null>(null);
  const crowdRef = useRef<ReturnType<typeof spread<ResidentsMap["residents"][number] & { hue: number }>>>([]);
  useEffect(() => {
    if (!session) return;
    let stop = false;
    const load = async () => {
      if (document.hidden) return;
      const r = await fetchResidents(session);
      if (stop || !r.ok) return;
      setCrowd(r.data);
      crowdRef.current = spread(r.data.residents.map((x) => ({ ...x, hue: x.hue ?? dropHue(x.key) })));
      companionRef.current = r.data.companion ?? null;
      if (typeof r.data.rank === "number") {
        rankRef.current = r.data.rank;
        writeCachedRank(r.data.rank);
      }
      if (rendererRef.current) {
        rendererRef.current.myRank = rankRef.current;
        rendererRef.current.residents = crowdRef.current;
        rendererRef.current.myCompanion = companionRef.current;
      }
    };
    void load();
    const id = window.setInterval(load, 30_000);
    const onShow = () => !document.hidden && void load();
    document.addEventListener("visibilitychange", onShow);
    return () => {
      stop = true;
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", onShow);
    };
  }, [session]);
  // a Resident+ subscription paid on this phone whose answer was lost (nothing happens outside the Android app)
  useEffect(() => {
    if (session) void settlePlus(session);
  }, [session]);
  useEffect(() => {
    if (rendererRef.current) rendererRef.current.showResidents = showCrowd;
  }, [showCrowd]);
  const loadNetwork = useCallback(async () => {
    const r = await fetchNetwork(session);
    if (!r.ok) {
      if (r.error === "session") signOut();
      return;
    }
    setNet(r.data);
    if (rendererRef.current) rendererRef.current.ports = r.data.hubs.filter((h) => h.kind === "port").map((h) => ({ x: h.x, y: h.y }));
    if (r.data.me && !travellingRef.current) {
      setMe(r.data.me);
      placeDrop(r.data.me);
      // on arrival in the world, the camera looks at the resident's drop
      if (!centred.current && rendererRef.current) {
        centred.current = true;
        if (!params.get("at") && !params.get("plot") && !params.get("caravan")) rendererRef.current.focusPoint(r.data.me.x, r.data.me.y, 0.7);
      }
    }
  }, [session, signOut, placeDrop, params]);
  useEffect(() => {
    void loadNetwork();
    const id = window.setInterval(() => void loadNetwork(), 60_000);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session]);

  // Terra Incognita (under the mist) is not counted until it is charted
  // eslint-disable-next-line react-hooks/exhaustive-deps -- veilGen: the mist lifted
  const charted = useMemo(() => city.plots.filter((p) => p.tiles.length && !isFogDistrict(city, p.district) && p.district !== isle?.b), [city, isle, veilGen, landGen]);
  const landPlots = useMemo(() => charted.filter((p) => !p.water).length, [charted]);

  const wrapRef = useRef<HTMLDivElement>(null);
  // the renderer is made again when the language changes: it takes the drop from these
  const netRef = useRef(net);
  const meRef = useRef(me);
  const hueRef = useRef(hue);
  const rankRef = useRef(readCachedRank());
  const styleRef = useRef(avatar.style);
  styleRef.current = avatar.style;
  const labelRef = useRef(tt.you);
  netRef.current = net;
  meRef.current = me;
  hueRef.current = hue;
  labelRef.current = tt.you;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [selection, setSelection] = useState<Selection>(null);
  // --- home: what I own, standing on my plots (vehicles, boats, decor), and the neighbours' decor ---
  const th = homeStrings(language);
  const home = useHome(session);
  const [arrangement, setArrangement] = useState<Arrangement>(() => loadArrangement(player?.email));
  useEffect(() => setArrangement(loadArrangement(player?.email)), [player?.email]);
  const myPlotIds = useMemo(() => [...economy.owners].filter(([, o]) => o.mine).map(([id]) => id), [economy.owners]);
  // Crypto.com NFTs: buildings stand on their plots, the rest are things (vehicles at home, boats moored, decor)
  const nftThings = useMemo<NftThing[]>(
    () => (home.nft?.me?.owned ?? []).filter((o) => o.kind === "vehicle" || o.kind === "boat" || o.kind === "decor")
      .map((o) => ({ edition: o.edition, asset: o.asset, index: o.index, copies: o.copies, name: o.name, kind: o.kind as NftThing["kind"], plotId: o.plotId, cover: o.cover })),
    [home.nft],
  );
  const nftGallery = useMemo(
    () => (home.nft?.map ?? []).filter((m) => m.kind === "decor").map((m) => ({ plotId: m.plotId, edition: m.edition, asset: m.asset, index: m.index, copies: m.copies, name: m.name, cover: m.cover })),
    [home.nft],
  );
  const nftLooks = useMemo(() => {
    if (!home.nft) return seen.nft;
    const out = new Map<number, Building>();
    for (const m of home.nft.map) {
      const p = city.plots[m.plotId];
      if (p && BUILDING_KINDS.includes(m.kind)) out.set(m.plotId, nftBuilding(city, p, { asset: m.asset, name: m.name, kind: m.kind }));
    }
    return (seen.nft = out);
  }, [city, home.nft]);
  const nftLooksRef = useRef(nftLooks);
  nftLooksRef.current = nftLooks;
  useEffect(() => rendererRef.current?.setNft(nftLooks), [nftLooks]);
  const things = useMemo<Thing[]>(
    () =>
      layoutThings(city, {
        myPlots: myPlotIds,
        built,
        piers,
        vehicles: home.garage?.me?.garage ?? [],
        boats: home.sea?.me?.boats ?? [],
        decor: home.decor?.me?.owned ?? [],
        trips: home.sea?.me?.trips ?? [],
        runs: home.garage?.me?.runs ?? [],
        now: Date.now() / 1000 + home.skew,
        gallery: home.decor?.gallery ?? [],
        nft: nftThings,
        nftGallery,
        arrangement,
        lights: hundred?.wall,
        colorHex: (c) => (c ? COLOR_HEX[c] ?? null : null),
      }),
    // nowTick: a trip that ends shows its badge within half a minute
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [city, myPlotIds, built, piers, home.garage, home.sea, home.decor, nftThings, nftGallery, home.skew, arrangement, hundred, nowTick],
  );
  const thingsRef = useRef<Thing[]>([]);
  thingsRef.current = things;
  useEffect(() => {
    const r = rendererRef.current;
    if (!r) return;
    r.things = things;
    r.thingHue = hue;
    r.tripLeft = seaStrings("en").dur;
    r.thingSkew = home.skew;
  }, [things, hue, home.skew]);
  const myHome = useMemo(() => homePlot(city, myPlotIds, built), [city, myPlotIds, built]);
  const forest = useForest(session, city, myHome, me, built);
  const forestRef = useRef({ ...forest, walk });
  forestRef.current = { ...forest, walk };
  useEffect(() => {
    if (rendererRef.current) rendererRef.current.finds = forest.finds;
  }, [forest.finds]);
  const lastFind = useRef<{ x: number; y: number } | null>(null);
  /** Show the find nearest to the middle of the screen (or to the home, on the first look) above the card. */
  const showFind = useCallback((from?: { x: number; y: number }) => {
    const r = rendererRef.current;
    const { finds, spots } = forestRef.current;
    const at = from ?? lastFind.current ?? spots[0];
    if (!r || !at) return;
    const next = [...finds].sort((a, b) => Math.hypot(a.x - at.x, a.y - at.y) - Math.hypot(b.x - at.x, b.y - at.y)).find((f) => finds.length < 2 || f.x !== at.x || f.y !== at.y);
    if (!next) return;
    lastFind.current = next;
    r.focusTile(next.x, next.y, 1.6);
    r.pan(0, -window.innerHeight * 0.14);
  }, []);
  const walking = walk && !!forest.data && (forest.finds.length > 0 || forest.data.finds.every((f) => f.taken));
  const walkStart = useRef(false);
  useEffect(() => {
    if (!walking) return void (walkStart.current = false);
    if (walkStart.current || !rendererRef.current) return;
    walkStart.current = true;
    showFind(myHome?.anchor ?? undefined);
  }, [walking, myHome, showFind]);
  const pickFind = useCallback((slot: number) => {
    const { finds, gather } = forestRef.current;
    const f = finds.find((q) => q.slot === slot);
    if (!f) return;
    lastFind.current = f;
    setWalk(true);
    walkStart.current = true;
    void gather(slot).then((error) => {
      if (!error) toast.success(tforage.got(tforage.finds[f.kind]), { duration: 1500, position: "top-center" });
      else if (error === "taken") toast(tforage.taken);
      else toast.error(tforage.network);
    });
  }, [tforage]);
  const pickFindRef = useRef(pickFind);
  pickFindRef.current = pickFind;
  useEffect(() => {
    if (!selection && !plotOpen) return;
    quietRef.current = true;
    // the daily briefing waits for the next visit (it is not marked as read)
    setBriefingOpen(false);
    // the tour stays while the resident looks around the map, but not behind an open plot
    if (plotOpen) setTourOpen(false);
  }, [selection, plotOpen]);
  // the map may be (re)made after a plot was picked (deep links): keep it showing that one plot
  const selectedPlotRef = useRef<number | null>(null);
  useEffect(() => {
    selectedPlotRef.current = selection?.kind === "plot" ? selection.plot.id : null;
    const r = rendererRef.current;
    if (r) r.selectedPlot = selectedPlotRef.current;
  }, [selection]);
  const [query, setQuery] = useState("");

  // --- renderer lifecycle ---------------------------------------------------
  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const key = `${language}|${session ?? ""}`;
    const back = kept?.key === key;
    const r = back ? kept!.r : new WorldRenderer(canvas, city, { tower: t.tower });
    if (back) r.adopt(canvas);
    kept = { r, key };
    rendererRef.current = r;
    r.bridge = bridgeRef.current;
    r.isleBridge = isleBridgeRef.current;
    r.isleLabels = [tisle.uncharted, tisle.under];
    r.snowfall = snowOn();
    if (import.meta.env.DEV) (window as unknown as { __world?: WorldRenderer }).__world = r;
    r.civicLabels = { council: ts.chambers.council, assembly: ts.chambers.assembly, directorate: ts.chambers.directorate, mayors: ts.chambers.mayors, bank: tBank.bankTitle, museum: tmuseum.title };
    r.steleLabels = { rome: tfound.steles.rome.name, egypt: tfound.steles.egypt.name, washington: tfound.steles.washington.name, arch: tfound.steles.arch.name };
    r.steleNames = steleNamesRef.current;
    const th = hillStrings(language);
    r.monumentLabels = Object.fromEntries([...MONUMENTS.map((m) => [m.id, tmon.items[m.id][0]]), ...HILLS.map((m) => [m.id, th.items[m.id][0]])]);
    r.monumentOwners = monumentOwnersRef.current;
    r.monumentFree = tmon.free;
    showWallRef.current();
    const size = () => {
      const rect = wrap.getBoundingClientRect();
      r.resize(rect.width, rect.height, Math.min(window.devicePixelRatio || 1, 2));
    };
    size();
    if (builtRef.current.size) r.setBuilt(builtRef.current);
    if (nftLooksRef.current.size) r.setNft(nftLooksRef.current);
    r.setLandWorks(workTiles(city, landWorks.current));
    if (piersRef.current.size) r.setPiers(pierDraw(city, piersRef.current.values()));
    if (lanternsRef.current.homes.length || lanternsRef.current.ribbons.size) r.setLanterns(lanternsRef.current.homes, lanternsRef.current.ribbons, lanternsRef.current.founders);
    r.owned = ownedRef.current;
    r.selectedPlot = selectedPlotRef.current;
    r.attractions = attractionsRef.current;
    [r.sales, r.saleWord] = [salesRef.current.signs, salesRef.current.word];
    r.finds = forestRef.current.finds;
    if (fieldsRef.current.map.size) r.setFields(fieldsRef.current.map, fieldsRef.current.wilt, Date.now() / 1000 + fieldsRef.current.skew);
    r.residents = crowdRef.current;
    r.titles = mapTitlesRef.current;
    r.things = thingsRef.current;
    r.thingHue = hueRef.current;
    r.workers = workersRef.current;
    r.caravan = caravanRef.current;
    r.myCompanion = companionRef.current;
    r.myRank = rankRef.current;
    if (!back) r.fit();
    centred.current = back;
    if (netRef.current) r.ports = netRef.current.hubs.filter((h) => h.kind === "port").map((h) => ({ x: h.x, y: h.y }));
    if (meRef.current) {
      r.player = { x: meRef.current.x, y: meRef.current.y, hue: hueRef.current, label: labelRef.current, style: styleRef.current };
      if (!new URLSearchParams(window.location.search).get("at") && !new URLSearchParams(window.location.search).get("caravan") && !back) r.focusPoint(meRef.current.x, meRef.current.y, 0.7);
      centred.current = true;
    }
    const ro = new ResizeObserver(size);
    ro.observe(wrap);
    let raf = 0;
    const loop = (time: number) => {
      r.draw(time);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    const clock = window.setInterval(() => r.refreshDaylight(), 5 * 60 * 1000);
    return () => {
      cancelAnimationFrame(raf);
      window.clearInterval(clock);
      ro.disconnect();
      rendererRef.current = null;
    };
    // labels only matter for the tower name; recreate on language change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [city, language]);

  const select = useCallback(
    (s: Selection, focus = false) => {
      setSelection(s);
      const r = rendererRef.current;
      if (!r) return;
      r.selectedPlot = s?.kind === "plot" ? s.plot.id : null;
      r.towerSelected = s?.kind === "tower" && (s.id ?? "first-light") === "first-light";
      r.secondSelected = s?.kind === "tower" && s.id === "second-light";
      r.selectedCivic = s?.kind === "civic" ? s.id : null;
      r.selectedStele = s?.kind === "stele" ? s.id : null;
      r.selectedMonument = s?.kind === "monument" ? s.id : null;
      r.selectedThing = s?.kind === "thing" ? s.id : null;
      if (focus && s?.kind === "hub" && netRef.current) {
        const h = netRef.current.hubs.find((x) => x.id === s.id);
        if (h) r.focusPoint(h.x, h.y, 1);
      }
      if (focus && s?.kind === "plot") {
        r.focusTile(s.plot.anchor.x, s.plot.anchor.y, 1.4);
        // on phones the card covers the lower half: show the plot above it
        if (window.innerWidth < 768) r.pan(0, -window.innerHeight * 0.2);
      }
      if (focus && s?.kind === "tower") {
        if (s.id === "second-light") r.focusSecond();
        else r.focusTower(0.6);
      }
      const next = new URLSearchParams(params);
      // links name the address, which never changes; ids may shift as the world grows
      next.delete("plot");
      next.delete("open");
      next.delete("from");
      if (s?.kind === "plot") next.set("at", s.plot.address);
      else next.delete("at");
      setParams(next, { replace: true, state: OWN_URL });
    },
    [params, setParams, city],
  );

  const showPier = (district: string) => {
    const mid = pierMiddle(district);
    rendererRef.current?.focusPoint(mid.x, mid.y, 1.6);
    if (window.innerWidth < 768) rendererRef.current?.pan(0, -window.innerHeight * 0.2);
    select({ kind: "lanterns", district });
  };

  const showPark = () => {
    const phone = window.innerWidth < 768;
    rendererRef.current?.focusPoint(PARK_MID.x, PARK_MID.y, phone ? 0.62 : 1.15);
    rendererRef.current?.pan(0, phone ? -window.innerHeight * 0.16 : 60);
    select({ kind: "monument", id: null });
  };

  const goWall = () => {
    const phone = window.innerWidth < 768;
    rendererRef.current?.focusPoint(PARK_MID.x + WALL_AT.dx, PARK_MID.y + WALL_AT.dy, phone ? 1.7 : 2);
    rendererRef.current?.pan(0, phone ? -window.innerHeight * 0.2 : 60);
    select({ kind: "wall" });
  };

  const showHills = () => {
    const phone = window.innerWidth < 768;
    rendererRef.current?.focusPoint(HILLS_MID.x, HILLS_MID.y, phone ? 0.42 : 0.85);
    rendererRef.current?.pan(0, phone ? -window.innerHeight * 0.16 : 60);
    select({ kind: "monument", id: null, hills: true });
  };

  const fromPlots = useRef(params.get("from") === "plots");
  // land of an island is on the map only after the server told of it
  const islandLink = useRef<string | null>(null);
  // deep link: /world?at=12 Coral Street (older links: ?plot=123). Links tapped while the map is open count too:
  // the pin in the card of a resident, a plot in the crew panel, "back" of the browser.
  const location = useLocation();
  const navType = useNavigationType();
  const firstLink = useRef(true);
  useEffect(() => {
    const first = firstLink.current;
    firstLink.current = false;
    // the map wrote this address itself, after a tap on it
    if (!first && navType !== "POP" && (location.state as typeof OWN_URL | null)?.ownUrl) return;
    const at = params.get("at");
    const id = Number(params.get("plot"));
    const plot = at ? findPlotByAddress(city, at) : params.get("plot") && Number.isInteger(id) ? city.plots[id] : undefined;
    const pier = at ? pierDistrict(at) : null;
    const place = !!at && (isPark(at) || isHills(at) || at === "wall");
    if (!first && (plot || pier || place)) {
      fromPlots.current = params.get("from") === "plots";
      setArrangeStart(false);
      if (!plot || params.get("open") !== "1") setPlotOpen(null);
    }
    islandLink.current = !plot && at?.startsWith("Island Lot ") ? at : null;
    if (pier) showPier(pier);
    if (at && isPark(at)) showPark();
    if (at && isHills(at)) showHills();
    if (at === "wall") goWall();
    if (plot) select({ kind: "plot", plot }, true);
    // from My plots: straight into the plot window
    if (plot && params.get("open") === "1") setPlotOpen(plot);
    // once for every link
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.key]);
  useEffect(() => {
    const plot = landGen && islandLink.current ? findPlotByAddress(city, islandLink.current) : undefined;
    if (!plot) return;
    islandLink.current = null;
    select({ kind: "plot", plot }, true);
    if (params.get("open") === "1") setPlotOpen(plot);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [landGen]);

  /** Another plot of mine, in the window or on the map as now. Plots of other continents have a map of their own. */
  const goToPlot = (p: OwnedPlot) => {
    const plot = isAbroad(p.id) ? undefined : (findPlotByAddress(city, p.address) ?? city.plots[p.id]);
    if (!plot) return navigate(plotPath(p));
    if (plotOpen) setPlotOpen(plot);
    setArrangeStart(false);
    select({ kind: "plot", plot }, true);
  };
  /** Selling and buying, the same on the card of the map and in the window of the plot; for my own land also the way to my next plot. */
  const plotTrade = (plot: Plot) => {
    const owner = economy.owners.get(plot.id);
    const seller = owner && !owner.mine ? handleIn(owner.name) : null;
    return (
    <>
      {economy.owners.get(plot.id)?.mine && <PlotStepper plots={economy.wallet?.plots ?? []} current={plot.id} label={t.menuPlots} onGo={goToPlot} />}
      <PlotSale
        plotId={plot.id}
        mine={!!economy.owners.get(plot.id)?.mine}
        listing={sales.listings.get(plot.id) ?? null}
        laws={sales.laws}
        free={sales.free}
        decor={things.filter((x) => x.mine && x.group === "decor" && !x.nft && x.plotId === plot.id).length}
        session={session}
        onSignIn={settleIn}
        onExpired={signOut}
        onChanged={async () => void (await Promise.all([sales.refresh(), economy.refresh()]))}
      />
      {seller && (
        <button type="button" onClick={() => (session ? setWho({ handle: seller, plotId: plot.id }) : settleIn())}
          className="flex min-h-10 w-full items-center justify-center gap-2 rounded-md border border-amber-300/50 px-3 text-sm font-semibold text-amber-100 hover:bg-amber-300/10">
          <Handshake className="h-4 w-4 text-amber-300" />
          {peopleStrings(language).offer}
        </button>
      )}
    </>
    );
  };

  // --- rotation: buttons, Q / E keys, right-drag, two-finger twist -----------
  const rotate = useCallback((dir: 1 | -1) => rendererRef.current?.rotate(dir), []);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const el = e.target;
      if (e.ctrlKey || e.metaKey || e.altKey || (el instanceof Element && el.closest("input, textarea, select, [contenteditable]"))) return;
      const k = e.key.toLowerCase();
      if (k === "q") rotate(-1);
      else if (k === "e") rotate(1);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [rotate]);

  // --- pointer input: drag, wheel, pinch, tap --------------------------------
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const pointers = new Map<number, { x: number; y: number }>();
    let moved = 0;
    let pinchDist = 0;
    /** Right mouse button held: horizontal drag turns the map. */
    let spin: { x: number } | null = null;
    /** Two fingers: the angle between them, and how far they have twisted since the last turn. */
    let twistAngle = 0;
    let twisted = 0;
    const SPIN_PX = 90;
    const TWIST_RAD = (35 * Math.PI) / 180;
    const local = (e: PointerEvent | WheelEvent) => {
      const rect = canvas.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    };
    const down = (e: PointerEvent) => {
      canvas.setPointerCapture(e.pointerId);
      if (e.pointerType === "mouse" && e.button === 2) {
        spin = { x: local(e).x };
        return;
      }
      pointers.set(e.pointerId, local(e));
      moved = 0;
      if (pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        pinchDist = Math.hypot(a.x - b.x, a.y - b.y);
        twistAngle = Math.atan2(b.y - a.y, b.x - a.x);
        twisted = 0;
      }
    };
    const move = (e: PointerEvent) => {
      const r = rendererRef.current;
      if (!r) return;
      const p = local(e);
      if (spin) {
        const dx = p.x - spin.x;
        if (Math.abs(dx) >= SPIN_PX && !r.isTurning) {
          r.rotate(dx > 0 ? 1 : -1);
          spin.x = p.x;
        }
        return;
      }
      const prev = pointers.get(e.pointerId);
      if (!prev) {
        // hover (mouse only)
        const pick = r.pick(p.x, p.y);
        r.hoverPlot = pick?.kind === "plot" ? pick.plotId : null;
        canvas.style.cursor = pick?.kind === "find" || pick?.kind === "bridge" || pick?.kind === "caravan" || pick?.kind === "lanterns" || pick?.kind === "thing" || pick?.kind === "resident" || pick?.kind === "plot" || pick?.kind === "tower" || pick?.kind === "civic" || pick?.kind === "stele" || pick?.kind === "monument" || pick?.kind === "park" || pick?.kind === "wall" || pick?.kind === "hills" ? "pointer" : "grab";
        return;
      }
      if (pointers.size === 1) {
        r.pan(p.x - prev.x, p.y - prev.y);
        moved += Math.abs(p.x - prev.x) + Math.abs(p.y - prev.y);
      } else if (pointers.size === 2) {
        pointers.set(e.pointerId, p);
        const [a, b] = [...pointers.values()];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (pinchDist > 0) r.zoomAt(d / pinchDist, (a.x + b.x) / 2, (a.y + b.y) / 2);
        pinchDist = d;
        const ang = Math.atan2(b.y - a.y, b.x - a.x);
        let da = ang - twistAngle;
        if (da > Math.PI) da -= 2 * Math.PI;
        if (da < -Math.PI) da += 2 * Math.PI;
        twistAngle = ang;
        twisted += da;
        if (Math.abs(twisted) >= TWIST_RAD && !r.isTurning) {
          r.rotate(twisted > 0 ? 1 : -1);
          twisted = 0;
        }
        moved += 10;
        return;
      }
      pointers.set(e.pointerId, p);
    };
    const up = (e: PointerEvent) => {
      if (spin && e.pointerType === "mouse" && !pointers.has(e.pointerId)) {
        spin = null;
        return;
      }
      const r = rendererRef.current;
      const p = local(e);
      const wasTap = pointers.size === 1 && moved < 6;
      pointers.delete(e.pointerId);
      if (pointers.size < 2) pinchDist = 0;
      if (!r || !wasTap) return;
      const pick = r.pick(p.x, p.y);
      if (pick?.kind === "find") pickFindRef.current(pick.slot);
      // on a walk a missed tap does not open plots
      else if (forestRef.current.walk && walkStart.current) return;
      else if (pick?.kind === "resident") openResident.current(pick.handle);
      else if (pick?.kind === "caravan") navigate("/caravan");
      else if (pick?.kind === "bridge") select({ kind: pick.isle ? "isle" : "bridge" });
      else if (isle && ((pick?.kind === "tile" && pick.district === isle.b) || (pick?.kind === "plot" && city.plots[pick.plotId].district === isle.b))) select({ kind: "isle" });
      else if (pick?.kind === "lanterns") select({ kind: "lanterns", district: pick.district });
      else if (pick?.kind === "thing") select({ kind: "thing", id: pick.id });
      else if (pick?.kind === "plot" && towerOnPlot(city, pick.plotId)) select({ kind: "tower", id: "second-light" });
      else if (pick?.kind === "plot") select({ kind: "plot", plot: city.plots[pick.plotId] });
      else if (pick?.kind === "tower") select({ kind: "tower", id: pick.id });
      else if (pick?.kind === "civic") select({ kind: "civic", id: pick.id });
      else if (pick?.kind === "stele") select({ kind: "stele", id: pick.id });
      else if (pick?.kind === "monument") select({ kind: "monument", id: pick.id });
      else if (pick?.kind === "wall") select({ kind: "wall" });
      else if (pick?.kind === "park") select({ kind: "monument", id: null });
      else if (pick?.kind === "hills") select({ kind: "monument", id: null, hills: true });
      else if (pick?.kind === "tile") {
        const [reach, hubKind] = HUB_TILES[pick.tile] ?? [0, null];
        const hub = reach
          ? netRef.current?.hubs
              .filter((h) => h.kind === hubKind && Math.max(Math.abs(h.x - pick.x), Math.abs(h.y - pick.y)) <= reach)
              .sort((a, b) => Math.hypot(a.x - pick.x, a.y - pick.y) - Math.hypot(b.x - pick.x, b.y - pick.y))[0]
          : undefined;
        if (hub) select({ kind: "hub", id: hub.id });
        else select({ kind: "tile", tile: pick.tile, district: pick.district });
      }
      else select(null);
    };
    const wheel = (e: WheelEvent) => {
      e.preventDefault();
      const r = rendererRef.current;
      if (!r) return;
      const p = local(e);
      r.zoomAt(Math.exp(-e.deltaY * 0.0015), p.x, p.y);
    };
    canvas.addEventListener("pointerdown", down);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerup", up);
    canvas.addEventListener("pointercancel", up);
    canvas.addEventListener("wheel", wheel, { passive: false });
    const menu = (e: MouseEvent) => e.preventDefault();
    canvas.addEventListener("contextmenu", menu);
    return () => {
      canvas.removeEventListener("contextmenu", menu);
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", up);
      canvas.removeEventListener("wheel", wheel);
    };
  }, [city, isle, select, navigate]);

  /** Send a trip to the server; when it is paid, play it on the map. */
  const go = useCallback(
    async (legs: Leg[], plot: Plot | null) => {
      const r = rendererRef.current;
      if (!session || !me || !net || travellingRef.current) return;
      travellingRef.current = true;
      setTravelling(true);
      // nobody walks on water: the last bit to the plot is by boat when there is water on the way
      const lastWet = plot ? tripMoves(city, net, locationPoint(me), legs, plot.anchor, me.districtId).some((m) => m.leg === -1 && m.mode === "boat") : false;
      const body = [...legs.map((l) => ({ mode: l.mode, to: l.to })), ...(plot ? [{ mode: lastWet ? ("boat" as const) : ("walk" as const), plot: plot.id }] : [])];
      const res = await travel(session, body);
      if (!res.ok) {
        travellingRef.current = false;
        setTravelling(false);
        if (res.error === "session") signOut();
        else toast.error(tt.errors[res.error]);
        return;
      }
      const from = r?.player ? { x: r.player.x, y: r.player.y } : { x: me.x, y: me.y };
      const segs = tripSegments(city, net, from, legs, plot ? plot.anchor : null, me.districtId);
      const arrive = () => {
        travellingRef.current = false;
        setTravelling(false);
        setMe(res.data.me);
        placeDrop(res.data.me);
        if (res.data.visitFee) toast(peopleStrings(language).guestPaid(res.data.visitFee), { icon: "🏡" });
        if (legs.length) toast.success(tt.arrived(res.data.me.district ?? city.districts[res.data.me.districtId]?.name ?? "", res.data.fare));
        for (const e of res.data.explorer ?? []) if (e.prize > 0) toast.success(tt.explorer(e.name, e.prize));
        void economy.refresh();
        void loadNetwork();
      };
      if (r && segs.length) {
        // long trips are watched from above, walks from where the camera is
        if (legs.length && r.camera.scale > 0.45) r.camera.scale = 0.45;
        r.follow = true;
        r.trip = new TripPlayer(segs, arrive);
      } else arrive();
    },
    [session, me, net, city, signOut, tt, placeDrop, economy, loadNetwork, language],
  );

  const findMe = () => {
    const r = rendererRef.current;
    if (!r?.player) return;
    r.focusPoint(r.player.x, r.player.y, Math.max(r.camera.scale, 0.7));
  };

  /** The plot of the current first step, lit up above the card. */
  const showFirst = (id: number) => {
    const r = rendererRef.current;
    const p = city.plots[id];
    if (!r || !p) return;
    r.selectedPlot = id;
    r.focusTile(p.anchor.x, p.anchor.y, 1.4);
    if (window.innerWidth < 768) r.pan(0, -window.innerHeight * 0.12);
  };
  // --- the next goal from NICS, visits to neighbours ---
  const [arrangeStart, setArrangeStart] = useState(false);
  const visitNeighbour = async (skip?: number) => {
    const r = await fetchSocial(session);
    const list = r.ok ? [...r.data.visit, ...r.data.popular].filter((p) => !p.mine && p.id !== skip && city.plots[p.id]) : [];
    if (!list.length) return void toast(th.visitNone);
    const pick = list[Math.floor(Math.random() * list.length)];
    select({ kind: "plot", plot: city.plots[pick.id] }, true);
  };
  const showThing = (f: (x: Thing) => boolean) => {
    const x = things.find((y) => y.mine && f(y));
    if (!x) return false;
    select({ kind: "thing", id: x.id });
    rendererRef.current?.focusPoint(x.x - 0.5, x.y - 0.5, 1.6);
    return true;
  };
  // a new resident sees a short menu; everything opens once they own land and have built or bought a few things
  // New Year Land leads both menus while it runs
  const landItem = landDriveShown() ? [{ to: "/newyear", label: tland.title, tone: "emerald" as const, note: landDrive ? landDriveNote(tland, landDrive) : undefined }] : [];
  const newcomer = !player || myPlotIds.length === 0 || (myBuildings.length === 0 && things.filter((x) => x.mine).length < 2);
  const pendingIncome = myBuildings.reduce((a, b) => a + (b.pending || 0), 0);
  const myFields = fieldList.filter((x) => myPlotIds.includes(x.id));
  const myFieldsReady = myFields.map((x) => x.ready);
  const goal: GoalKey = nextGoal({
    guest: status === "guest" || !player,
    plots: myPlotIds.length,
    buildings: myBuildings.length,
    freeHome,
    pending: pendingIncome,
    fields: myFields.length,
    ripe: myFields.filter((x) => x.ready <= Date.now() / 1000).length,
    things,
    storeUnits: (home.garage?.me?.store ?? []).reduce((a, x) => a + x.units, 0),
    visitedToday: visitedToday(),
  });
  // first steps with NICS: the server checks each step and pays its bonus once; synced whenever the goal moves on
  const [firstSteps, setFirstSteps] = useState<FirstSteps | null>(null);
  const [offerOpen, setOfferOpen] = useState(false);
  const myBoats = things.filter((x) => x.mine && x.group === "boat").length;
  useEffect(() => {
    if (!session || !player || status === "guest") return;
    let live = true;
    void syncFirstSteps(session).then((r) => {
      if (!live || !r) return;
      setFirstSteps(r);
      const paid = r.paidNow.reduce((a, x) => a + x.amount, 0);
      if (paid > 0) {
        toast.success(r.finished ? th.stepsDone(r.steps.reduce((a, x) => a + x.amount, 0)) : th.stepPaid(paid));
        void economy.refresh();
      }
    });
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session, player?.email, status, goal, myPlotIds.length, myFields.length, myBuildings.length, myBoats]);
  const paidNow = first.data?.paid ?? 0;
  useEffect(() => {
    if (!paidNow) return;
    toast.success(th.stepPaid(paidNow));
    void economy.refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [first.data]);
  // the full-screen offer at sign-in comes first of all, over an untouched map; never in the first minutes or from a link to a place
  const [loginOffer, setLoginOffer] = useState(false);
  // the second banner, right after an offer (at sign-in, or while the first field of a newcomer grows): turn notifications on
  const [pushBanner, setPushBanner] = useState(false);
  const offerAsked = useRef(false);
  const offerReady = !!session && !!player && status === "signed-in" && !!first.data && !firstOn && finale === null;
  useEffect(() => {
    if (!offerReady || !session || offerAsked.current) return;
    offerAsked.current = true;
    if (!quietRef.current && offerDue(session)) setLoginOffer(true);
  }, [offerReady, session]);
  // the Starter Pack offer comes once, to residents with land and no home of their own yet
  // in the first minutes, while the first field grows, never between two taps; later the offer at sign-in shows the pack
  const offerTime = finale === null && first.data?.stage === "grow";
  const wantsHome = buildingsKnown && myPlotIds.length > 0 && myBuildings.length === 0 && !freeHome;
  useEffect(() => {
    if (wantsHome && offerTime && player?.email && !starterOfferSeen(player.email)) setOfferOpen(true);
  }, [wantsHome, offerTime, player?.email]);
  // notifications are offered while the first field grows, also when there is no pack to offer before
  useEffect(() => {
    if (offerTime && buildingsKnown && myPlotIds.length > 0 && player?.email && (!wantsHome || starterOfferSeen(player.email)) && !offerOpen) setPushBanner(true);
  }, [offerTime, buildingsKnown, myPlotIds.length, wantsHome, offerOpen, player?.email]);
  // a vote never comes on top of another card, and only one comes by itself per visit
  // on the bench of a pier: evening, and the lights of the shore
  const [bench, setBench] = useState<string | null>(null);
  const benchHome = bench && myHome && city.districts[myHome.district]?.name === bench ? myHome : null;
  const sitDown = (district: string) => {
    select(null);
    setBench(district);
    rendererRef.current?.sit(district, myHome && city.districts[myHome.district]?.name === district ? myHome : null);
    void lookForScrap(session, language, "pier");
  };
  const standUp = () => {
    setBench(null);
    rendererRef.current?.sit(null);
  };
  // who moved in next to my land since I last opened a neighbours' card
  const [seenNeighbours, setSeenNeighbours] = useState(() => Number(localStorage.getItem("aquaterra-neighbours")) || Date.now() / 1000 - 3 * 86400);
  const arrived = useMemo(() => newNeighbour(city, lanterns.homes, economy.owners, seenNeighbours), [city, lanterns, economy.owners, seenNeighbours]);
  const meetNeighbour = () => {
    if (!arrived) return;
    localStorage.setItem("aquaterra-neighbours", String(arrived.since));
    setSeenNeighbours(arrived.since);
    if (hasPier(arrived.district)) showPier(arrived.district);
    else select({ kind: "lanterns", district: arrived.district });
  };
  // the story (src/game/story): the first scene comes by itself once, everything else waits behind the pill and in the tower
  const { story, take: takeStory } = useStory(status === "guest" ? null : session, language);
  const [shown, setShown] = useState<Shown | null>(null);
  // no land yet: the story ends at the first step on the map, not in the tower or the journal (they wait behind the pill)
  const landless = first.data?.stage === "plot" || (!!first.data && !firstOn && !!player && myPlotIds.length === 0);
  const toTower = () => select({ kind: "tower" }, true);
  const goOn = () => {
    if (!story) return;
    const next = nextStep(story);
    if (next === "tower") toTower();
    else setShown(next);
  };
  const storyAsked = useRef(false);
  useEffect(() => {
    if (!story || story.scenes || !player || storyAsked.current || quietRef.current) return;
    storyAsked.current = true;
    setShown(1);
  }, [story, player]);
  // from a notification
  const storyLink = params.get("story");
  useEffect(() => {
    if (!storyLink || !story) return;
    storyAsked.current = true;
    const next = new URLSearchParams(params);
    next.delete("story");
    setParams(next, { replace: true, state: OWN_URL });
    goOn();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storyLink, !!story]);
  const myPier = myHome && hasPier(city.districts[myHome.district]?.name) ? city.districts[myHome.district].name : PIER_DISTRICT;
  const mapFree = shown === null && !bench && !!player && status !== "guest" && !!first.data && !firstOn && !awayShown && !briefingShown && !tourOpen && !offerOpen && !selection && !plotOpen && !walking;
  // in the app: a request for a rating, after a good moment on a free map
  const rate = useRateBanner(mapFree && !voteOpen, loginOffer || pushBanner || offerOpen);
  useEffect(() => {
    if (!mapFree || !votes || voteAsked.current || quietRef.current) return;
    const v = nextVote(votes);
    if (!v) return;
    voteAsked.current = true;
    setVoteOpen(v);
  }, [mapFree, votes]);
  const waitingVote = votes?.signedIn ? votes.open.find((v) => !v.myVote) ?? null : null;
  const ideasToVote = votes?.signedIn ? votes.open.filter((v) => !v.myVote).length : 0;
  const tsupport = supportStrings(language);
  const [supportOpen, setSupportOpen] = useState(false);
  const supportCard = useSupportCard(player?.email, homeStands(myBuildings, nowTick), mapFree && !voteOpen && !supportOpen);
  /** The paid home goes on the first plot of mine that can take it (clearing the starter home of the map). */
  const buildFreeHome = async () => {
    if (!session) return;
    const own = new Set(myBuildings.map((b) => b.plotId));
    const plots = [myHome, ...myPlotIds.map((id) => city.plots[id])].filter((p, i, a) => p && !p.water && !own.has(p.id) && a.indexOf(p) === i);
    for (const p of plots) {
      const r = await buildOn(session, p!.id, "cottage", 0, true);
      if (r.ok) {
        await Promise.all([loadBuilt(), economy.refresh()]);
        select({ kind: "plot", plot: p! }, true);
        return;
      }
      if (r.error !== "not_buildable" && r.error !== "auction" && r.error !== "building") break;
    }
    if (myHome) {
      select({ kind: "plot", plot: myHome });
      setPlotOpen(myHome);
    }
  };
  const onGoal = (g: GoalKey) => {
    if (g === "house" && freeHome) return void buildFreeHome();
    const openHome = () => {
      if (!myHome) return;
      select({ kind: "plot", plot: myHome });
      setPlotOpen(myHome);
    };
    // a home in one tap: a cottage on my plot; if that is not possible here (era, money, site), the plot opens
    if (g === "house" && session && myHome) {
      void buildOn(session, myHome.id, "cottage", 0, false).then(async (r) => {
        if (!r.ok) return openHome();
        await Promise.all([loadBuilt(), economy.refresh()]);
        select({ kind: "plot", plot: myHome });
      });
      return;
    }
    if (g === "settle") settleIn();
    else if (g === "plot") {
      findMe();
      toast(t.hint);
    } else if (g === "house" || g === "income") openHome();
    else if (g === "farm") navigate(myHome ? `/farm?plot=${myHome.id}` : "/farm");
    else if (g === "reap") navigate("/farm");
    else if (g === "decor") navigate("/decor");
    else if (g === "haul") showThing((x) => !!x.ready && x.away?.kind === "fish");
    else if (g === "delivery") showThing((x) => !!x.ready && x.away?.kind === "route");
    else if (g === "fish") showThing((x) => x.group === "boat" && x.kind !== "yacht" && !x.away);
    else if (g === "vehicle") navigate("/garage");
    else if (g === "route") navigate("/garage?tab=routes");
    else if (g === "boat") navigate("/sea");
    else if (g === "visit") void visitNeighbour();
    else navigate("/quests");
  };

  const zoom = (f: number) => {
    const r = rendererRef.current;
    const wrap = wrapRef.current;
    if (!r || !wrap) return;
    const rect = wrap.getBoundingClientRect();
    r.zoomAt(f, rect.width / 2, rect.height / 2);
  };

  const [streets, setStreets] = useState<Street[]>([]);
  const showStreet = (street: Street) => {
    const mid = street.plots[Math.floor(street.plots.length / 2)];
    setStreets([]);
    select(null);
    rendererRef.current?.focusPoint(mid.anchor.x, mid.anchor.y, 1.4);
    toast.success(street.name);
  };

  const onSearch = (e: FormEvent) => {
    e.preventDefault();
    setStreets([]);
    const pier = pierDistrict(query);
    if (pier) return showPier(pier);
    if (isPark(query)) return showPark();
    if (isHills(query)) return showHills();
    const plot = findPlotByAddress(city, query);
    if (!plot) {
      // a district name: fly to its town centre
      const q = query.trim().toLowerCase();
      // districts under the mist of Terra Incognita have no names yet
      const named = city.districts.filter((x) => !isFogDistrict(city, x.id));
      const d = q.length >= 3 ? named.find((x) => x.name.toLowerCase() === q) ?? named.find((x) => x.name.toLowerCase().includes(q)) : undefined;
      if (d && rendererRef.current) {
        rendererRef.current.focusPoint(d.x, d.y, 1);
        toast.success(d.name);
        return;
      }
      // a street without a house number: fly to the middle of it, or ask which one
      const found = findStreets(city, query, (p) => !isFogDistrict(city, p.district));
      if (found.length === 1) return showStreet(found[0]);
      if (found.length) return setStreets(found.slice(0, 8));
      toast.error(t.notFound);
      return;
    }
    select({ kind: "plot", plot }, true);
  };

  const copyLink = async () => {
    // In the app: the system share sheet, with the website link to this place.
    if (await nativeShare({ title: "AquaTerra World", url: window.location.href })) return;
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success(t.copied);
    } catch {
      /* clipboard may be blocked; the URL bar already has the link */
    }
  };

  const fmt = (n: number) => n.toLocaleString(worldLocale(language));

  return (
    <div className="p-safe fixed inset-0 flex flex-col bg-background text-foreground">
      {/* top bar: one compact row; every place in the city lives in the menu */}
      <header className="z-20 flex items-center gap-2 border-b border-border/60 bg-background/85 px-3 py-2 backdrop-blur md:gap-3 md:px-4">
        <div className="hidden min-w-0 items-center gap-2 lg:flex">
          <h1 className="font-display text-lg font-bold">{t.title}</h1>
        </div>
        <form onSubmit={onSearch} className="flex min-w-0 flex-1 items-center gap-1.5 md:ml-auto md:max-w-xs">
          <div className="relative min-w-0 flex-1">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
              aria-label={t.searchPlaceholder}
              className="h-9 w-full rounded-full border border-input bg-background/60 pl-8 pr-2 text-sm outline-none focus:border-primary"
            />
          </div>
          <button type="submit" className="h-9 shrink-0 rounded-full bg-primary px-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90">
            {t.searchGo}
          </button>
        </form>
        {/* the few that need an eye on them stay in the bar on wider screens */}
        <Link
          to="/state"
          title={ts.commonwealth}
          aria-label={ts.commonwealth}
          className="flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-2.5 text-sm font-semibold relative hidden border-amber-400/50 bg-amber-400/10 text-amber-200 hover:border-amber-300 md:flex"
        >
          <Landmark className="h-4 w-4 text-amber-300" />
          <span className="hidden xl:inline">{ts.commonwealthShort}</span>
          {stateCalls > 0 && <span className="rounded-full bg-emerald-400 px-1.5 text-[11px] font-bold text-black">{stateCalls}</span>}
        </Link>
        {caravan?.here && (
          <Link
            to="/caravan"
            title={tcar.title}
            aria-label={tcar.title}
            className="flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-2.5 text-sm font-semibold hidden animate-pulse border-amber-300 bg-gradient-to-r from-violet-600/40 to-amber-500/30 text-amber-100 md:flex"
          >
            <Tent className="h-4 w-4 text-amber-300" />
            <span className="hidden lg:inline">{`${tcar.short} · ${tcar.span(caravan.until - nowTick / 1000)}`}</span>
          </Link>
        )}
        <NicsChatButton className="flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-2.5 text-sm font-semibold border-cyan-300/50 bg-cyan-400/10 text-cyan-200 hover:border-cyan-200">
          <Cpu className="h-4 w-4 text-cyan-300" />
          <span className="hidden xl:inline">NICS AI</span>
        </NicsChatButton>
        <Link
          to="/shop"
          title={shopStrings(language).title}
          aria-label={shopStrings(language).title}
          className="flex h-9 shrink-0 items-center gap-1.5 rounded-full border-2 border-amber-950/70 bg-gradient-to-b from-[#ffe25f] to-[#ff9a1a] px-2.5 text-sm font-extrabold text-[#3b1d00] shadow-[inset_0_-2px_0_rgba(150,70,0,0.35)] hover:brightness-110"
        >
          <Store className="h-4 w-4" />
          <span className="hidden lg:inline">{shopStrings(language).title}</span>
        </Link>
        {player && <TideChip className="hidden md:flex" />}
        {player && (
          <Link
            to="/profile"
            title={player.council ? `${ta.councilName} · ${player.council.title}` : ta.profile}
            aria-label={ta.profile}
            className={`hidden h-9 max-w-[12rem] shrink-0 items-center gap-1.5 rounded-full border bg-background/60 px-2.5 text-sm md:flex ${player.council ? "border-amber-400/70 text-amber-200 hover:border-amber-300" : "border-border hover:border-primary"}`}
          >
            {player.council ? <Crown className="h-4 w-4 shrink-0 text-amber-300" /> : <UserRound className="h-4 w-4 shrink-0 text-primary" />}
            <span className="hidden truncate lg:inline">{player.displayName || ta.noName}</span>
          </Link>
        )}
        <SoundButton />
        <WorldMenu
          label={t.menu}
          title={t.title}
          subtitle={t.menuSubtitle}
          alert={stateCalls > 0 || dealsWaiting > 0 || ideasToVote > 0 || !!caravan?.here}
          starter={
            newcomer
              ? {
                  title: th.menuStart,
                  items: [
                    ...landItem,
                    { to: "/market", label: t.menuMarket, tone: "emerald" as const },
                    { to: "/sea", label: tsea.short, tone: "sky" as const },
                    { to: "/garage", label: tgarage.short, tone: "orange" as const },
                    { to: "/decor", label: tdecor.short, tone: "pink" as const },
                    { to: "/farm", label: tfarm.short, tone: "emerald" as const },
                    { to: "/kitchen", label: tforage.short, tone: "orange" as const },
                    { to: "/quests", label: tq.short, tone: "sky" as const },
                    { to: "/square", label: tsocial.short, tone: "emerald" as const },
                    { to: "/state/codex", label: tcodex.title, tone: "amber" as const },
                    { to: "/titles", label: ttitles.title, tone: "amber" as const },
                  ],
                  more: th.menuAll,
                  less: th.menuLess,
                  note: th.menuOpens,
                }
              : undefined
          }
          top={
            player ? (
              <>
                <Link
                  to="/profile"
                  className={`flex h-9 min-w-0 max-w-[60%] items-center gap-1.5 rounded-full border bg-background/60 px-2.5 text-sm ${player.council ? "border-amber-400/70 text-amber-200" : "border-border"}`}
                >
                  {player.council ? <Crown className="h-4 w-4 shrink-0 text-amber-300" /> : <UserRound className="h-4 w-4 shrink-0 text-primary" />}
                  <span className="truncate">{player.displayName || ta.noName}</span>
                </Link>
                <TideChip />
              </>
            ) : undefined
          }
          first={[
            { to: "/tech", label: t.menuTech, tone: "cyan" },
            ...(player ? [{ to: "/plots", label: t.menuPlots, tone: "amber" as const }] : []),
            { to: "/state/votes", label: stepWords(language).voting, tone: "emerald", count: stateCalls },
            { to: "/ideas", label: t.menuIdeas, tone: "cyan", count: ideasToVote },
            { to: "/prices", label: priceWords(language).menu, tone: "orange" },
          ]}
          support={canSupport ? { label: tsupport.menu, onOpen: () => setSupportOpen(true) } : undefined}
          sections={[
            {
              title: t.menuEconomy,
              items: [
                ...landItem,
                { to: "/market", label: t.menuMarket, tone: "emerald" },
                { to: "/news", label: tnews.short, tone: "sky" },
                { to: "/farm", label: tfarm.short, tone: "emerald" },
                { to: "/sea", label: tsea.short, tone: "sky" },
                { to: "/industry", label: t.menuIndustry, tone: "orange" },
                ...(player ? [{ to: "/workers", label: sendAllStrings(language).title, tone: "amber" as const }] : []),
                { to: "/workshop", label: t.menuWorkshop, tone: "amber" },
                { to: "/freight", label: tfreight.short, tone: "amber" },
                { to: "/agency", label: tagency.short, tone: "amber" },
                ...(player ? [{ to: "/offers", label: peopleStrings(language).offers, tone: "amber" as const, count: dealsWaiting }] : []),
                { to: "/estates", label: testate.short, tone: "indigo" },
                { to: "/decor", label: tdecor.short, tone: "pink" },
                { to: "/kitchen", label: tforage.short, tone: "orange" },
                { to: "/bonds", label: tbonds.short, tone: "violet" },
              ],
            },
            {
              title: t.menuCity,
              items: [
                ...(player ? [{ to: "/career", label: t.menuCareer, tone: "cyan" as const }] : []),
                { to: "/state", label: ts.commonwealthShort, tone: "amber" },
                { to: "/state/codex", label: tcodex.title, tone: "amber" },
                { to: "/titles", label: ttitles.title, tone: "amber" },
                { to: "/quests", label: tq.short, tone: "sky" },
                { to: "/hunt", label: thunt.short, tone: "amber" },
                { to: "/contest", label: tcontest.short, tone: "amber" },
                { to: "/plus", label: tplus.title, tone: "amber" },
                { to: "/founders", label: tfound.short, tone: "amber" },
                { to: "/naming", label: tnaming.short, tone: "amber" },
                { to: "/season", label: tseason.short, tone: "violet" },
                { to: "/census", label: tcensus.short, tone: "emerald" },
                { to: "/guilds", label: tguild.short, tone: "fuchsia" },
                { to: "/garage", label: tgarage.short, tone: "orange" },
                { to: "/storm", label: tstorm.short, tone: "sky" },
                { to: "/square", label: tsocial.short, tone: "emerald" },
                { to: "/museum", label: tmuseum.short, tone: "cyan" },
                {
                  to: "/caravan",
                  label: tcar.short,
                  tone: "violet",
                  live: !!caravan?.here,
                  note: caravan?.here ? `${t.menuHere} · ${tcar.span(caravan.until - nowTick / 1000)}` : undefined,
                },
                { to: "/arcade", label: tg.arcade, tone: "fuchsia" },
                { to: "/mind", label: t.menuMind, tone: "cyan" },
              ],
            },
            {
              title: t.menuHeritageGroup,
              items: [
                ...(isPlayBuild ? [] : [{ to: "/heritage", label: t.menuHeritage, tone: "cyan" as const }]),
                ...(isPlayBuild ? [] : [{ to: "/nft", label: nftStrings(language).short, tone: "amber" as const }]),
                { to: "/rainbowland", label: rainbowStrings(language).title, tone: "pink" },
                { to: "/orbit", label: to.short, tone: "indigo" },
              ],
            },
            {
              title: t.menuMore,
              items: [
                { to: "/roads", label: tr.title, tone: "emerald" },
                { to: "/orders", label: t.menuOrders, tone: "sky" },
                { to: "/rich", label: t.menuRich, tone: "amber" },
              ],
            },
          ]}
        />
      </header>

      {/* canvas */}
      <div ref={wrapRef} className="relative min-h-0 flex-1 touch-none select-none">
        <canvas ref={canvasRef} className="absolute inset-0 cursor-grab" />
        <Garland className="top-0 z-[5]" />

        <PlaceLine world={city} renderer={rendererRef} covered={!!selection || !!voteOpen}>
          <div className="font-medium text-foreground">{t.stats(landPlots, charted.length - landPlots, city.districts.filter((d) => !isFogDistrict(city, d.id)).length, city.airports.length, city.stations.length)}</div>
          <div className="hidden md:block">{t.hint}</div>
        </PlaceLine>
        <NewsStack>
          {!!player && !briefingShown && !awayShown && !tourOpen && !selection && !plotOpen && !bench && <HarvestPill ready={myFieldsReady} />}
          <WinterGift session={session} hidden={briefingShown || firstOn || tourOpen || !!selection || !!plotOpen} onPaid={() => void economy.refresh()} />
          <PromoPill hidden={briefingShown || firstOn || tourOpen || !!selection || !!plotOpen || !!bench} />
          <HundredPill data={hundred} guest={!player} hidden={briefingShown || firstOn || tourOpen || !!selection || !!plotOpen || !!bench} onWall={goWall} />
          <LandDrivePill data={landDrive} hidden={briefingShown || firstOn || tourOpen || !!selection || !!plotOpen} />
          {mapFree && !voteOpen && story && <StoryPill story={story} onClick={goOn} />}
          {mapFree && !voteOpen && arrived && <NeighbourPill district={arrived.district} onClick={meetNeighbour} />}
          {mapFree && !voteOpen && forest.finds.length > 0 && <ForestPill left={forest.finds.length} onClick={() => setWalk(true)} />}
          {mapFree && !voteOpen && waitingVote && <VotePill onClick={() => setVoteOpen(waitingVote)} />}
        </NewsStack>
        {mapFree && !voteOpen && myHome && <HomeArrow home={myHome} renderer={rendererRef} onGo={() => rendererRef.current?.focusTile(myHome.anchor.x, myHome.anchor.y, 1.4)} />}
        {streets.length > 0 && (
          <div className="absolute left-3 right-14 top-3 z-20 max-w-sm overflow-hidden rounded-lg border border-border bg-background/95 shadow-2xl backdrop-blur">
            {streets.map((x) => (
              <button key={`${x.district}${x.name}`} onClick={() => showStreet(x)} className="flex min-h-11 w-full items-center border-b border-border px-3 text-start text-sm last:border-0 hover:bg-cyan-400/10">
                <span dir="ltr" className="truncate">{x.district} › <span className="font-semibold">{x.name}</span></span>
              </button>
            ))}
          </div>
        )}
        {shown !== null && story && session && (
          <StoryLayer shown={shown} story={story} session={session} take={takeStory} newcomer={landless} onShow={setShown} onTower={toTower}
            onPier={() => { setShown(null); showPier(myPier); }}
            onVisit={() => { setShown(null); select({ kind: "lanterns", district: myPier }); }} />
        )}
        {who && session && <ResidentCard key={`${who.handle}:${who.plotId ?? ""}`} handle={who.handle} plotId={who.plotId} session={session} onClose={() => setWho(null)} />}
        {bench && <BenchBar lit={homesOf(city, lanterns.homes, bench).length} home={!!benchHome} onStand={standUp} />}
        {mapFree && voteOpen && (
          <VoteWindow
            vote={voteOpen}
            onVoted={(v) => {
              replaceVote(v);
              setVoteOpen(v);
            }}
            onClose={() => setVoteOpen(null)}
          />
        )}

        <MapTools>
          {[
            { icon: ZoomIn, label: "+", on: () => zoom(1.4) },
            { icon: ZoomOut, label: "−", on: () => zoom(1 / 1.4) },
            { icon: Maximize2, label: t.fitMap, on: () => rendererRef.current?.fit() },
            { icon: RotateCcw, label: t.rotateLeft, on: () => rotate(-1) },
            { icon: RotateCw, label: t.rotateRight, on: () => rotate(1) },
            { icon: Landmark, label: t.secondTower, on: () => select({ kind: "tower", id: "second-light" }, true) },
            { icon: Building2, label: t.tower, on: () => select({ kind: "tower" }, true) },
            ...(player ? [{ icon: HelpCircle, label: tTour.label, on: () => { select(null); setTourOpen(true); } }] : []),
          ].map(({ icon: Icon, label, on }) => (
            <button
              key={label}
              onClick={on}
              aria-label={label}
              title={label}
              className="flex h-11 w-11 items-center justify-center rounded-md border border-border bg-background/85 backdrop-blur hover:border-primary md:h-9 md:w-9"
            >
              <Icon className="h-4 w-4" />
            </button>
          ))}
        </MapTools>

        {session && firstOn && first.data && !tourOpen && !offerOpen && !selection && !plotOpen && (
          <div className="absolute inset-x-0 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-20 flex justify-center md:inset-x-auto md:right-3">
            <FirstDayCard session={session} name={player?.displayName ?? undefined} data={first.data} reload={first.reload} onShow={showFirst} onChanged={() => { setFieldsKey((k) => k + 1); setLandKey((k) => k + 1); void economy.refresh(); }}
              onSessionEnd={signOut} finale={finale} onFinale={setFinale} onClose={() => setFinale(null)} />
          </div>
        )}
        {/* one row at the bottom of a phone; on a wide screen each has its own corner */}
        <div className={`pointer-events-none absolute inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] items-end gap-2 md:contents [&>*]:pointer-events-auto ${status === "guest" || selection ? "hidden" : "flex"}`}>
          {me && (
            <button
              onClick={findMe}
              title={tt.findMe}
              aria-label={tt.findMe}
              className="flex h-11 shrink-0 items-center gap-2 rounded-full border border-cyan-300/50 bg-background/85 px-2.5 text-sm backdrop-blur hover:border-cyan-200 md:absolute md:bottom-3 md:left-3 md:h-auto md:max-w-[70%] md:px-3 md:py-1.5"
            >
              <AvatarPreview avatar={avatar} size={22} className="-my-1 shrink-0" rank={rankRef.current} />
              <span className="hidden truncate md:inline">{travelling ? tt.going : tt.youAreIn(me.district ?? city.districts[me.districtId]?.name ?? "")}</span>
            </button>
          )}

          {crowd && (
            <button
              onClick={() => setShowCrowd((v) => !v)}
              title={showCrowd ? tres.hideResidents : tres.showResidents}
              aria-pressed={showCrowd}
              aria-label={crowd.online ? tres.online(crowd.online) : tres.aloneNow}
              className={`flex h-11 shrink-0 items-center gap-1.5 rounded-full border bg-background/85 px-3 text-xs backdrop-blur md:absolute md:left-3 md:h-auto md:max-w-[70%] md:gap-2 md:py-1 ${me ? "md:bottom-14" : "md:bottom-3"} ${showCrowd ? "border-emerald-300/50" : "border-border text-muted-foreground"}`}
            >
              <span className={`h-2 w-2 shrink-0 rounded-full ${crowd.online ? "bg-emerald-400 shadow-[0_0_8px] shadow-emerald-400" : "bg-muted-foreground"}`} />
              <span className="tabular-nums md:hidden">{crowd.online}</span>
              <span className="hidden truncate md:inline">
                {crowd.online ? tres.online(crowd.online) : tres.aloneNow}
                {crowd.recent > crowd.online && <span>{` · ${tres.recent(crowd.recent)}`}</span>}
              </span>
              <Users className="h-3.5 w-3.5 shrink-0 opacity-70" />
            </button>
          )}
          {!bench && player && first.data && !firstOn && status !== "guest" && !briefingShown && !tourOpen && !offerOpen && !selection && !plotOpen && !voteOpen && !supportCard.shown && (
            <div className="min-w-0 md:absolute md:bottom-3 md:right-3 md:z-10">
              <NextGoal key={goal} goal={goal} steps={firstSteps} title={freeHome && goal === "house" ? tpack.buildHome : undefined} text={freeHome && goal === "house" ? tpack.homeReady : undefined}
                extra={goal === "income" ? `${pendingIncome.toLocaleString("en")} TIDE` : undefined} onAction={onGoal} />
            </div>
          )}
        </div>

        {supportCard.shown && (
          <div className="absolute bottom-[4.25rem] left-3 z-10 md:bottom-3 md:left-auto md:right-3">
            <SupportCard onClose={supportCard.close} onOpen={() => { supportCard.close(); setSupportOpen(true); }} />
          </div>
        )}
        {canSupport && <SupportDialog open={supportOpen} onOpenChange={setSupportOpen} />}

        {walking && forest.data && shown === null && !firstOn && !awayShown && !briefingShown && !tourOpen && !selection && !plotOpen && (
          <ForestCard data={forest.data} place={city.districts[city.district[(forest.spots[0]?.y ?? 0) * city.size + (forest.spots[0]?.x ?? 0)]]?.name ?? tforage.toForest} onNext={() => showFind()} onClose={() => setWalk(false)} />
        )}
        {awayShown && shown === null && !tourOpen && !selection && !plotOpen && (
          <AwayCard data={away} world={city} built={built} things={things} hue={hue} onClose={() => setAway(null)}
            onSee={(id) => {
              setAway(null);
              select({ kind: "plot", plot: city.plots[id] }, true);
            }} />
        )}
        {briefingShown && briefing && !tourOpen && !selection && !plotOpen && <Briefing data={briefing} gift={first.data?.gotGift ? "got" : first.data?.gift ? "next" : undefined} onClose={closeBriefing} />}
        {offerOpen && session && player?.email && !briefingShown && !awayShown && !tourOpen && !selection && !plotOpen && (
          <StarterOffer session={session} email={player.email}
            onClose={() => {
              setOfferOpen(false);
              setPushBanner(true);
            }}
            onBought={() => {
              toast(tpack.homeReady);
              void loadBuilt();
            }} />
        )}

        {loginOffer && session && (
          <LoginOffer session={session}
            onClose={(went) => {
              setLoginOffer(false);
              if (!went) setPushBanner(true);
            }}
            onStarter={() => {
              void loadBuilt();
            }} />
        )}

        {pushBanner && session && <PushBanner session={session} onClose={() => setPushBanner(false)} />}
        {rate.open && <RateBanner onClose={rate.close} />}

        {tourOpen && player && !selection && !plotOpen && (
          <Tour email={player.email} balance={economy.wallet?.balance ?? null} onFindMe={findMe} onClose={() => setTourOpen(false)} />
        )}

        {status === "guest" && !bench && !selection && !plotOpen && (
          <div className="absolute inset-x-2 bottom-[max(0.5rem,env(safe-area-inset-bottom))] z-10 mx-auto flex max-w-md items-center gap-3 rounded-xl border border-cyan-400/50 bg-background/90 p-3 shadow-2xl backdrop-blur animate-in fade-in slide-in-from-bottom-4">
            <div className="min-w-0 flex-1">
              <div className="text-sm font-semibold text-cyan-100">{ta.guestTitle}</div>
              <div className="text-xs leading-snug text-muted-foreground">{ta.guestText}</div>
            </div>
            <button onClick={settleIn} className="h-10 shrink-0 rounded-md bg-cyan-400 px-4 text-sm font-semibold text-black hover:bg-cyan-300">
              {ta.guestCta}
            </button>
          </div>
        )}
        {/* selection card: bottom sheet on phones, side card on desktop */}
        {selection && !plotOpen && (
          <aside className="absolute inset-x-2 bottom-[max(0.5rem,env(safe-area-inset-bottom))] z-10 max-h-[58dvh] overflow-auto rounded-xl border border-border bg-background/95 p-3 shadow-2xl backdrop-blur animate-in fade-in slide-in-from-bottom-4 md:inset-x-auto md:bottom-auto md:right-16 md:top-3 md:max-h-[calc(100%-1.5rem)] md:w-80 md:p-4 md:slide-in-from-right-4 md:slide-in-from-bottom-0">
            <button onClick={() => select(null)} aria-label={t.close} className="absolute right-4 top-4 z-10 rounded-md bg-background/80 p-0.5 text-muted-foreground hover:text-foreground md:right-5 md:top-5">
              <X className="h-4 w-4" />
            </button>
            {selection.kind === "plot" && <PlotPreview world={city} plot={selection.plot} built={built} things={things} hue={hue} className="mb-2 h-36 md:mb-2.5 md:h-44" />}
            {isle && (selection.kind === "isle" || (selection.kind === "plot" && selection.plot.district === isle.b)) ? (
              <div className="space-y-3 pr-6">
                <h2 className="font-display text-lg font-bold">{isFogDistrict(city, isle.b) ? tisle.uncharted : ISLE_NAME}</h2>
                <p className="text-sm text-muted-foreground">{isFogDistrict(city, isle.b) ? tisle.veiled : tisle.open}</p>
                {islePct !== null && islePct < 1 && (
                  <Link to="/projects" className="flex min-h-10 w-full items-center justify-center gap-2 rounded-md bg-amber-400 px-3 text-sm font-semibold text-black hover:bg-amber-300">
                    <Hammer className="h-4 w-4 shrink-0" />
                    {tisle.name} · {Math.floor(islePct * 100)}%
                  </Link>
                )}
                {!isFogDistrict(city, isle.b) && (
                  <>
                    <p className="text-xs text-muted-foreground">{tisle.notForSale}</p>
                    {me && net && <TravelOptions world={city} net={net} me={me} target={me.districtId === isle.b ? isle.a : isle.b} balance={economy.wallet?.balance ?? null} busy={travelling} t={tt} onGo={(legs) => void go(legs, null)} />}
                  </>
                )}
              </div>
            ) : selection.kind === "isle" ? null : selection.kind === "plot" ? (
              <>
              {lanterns.founders.has(selection.plot.id) && (
                <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-amber-200">
                  <Gem className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                  <bdi className="truncate">{lanterns.founders.get(selection.plot.id)!.name}</bdi>
                  <span className="font-normal text-amber-100/80">· {tfound.sets.names[lanterns.founders.get(selection.plot.id)!.tier - 1]}</span>
                </p>
              )}
              <PlotCard
                key={selection.plot.id}
                plot={selection.plot}
                world={city}
                t={t}
                te={te}
                fmt={fmt}
                onCopy={copyLink}
                onOpen={() => setPlotOpen(selection.plot)}
                tb={tb}
                owner={economy.owners.get(selection.plot.id) ?? null}
                balance={economy.wallet?.balance ?? null}
                incomeBp={economy.wallet?.params?.income_bp_per_day ?? 100}
                listed={economy.catalog === 0 || selection.plot.id < economy.catalog}
                here={me ? canBuyHere(city, net, me, selection.plot) : true}
                atPlot={me?.plotId === selection.plot.id}
                onSale={sales.listings.has(selection.plot.id)}
                sale={plotTrade(selection.plot)}
                myDistrict={me ? me.district ?? city.districts[me.districtId]?.name ?? "" : ""}
                onOwner={(h) => openResident.current(h)}
                guest={economy.owners.has(selection.plot.id) && !economy.owners.get(selection.plot.id)!.mine ? guestFee(net, selection.plot.id) : null}
                ownFee={
                  session && net?.visit?.max && economy.owners.get(selection.plot.id)?.mine ? (
                    <GuestFeeEditor key={selection.plot.id} session={session} plotId={selection.plot.id} fee={plotFee(net, selection.plot.id)} max={net.visit.max} onSaved={loadNetwork} onExpired={signOut} />
                  ) : null
                }
                walkFare={me && net ? boatsFare(tripMoves(city, net, locationPoint(me), [], selection.plot.anchor, me.districtId)) : 0}
                onWalk={() => (session ? void go([], selection.plot) : settleIn())}
                busy={travelling}
                tt={tt}
                ta={arcadeStrings(language).arcade}
                travel={
                  me && net ? (
                    <TravelOptions
                      world={city}
                      net={net}
                      me={me}
                      target={plotDistrict(city, net, me, selection.plot)}
                      plotAnchor={selection.plot.anchor}
                      balance={economy.wallet?.balance ?? null}
                      busy={travelling}
                      t={tt}
                      onGo={(legs) => void go(legs, selection.plot)}
                    />
                  ) : null
                }
                onBuy={async (plot) => {
                  if (!session) return settleIn();
                  const r = await buyPlot(session, plot.id);
                  if (!r.ok) {
                    if (r.error === "session") signOut();
                    else toast.error(te.errors[r.error]);
                  } else {
                    toast.success(te.bought(plot.address));
                    // New Year Land: the server pays a step together with the purchase
                    setLandKey((k) => k + 1);
                    if (landDriveShown()) void fetchLandDrive(session).then(({ data: d }) => {
                      if (d?.me && r.data.price >= d.minPrice && d.me.paid.includes(d.me.count)) toast.success(tland.reward(d.me.count), { icon: "🎁", action: { label: tland.title, onClick: () => navigate("/newyear") } });
                    });
                    // walk onto the new land (a boat is never called without asking)
                    if (me && net && me.plotId !== plot.id && boatsFare(tripMoves(city, net, locationPoint(me), [], plot.anchor, me.districtId)) === 0) void go([], plot);
                  }
                  await economy.refresh();
                }}
              />
              {!selection.plot.water && city.districts[selection.plot.district] && !isFogDistrict(city, selection.plot.district) && (
                <button onClick={() => { const d = city.districts[selection.plot.district].name; if (hasPier(d)) showPier(d); else select({ kind: "lanterns", district: d }); }}
                  className="mt-2 flex min-h-10 w-full items-center gap-2 rounded-md border border-amber-300/40 px-3 text-start text-sm text-amber-100 hover:bg-amber-300/10">
                  <Users className="h-4 w-4 shrink-0 text-amber-300" />
                  <span className="min-w-0 flex-1 truncate">{lanternStrings(language).neighbours(city.districts[selection.plot.district].name)}</span>
                  <span className="text-xs text-muted-foreground">{neighboursOf(city, lanterns.homes, economy.owners, city.districts[selection.plot.district].name).length}</span>
                </button>
              )}
              {(() => {
                const o = economy.owners.get(selection.plot.id);
                if (!o || o.mine) return null;
                return (
                  <div className="mt-2">
                    <VisitPanel plotId={selection.plot.id} owner={o.name} things={things} session={session} onNext={() => void visitNeighbour(selection.plot.id)} onSignIn={settleIn} />
                  </div>
                );
              })()}
              </>
            ) : selection.kind === "lanterns" ? (
              <LanternCard
                key={selection.district}
                district={selection.district}
                list={neighboursOf(city, lanterns.homes, economy.owners, selection.district)}
                ribbons={lanterns.ribbons}
                address={(id) => city.plots[id]?.address ?? ""}
                session={session}
                onVisit={(id) => city.plots[id] && select({ kind: "plot", plot: city.plots[id] }, true)}
                onSaved={takeLanterns}
                onSit={() => sitDown(selection.district)}
                onSignIn={settleIn}
              />
            ) : selection.kind === "hub" ? (
              (() => {
                const hub = net?.hubs.find((h) => h.id === selection.id);
                if (!hub || !net) return null;
                return (
                  <HubCard
                    hub={hub}
                    world={city}
                    net={net}
                    me={me}
                    balance={economy.wallet?.balance ?? null}
                    busy={travelling}
                    t={tt}
                    onBuy={async (h: HubInfo) => {
                      if (!session) return settleIn();
                      const r = await buyHub(session, h.id);
                      if (!r.ok) {
                        if (r.error === "session") signOut();
                        else toast.error(tt.errors[r.error]);
                      } else toast.success(tt.bought(h.name));
                      await Promise.all([economy.refresh(), loadNetwork()]);
                    }}
                    onGo={(legs) => void go(legs, null)}
                    travel={
                      me ? (
                        <TravelOptions world={city} net={net} me={me} target={hub.district} balance={economy.wallet?.balance ?? null} busy={travelling} t={tt} onGo={(legs) => void go(legs, null)} />
                      ) : null
                    }
                  />
                );
              })()
            ) : selection.kind === "thing" ? (
              (() => {
                const th0 = things.find((x) => x.id === selection.id);
                if (!th0) return <p className="pr-6 text-sm text-muted-foreground">{th.nothingHere}</p>;
                return (
                  <ThingCard
                    thing={th0}
                    home={home}
                    session={session}
                    onChanged={async () => {
                      await Promise.all([home.refresh(), economy.refresh()]);
                    }}
                    onOpenHome={() => {
                      const p = city.plots[th0.plotId];
                      if (p) {
                        select({ kind: "plot", plot: p });
                        setPlotOpen(p);
                      }
                    }}
                    onArrange={th0.group === "boat" ? undefined : () => {
                      const p = city.plots[th0.plotId];
                      if (p) {
                        setArrangeStart(true);
                        select({ kind: "plot", plot: p });
                        setPlotOpen(p);
                      }
                    }}
                  />
                );
              })()
            ) : selection.kind === "stele" ? (
              <SteleCard key={selection.id} id={selection.id} session={session} onNames={showNames} />
            ) : selection.kind === "monument" ? (
              <MonumentCard id={selection.id} hills={selection.hills} session={session} onPick={(id, hills) => select({ kind: "monument", id, hills })} onNames={showNames} visit={(hills) => {
                const to = findPlotByAddress(city, hills ? VISIT.hills : VISIT.park);
                if (!me || !net || !to) return null;
                if (me.plotId !== null && city.plots[me.plotId]?.address.startsWith(hills ? HILLS_NAME : PARK_NAME)) return <p className="text-xs font-medium text-cyan-200">{tt.walked}</p>;
                return <TravelOptions world={city} net={net} me={me} target={plotDistrict(city, net, me, to)} plotAnchor={to.anchor} balance={economy.wallet?.balance ?? null} busy={travelling} t={tt} onGo={(legs) => void go(legs, to)} />;
              }} />
            ) : selection.kind === "wall" ? (
              hundred && <HundredPanel data={hundred} />
            ) : selection.kind === "bridge" ? (
              <div className="space-y-3 pr-6">
                <h2 className="font-display text-lg font-bold">🌉 {tp.projects.bridge.name}</h2>
                <BridgeCard />
                {me && net && (
                  <TravelOptions world={city} net={net} me={me} target={me.districtId === BRIDGE_ENDS.b ? BRIDGE_ENDS.a : BRIDGE_ENDS.b} balance={economy.wallet?.balance ?? null} busy={travelling} t={tt} onGo={(legs) => void go(legs, null)} />
                )}
              </div>
            ) : selection.kind === "civic" ? (
              <CivicCard id={selection.id} open={civicOpen.get(selection.id) ?? []} ts={ts} />
            ) : selection.kind === "tile" && isFogDistrict(city, selection.district) ? (
              <div className="space-y-2 pr-6">
                <h2 className="font-display text-lg font-bold">Terra Incognita</h2>
                <p className="text-sm text-muted-foreground">{t.fog}</p>
                <Link to="/projects" className="flex h-10 w-full items-center justify-center gap-2 rounded-md bg-amber-400 text-sm font-semibold text-black hover:bg-amber-300">
                  <Hammer className="h-4 w-4" />
                  {tp.projects.bridge.name}{bridgePct !== null ? ` · ${Math.floor(bridgePct * 100)}%` : ""}
                </Link>
              </div>
            ) : selection.kind === "tile" ? (
              <div className="space-y-2 pr-6">
                <h2 className="font-display text-lg font-bold">{t.tiles[selection.tile]}</h2>
                {selection.district >= 0 && (
                  <p className="text-sm text-muted-foreground">
                    {city.districts[selection.district].name} · {t.biomes[city.districts[selection.district].biome]}
                  </p>
                )}
                {ROAD_TILES.has(selection.tile) && selection.district >= 0 ? <RoadsHere district={selection.district} /> : <p className="text-xs text-muted-foreground">{t.wild}</p>}
                {selection.district >= 0 && me && net && net.here[String(selection.district)] ? (
                  <p className="text-xs text-cyan-200">{tt.people(net.here[String(selection.district)])}</p>
                ) : null}
                {selection.district >= 0 && me && net && (
                  me.districtId === selection.district ? (
                    <p className="text-xs font-medium text-cyan-200">{tt.here}</p>
                  ) : (
                    <TravelOptions world={city} net={net} me={me} target={selection.district} balance={economy.wallet?.balance ?? null} busy={travelling} t={tt} onGo={(legs) => void go(legs, null)} />
                  )
                )}
              </div>
            ) : (
              <TowerPanel tower={selection.id ?? "first-light"} session={session} language={language}>
                {(selection.id ?? "first-light") === "first-light" && (
                  <>
                    {story && <TowerLift story={story} onShow={(s) => { select(null); setShown(s); }} />}
                    <p className="text-xs text-muted-foreground">
                      {t.aiStatus}: {t.aiStatusValue}
                    </p>
                    <NicsChatButton className="flex h-10 w-full items-center justify-center gap-2 rounded-md bg-cyan-400 text-sm font-semibold text-black hover:bg-cyan-300" />
                    <Link to="/state/council" className="flex items-center gap-1.5 text-sm text-amber-300 hover:underline">
                      <Crown className="h-4 w-4" />
                      {ta.councilName}
                    </Link>
                  </>
                )}
              </TowerPanel>
            )}
          </aside>
        )}
      </div>
      {plotOpen && (
        <PlotView
          key={`${plotOpen.id}:${landGen}`}
          islands={islands}
          world={city}
          plot={plotOpen}
          built={built}
          rules={buildRules}
          freeHome={freeHome}
          lanterns={lanterns}
          onLanterns={takeLanterns}
          mine={myBuildings.find((m) => m.plotId === plotOpen.id) ?? null}
          owner={economy.owners.get(plotOpen.id) ?? null}
          session={session}
          t={tb}
          tw={t}
          piers={piers}
          pierRules={pierRules}
          onChanged={async () => {
            await Promise.all([loadBuilt(), loadPiers(), loadIslands(), economy.refresh()]);
            // a finished home lights its lantern at once
            const l = await fetchLanterns();
            if (l.ok) takeLanterns(l.data);
          }}
          things={things}
          home={home}
          hue={hue}
          arrangeStart={arrangeStart}
          onHomeChanged={async () => {
            await Promise.all([home.refresh(), economy.refresh()]);
          }}
          onArrange={(id, spot) => {
            if (!player?.email) return;
            setArrangement((a) => {
              const next = { ...a };
              if (spot) next[id] = spot;
              else delete next[id];
              saveArrangement(player.email, next);
              return next;
            });
          }}
          trade={plotTrade(plotOpen)}
          onClose={() => {
            // opened from the list of my plots: back to that list, where the next one is a tap away
            if (fromPlots.current) return navigate("/plots");
            // one close: back to the map, not to the small card that was under the window
            setPlotOpen(null);
            setArrangeStart(false);
            select(null);
          }}
        />
      )}
    </div>
  );
};

const CIVIC_CHAMBER: Record<Exclude<CivicId, "bank" | "museum">, string> = { council: "council", assembly: "assembly", directorate: "directorate", mayors: "mayors" };

/** Card of the Bank of First Light on the plaza. */
function BankCard() {
  const { t } = useBankT();
  return (
    <div className="space-y-3 pr-6">
      <div className="flex items-center gap-2">
        <Landmark className="h-5 w-5 text-amber-300" />
        <h2 className="font-display text-lg font-bold">{t.bankTitle}</h2>
      </div>
      <p className="text-sm text-muted-foreground">{t.bankIntro}</p>
      <Link to="/bank" className="flex h-10 w-full items-center justify-center gap-2 rounded-md bg-amber-400 text-sm font-semibold text-black hover:bg-amber-300">
        <Landmark className="h-4 w-4" />
        {t.openBank}
      </Link>
    </div>
  );
}

/** Card of a seat of government on the plaza: what it is, what is open, the way in. */
function CivicCard({ id, open, ts }: { id: CivicId; open: Proposal[]; ts: ReturnType<typeof stateStrings> }) {
  if (id === "bank") return <BankCard />;
  if (id === "museum") return <MuseumCard />;
  return (
    <div className="space-y-3 pr-6">
      <div className="flex items-center gap-2">
        <Landmark className={`h-5 w-5 ${id === "council" ? "text-amber-300" : "text-primary"}`} />
        <h2 className="font-display text-lg font-bold">{ts.chambers[id]}</h2>
      </div>
      <p className="text-sm text-muted-foreground">{ts.chamberAbout[id]}</p>
      {id !== "directorate" && (
        <div>
          <div className={`mb-1 text-sm font-semibold ${open.length ? "text-emerald-300" : "text-muted-foreground"}`}>{ts.openItems(open.length)}</div>
          <ul className="space-y-1 text-sm">
            {open.slice(0, 4).map((p) => (
              <li key={p.id}>
                <Link to={`/state/p/${p.id}`} className="hover:text-primary">· {p.title}</Link>
              </li>
            ))}
          </ul>
        </div>
      )}
      <Link to={`/state/${CIVIC_CHAMBER[id]}`} className="flex h-10 w-full items-center justify-center gap-2 rounded-md bg-amber-400 text-sm font-semibold text-black hover:bg-amber-300">
        <Landmark className="h-4 w-4" />
        {ts.enterChamber}
      </Link>
    </div>
  );
}

function MuseumCard() {
  const { language } = useLanguage();
  const tm = museumStrings(language);
  return (
    <div className="space-y-3 pr-6">
      <div className="flex items-center gap-2">
        <Frame className="h-5 w-5 text-cyan-300" />
        <h2 className="font-display text-lg font-bold">{tm.title}</h2>
      </div>
      <p className="text-sm text-muted-foreground">{tm.intro}</p>
      <Link to="/museum" className="flex h-10 w-full items-center justify-center gap-2 rounded-md bg-gradient-to-r from-cyan-400 to-fuchsia-400 text-sm font-semibold text-black hover:brightness-110">
        <Frame className="h-4 w-4" />
        {tm.enter}
      </Link>
    </div>
  );
}

interface PlotCardProps {
  plot: Plot;
  world: World;
  t: ReturnType<typeof worldStrings>;
  te: ReturnType<typeof economyStrings>;
  fmt: (n: number) => string;
  onCopy: () => void;
  onOpen: () => void;
  tb: ReturnType<typeof buildStrings>;
  owner: PlotOwner | null;
  balance: number | null;
  incomeBp: number;
  /** In the server's land registry, so it can be bought. */
  listed: boolean;
  onBuy: (plot: Plot) => Promise<void>;
  /** The resident stands in this plot's district (land is bought only there). */
  here: boolean;
  atPlot: boolean;
  /** The sale of this plot between residents. */
  sale: React.ReactNode;
  /** Its owner sells it: the price of the owner is shown instead of the registry price. */
  onSale: boolean;
  myDistrict: string;
  onWalk: () => void;
  /** Opens the card of the owner. */
  onOwner: (handle: string) => void;
  /** Guest fee for standing here: 0 when free today, null when there is none. */
  guest: number | null;
  /** On my own plot: the guest fee I ask here. */
  ownFee: React.ReactNode;
  /** TIDE for the boat when there is water between the resident and the plot; 0: a free walk. */
  walkFare: number;
  busy: boolean;
  tt: ReturnType<typeof travelStrings>;
  /** Ways to get here, when the resident is elsewhere. */
  travel: React.ReactNode;
  /** Label of the plot's arcade. */
  ta: string;
}

function PlotCard({ plot, world, t, te, fmt, onCopy, onOpen, tb, owner, balance, incomeBp, listed, onBuy, here, atPlot, sale, onSale, myDistrict, onWalk, onOwner, guest, ownFee, walkFare, busy, tt, travel, ta }: PlotCardProps) {
  const { language } = useLanguage();
  const d = plot.district >= 0 ? world.districts[plot.district] : undefined;
  const price = plotPrice(world, plot);
  const [buying, setBuying] = useState(false);
  // one thing at a time, so the card never needs scrolling
  const [pane, setPane] = useState<"info" | "travel" | "arcade">("info");
  const laws = useLaws();
  const dutyPct = laws?.deal_duty_pct ?? DEFAULT_LAWS.deal_duty_pct;
  const duty = dealDuty(price, dutyPct);
  const short = balance !== null && balance < price + duty ? price + duty - balance : 0;
  const fact = (label: string, value: React.ReactNode, cls = "font-medium", onTap?: () => void) => (
    <div className="min-w-0">
      <dt className="text-[11px] uppercase tracking-wide text-muted-foreground">{label}</dt>
      <dd className={`truncate text-sm ${cls}`}>{onTap ? <button type="button" onClick={onTap} className="flex max-w-full items-center gap-1 hover:underline"><UserRound className="h-3.5 w-3.5 shrink-0" /><span className="truncate">{value}</span></button> : value}</dd>
    </div>
  );
  const small = "inline-flex items-center gap-1 text-xs text-cyan-200 hover:underline disabled:opacity-50";
  return (
    <div className="space-y-2 md:space-y-2.5">
      <div className="flex items-center gap-2 pr-6">
        {plot.water ? <Waves className="h-4 w-4 shrink-0 text-sky-400" /> : <MapPin className="h-4 w-4 shrink-0 text-primary" />}
        <h2 className="truncate font-display text-base font-bold md:text-lg">{plot.address}</h2>
      </div>
      <HonorLine plotId={plot.id} address={plot.address} />
      {pane === "info" ? (
        <dl className="grid grid-cols-2 gap-x-3 gap-y-1 md:gap-y-1.5">
          {fact(t.district, d?.name ?? (plot.water || plot.island !== undefined ? t.openSea : "—"))}
          {fact(t.area, `${fmt(plot.tiles.length * TILE_M2)} ${t.m2}`)}
          {fact(
            t.status,
            owner ? (owner.mine ? te.yours : te.ownedBy(owner.name)) : t.free,
            `font-medium ${owner ? (owner.mine ? "text-amber-300" : "text-rose-300") : "text-emerald-500"}`,
            owner && !owner.mine && handleIn(owner.name) ? () => onOwner(handleIn(owner.name)!) : undefined,
          )}
          {!onSale && fact(te.price, te.tide(price), "font-semibold text-cyan-200")}
        </dl>
      ) : (
        <div className="space-y-2">
          <button onClick={() => setPane("info")} className={small}>
            <ArrowLeft className="h-3.5 w-3.5" />
            {t.cardBack}
          </button>
          {pane === "travel" ? travel : <PlotArcade key={atPlot ? "at" : "away"} plotId={plot.id} />}
        </div>
      )}
      {owner && pane === "info" && sale}
      <div className="flex gap-2">
        <button onClick={onOpen} className="flex h-10 flex-1 items-center justify-center gap-2 rounded-md border border-cyan-400/60 bg-cyan-400/10 text-sm font-semibold text-cyan-100 hover:bg-cyan-400/20">
          <Maximize2 className="h-4 w-4" />
          {tb.openPlot}
        </button>
        {!owner && listed && here && (
          <button
            disabled={buying || short > 0}
            onClick={async () => {
              setBuying(true);
              await onBuy(plot);
              setBuying(false);
            }}
            className="flex h-10 flex-1 items-center justify-center gap-2 rounded-md bg-cyan-400 px-2 text-sm font-semibold text-black hover:bg-cyan-300 disabled:opacity-50"
          >
            {buying ? <Loader2 className="h-4 w-4 animate-spin" /> : <Coins className="h-4 w-4" />}
            <span className="truncate">{buying ? te.buying : te.buy(te.tide(price))}</span>
          </button>
        )}
        {!owner && listed && !here && travel && (
          <button onClick={() => setPane("travel")} className="flex h-10 flex-1 items-center justify-center gap-2 rounded-md bg-cyan-400 px-2 text-sm font-semibold text-black hover:bg-cyan-300">
            <Footprints className="h-4 w-4" />
            {t.cardTravel}
          </button>
        )}
      </div>
      <p className="text-[11px] leading-snug text-muted-foreground md:text-xs">
        {owner
          ? te.yieldNote(dailyIncome(price, incomeBp))
          : !listed
            ? te.notListed
            : !here
              ? tt.buyHereFirst(myDistrict)
              : short > 0
                ? te.needMore(short)
                : duty > 0
                  ? te.dutyNote(duty, dutyPct)
                  : te.yieldNote(dailyIncome(price, incomeBp))}
      </p>
      {ownFee}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
        {here && !atPlot && (
          <button disabled={busy || (walkFare > 0 && balance !== null && balance < walkFare)} onClick={onWalk} className={small} title={walkFare > 0 ? tt.boatNote : undefined}>
            {walkFare > 0 ? <Sailboat className="h-3.5 w-3.5" /> : <Footprints className="h-3.5 w-3.5" />}
            {walkFare > 0 ? tt.boatHere(walkFare) : tt.walkHere}
          </button>
        )}
        {guest !== null && !atPlot && <span className="text-xs text-amber-100/90">🏡 {guest > 0 ? peopleStrings(language).guest(guest) : peopleStrings(language).guestFree}</span>}
        {atPlot && <span className="text-xs font-medium text-cyan-200">{tt.walked}</span>}
        {owner && !here && travel && pane !== "travel" && (
          <button onClick={() => setPane("travel")} className={small}>
            <RoadIcon className="h-3.5 w-3.5" />
            {t.cardTravel}
          </button>
        )}
        {listed && pane !== "arcade" && (
          <button onClick={() => setPane("arcade")} className={small}>
            <Gamepad2 className="h-3.5 w-3.5" />
            {ta}
          </button>
        )}
        <button onClick={onCopy} className={small}>
          <Link2 className="h-3.5 w-3.5" />
          {t.copyLink}
        </button>
      </div>
    </div>
  );
}

/** District a plot is reached through: its own, or for open water the nearest town with a harbour. */
function plotDistrict(world: World, net: NetworkInfo | null, me: Location, plot: Plot): number {
  if (plot.district >= 0) return plot.district;
  const ports = net?.hubs.filter((h) => h.kind === "port") ?? [];
  if (ports.some((h) => h.district === me.districtId)) return me.districtId;
  const near = ports.sort((a, b) => Math.hypot(a.x - plot.anchor.x, a.y - plot.anchor.y) - Math.hypot(b.x - plot.anchor.x, b.y - plot.anchor.y))[0];
  return near?.district ?? 0;
}

/** Same rule as the server: land of this district, or open water from a town with a harbour. */
function canBuyHere(world: World, net: NetworkInfo | null, me: Location, plot: Plot): boolean {
  if (plot.district >= 0) return plot.district === me.districtId;
  return !!net?.hubs.some((h) => h.kind === "port" && h.district === me.districtId);
}

export default City;

/** Honorary name won at the Name Auction for the street of this plot, or for this island. */
function HonorLine({ plotId, address }: { plotId: number; address: string }) {
  const { language } = useLanguage();
  const lot = useHonorName(plotId, address);
  if (!lot?.name) return null;
  return (
    <Link to="/naming" className="-mt-1 block truncate text-xs text-amber-200 hover:underline">
      🪧 {namingStrings(language).honor(lot.name, lot.winner ?? "")}
    </Link>
  );
}
