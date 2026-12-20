"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useTransition } from "react";
import Link from "@/components/ui/link";
import { useRouter } from "next/navigation";
import {
  BookOpenText,
  History,
  ChevronDown,
  Footprints,
  Globe2,
  Hash,
  Layers,
  List,
  MapPin,
  Maximize2,
  Milestone,
  Minus,
  Plus,
  Scale,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type {
  TimelineClaimSource,
  TimelineEventLink,
  TimelinePeriodLink,
  TimelineSource,
  TimelineTrack,
} from "@/types/database";
import type { TimelineEventWithClaims, TimelineFilters, TimelineLinkedRecord } from "@/lib/data/timeline";
import { TIMELINE_WINDOW_CAP } from "@/lib/data/timeline";
import { TimelineCanvas } from "./timeline-canvas";
import { CompareLanes } from "./compare-lanes";
import { TimelineList } from "./timeline-list";
import { FocusSearch } from "./focus-search";
import { SpanRuler } from "./span-ruler";
import { TimelineOverview } from "./timeline-overview";
import { JumpToDate } from "./jump-to-date";
import { interpolateWindow, jumpWindow } from "@/lib/timeline/jump-date";
import { EventDetail } from "./event-detail";
import { PeriodDetail } from "./period-detail";
import { periodExtent, periodMatches, periodRegions, type PeriodWithClaims } from "@/lib/timeline/periods";
import { revealDetailAt } from "@/lib/timeline/reveal-detail";
import { AddEventFlow } from "./add-event-flow";
import {
  loadTimelineEvent,
  loadTimelineWindow,
  loadTagExtent,
  loadFocusExtent,
  markEventSeen,
  searchTimeline,
  seedDeepTimeDataset,
  seedEarlySapiensDataset,
  seedHannibalDataset,
  refreshSeededDatasets,
  seedAtlantisDataset,
  seedLemuriaDataset,
  seedCosmologyDataset,
  seedFloodPhysicalDataset,
  seedFloodMesopotamiaDataset,
  seedFloodEurasiaDataset,
  seedFloodChinaDataset,
  seedFloodSubmergedDataset,
  seedFloodAmericasDataset,
  seedFloodRegionsDataset,
  seedAncientSitesDataset,
  seedEarlyAustraliaDataset,
  seedAncientSitesAmericasDataset,
  seedAncientSitesArtefactsDataset,
  seedAncientSitesSubmergedDataset,
  seedAncientSitesWorkedStoneDataset,
  seedAncientSitesAcceptedDataset,
  seedAncientSitesExcavatedDataset,
  seedGiantsHebrewDataset,
  seedGiantsGreekDataset,
  seedGiantsMesopotamiaDataset,
  seedThirtyThreeVedicDataset,
  seedBrutusAlbionDataset,
  seedSetSutekhDataset,
  seedSacredTreesDataset,
  seedOkomiloDataset,
  seedMoorsOriginsDataset,
  seedHumanOriginsDataset,
  seedSerpentCivilizationsDataset,
  seedRewritingOfHistoryDataset,
  seedBeninDeepPastDataset,
  seedBeninDahomeyDataset,
  seedBeninVodunDataset,
  seedBeninAtlanticDataset,
  seedVodunDiasporaDataset,
  seedSerpentKundaliniDataset,
  seedHorusClaimsDataset,
  checkTimelinePictures,
  bringHotlinkedPicturesIn,
  seedShowcaseEvent,
  seedStarterTracks,
  seedTimePeriods,
} from "./actions";
import {
  TIMELINE_CATEGORIES,
  CHRONOLOGIES,
  TIMELINE_SOURCE_TYPES,
  timelineCategory,
  periodTypeLabel,
} from "@/lib/timeline/taxonomy";
import {
  claimHeadline,
  claimMidpoint,
  clampWindow,
  presentPosition,
  windowAround,
  zoomWindow,
  LOOKBACK_END_YEAR,
  LOOKBACK_SPANS,
  durationParts,
  formatYear,
  claimInterval,
  claimsDisagree,
  lookbackWindow,
  TIMELINE_JUMPS,
  type TimeScale,
  type TimeWindow,
} from "@/lib/timeline/time";
import { timelineSearch, type TimelineUrlState } from "@/lib/timeline/url-state";
import { resolveTrackParam } from "@/lib/timeline/track-link";
import {
  buildFocusGroups,
  currentFocus,
  decodeFocus,
  encodeFocus,
  filtersForFocus,
  focusLinkSearch,
  type FocusChoice,
} from "@/lib/timeline/focus";
import { OKOMILO_TRACK, OKOMILO_TRACK_WINDOW } from "@/lib/timeline/okomilo-avhianwu-benin-seed";

// The timeline page.
//
// It owns exactly one piece of truth — the WINDOW, a range of years — and
// everything else follows from it: what is drawn, what is fetched, what the
// ruler is counting. Moving through time changes the window; the data catches
// up a quarter-second later. That order matters. Fetching first would make
// every drag feel like it was waiting for the network, when in fact the browser
// already has enough to draw the next frame.

const REFETCH_DEBOUNCE_MS = 260;
/** How long a jump takes to fly from where the reader is to where they asked to be. */
const FLIGHT_MS = 650;
/** How long the view has to sit still before the address is rewritten to match it. */
const URL_WRITE_DEBOUNCE_MS = 300;

type Mode = "timeline" | "compare";

function FilterSelect({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (next: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <select
      aria-label={label}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className={cn(
        "cursor-pointer rounded-full border-0 px-3.5 py-2 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        value ? "bg-accent-soft font-medium text-accent" : "bg-muted/60 text-muted-foreground hover:bg-muted"
      )}
    >
      <option value="">{label}</option>
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}

// A SPAN, AS A CARD WITH THE NUMBER BIG.
//
// These were pills reading "5,000 years" in 12px grey — a row of nearly
// identical words that you had to read one at a time to tell apart. The thing
// that distinguishes them is the NUMBER, so the number is what the card is:
// set large, in tabular figures so the digits line up down the row, with the
// unit under it and what you will actually be looking at underneath that.
//
// The caption line does different work on each row and is passed in rather
// than derived: an era card says "Medieval", a look-back card says the years
// it will put on screen.
function SpanCard({
  value,
  unit,
  caption,
  active,
  accent = false,
  icon,
  onClick,
}: {
  value: string;
  unit: string;
  caption: string;
  active?: boolean;
  /** The community's own timeline, which is a different kind of jump from a fixed era. */
  accent?: boolean;
  icon?: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "group shrink-0 basis-[120px] rounded-xl border px-3 py-2.5 text-left transition-colors",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        active
          ? "border-accent bg-accent-soft"
          : accent
            ? "border-transparent bg-accent-soft/60 hover:bg-accent-soft"
            : "border-border bg-card hover:border-accent/60 hover:bg-muted/50"
      )}
    >
      <span
        className={cn(
          "flex items-baseline gap-1 text-[21px] font-semibold leading-none tabular-nums",
          active || accent ? "text-accent" : "text-foreground"
        )}
      >
        {icon}
        {value}
      </span>
      <span className="mt-1.5 block text-[10px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
        {unit}
      </span>
      <span className="mt-1 block truncate text-[11px] font-medium text-muted-foreground">{caption}</span>
    </button>
  );
}

// AN OFFER OF A READY-MADE DATASET.
//
// Three of these now, and they differ only in their words and their action, so
// they are one component. Staff only, and withdrawn once taken: nothing is
// written into a community's timeline that the community did not ask for.
function DatasetOffer({
  title,
  children,
  busyLabel,
  label,
  onAdd,
}: {
  title: string;
  children: React.ReactNode;
  busyLabel: string;
  label: string;
  onAdd: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  return (
    <div className="mt-8 rounded-xl border border-dashed border-border bg-muted/30 p-5">
      <p className="text-sm font-semibold text-foreground">{title}</p>
      <p className="mt-1 max-w-3xl text-sm text-muted-foreground">{children}</p>
      <Button
        type="button"
        variant="secondary"
        className="mt-3"
        disabled={busy}
        onClick={() => {
          setBusy(true);
          setError(null);
          Promise.resolve(onAdd())
            .catch((reason: unknown) => setError(reason instanceof Error ? reason.message : String(reason)))
            .finally(() => setBusy(false));
        }}
      >
        {busy ? busyLabel : label}
      </Button>
      {error && <p className="mt-2 text-sm text-danger">{error}</p>}
    </div>
  );
}

export function TimelineView({
  communitySlug,
  initialEvents,
  initialWindow,
  initialTotal,
  extent,
  markers,
  hasShowcase,
  hasHannibal,
  hasDeepTime,
  hasEarlySapiens,
  periods,
  periodLinks,
  eventLinks,
  linkedRecords,
  archiveWorksByEvent = {},
  hasPeriods,
  hasAtlantis,
  hasLemuria,
  hasCosmology,
  hasFloodPhysical,
  hasFloodMesopotamia,
  hasFloodEurasia,
  hasFloodChina,
  hasFloodSubmerged,
  hasFloodAmericas,
  hasFloodRegions,
  hasAncientSites,
  hasEarlyAustralia,
  hasAncientSitesAmericas,
  hasAncientSitesArtefacts,
  hasAncientSitesSubmerged,
  hasAncientSitesWorkedStone,
  hasAncientSitesAccepted,
  hasAncientSitesExcavated,
  hasGiantsHebrew,
  hasGiantsGreek,
  hasGiantsMesopotamia,
  hasThirtyThreeVedic,
  hasBrutusAlbion,
  hasSetSutekh,
  hasSacredTrees,
  hasOkomilo,
  hasMoorsOrigins,
  hasHumanOrigins,
  hasSerpentCivilizations,
  hasRewritingHistory,
  hasBeninDeepPast,
  hasBeninDahomey,
  hasBeninVodun,
  hasBeninAtlantic,
  vodunDiasporaMissing,
  hasSerpentKundalini,
  hasHorusClaims,
  datasetGaps,
  recordsMissingPictures,
  hannibalNeedsPictures,
  showcaseNeedsPictures,
  citations,
  initialTruncated,
  sources,
  tracks,
  facets,
  canContribute,
  isStaff,
  userId,
  pendingCount,
  initialUrlState,
  seenEventIds,
}: {
  communitySlug: string;
  initialEvents: TimelineEventWithClaims[];
  initialWindow: TimeWindow;
  initialTotal: number;
  /** The stretch this community's events actually occupy. Null when it has none. */
  extent: { from: number; to: number } | null;
  /** One mark per date claim, for the overview bar — positions only. */
  markers: { position: number; category: string }[];
  /** Whether the worked example is already here, so it is offered only once. */
  hasShowcase: boolean;
  /** Whether the Hannibal dataset is already here. True for non-staff, who are never offered it. */
  hasHannibal: boolean;
  /** Whether the Middle Pleistocene dataset is already here. Same rule. */
  hasDeepTime: boolean;
  /** Whether the early Homo sapiens dataset is already here. Same rule. */
  hasEarlySapiens: boolean;
  /** The context bands. Empty for a community that has none, which is fine — the strip works without them. */
  periods: PeriodWithClaims[];
  /** The edges between periods, for "related periods" on the card. */
  periodLinks: TimelinePeriodLink[];
  /** Asserted relationships between records — all of them; the drawer picks out its own. */
  eventLinks: TimelineEventLink[];
  /** The records those edges point at, which are usually outside the window. */
  linkedRecords: TimelineLinkedRecord[];
  /** Event id → the archive texts whose marker it is, for "Read the original text". */
  archiveWorksByEvent?: Record<string, { workKey: string; title: string }[]>;
  /** Whether the fifteen periods are already here. True for non-staff, who are never offered them. */
  hasPeriods: boolean;
  /** Whether the Atlantis dataset is already here. Same rule. */
  hasAtlantis: boolean;
  /** Whether the Lemuria dataset is already here. Same rule. */
  hasLemuria: boolean;
  hasCosmology: boolean;
  hasFloodPhysical: boolean;
  hasFloodMesopotamia: boolean;
  hasFloodEurasia: boolean;
  hasFloodChina: boolean;
  hasFloodSubmerged: boolean;
  hasFloodAmericas: boolean;
  hasFloodRegions: boolean;
  hasAncientSites: boolean;
  hasEarlyAustralia: boolean;
  hasAncientSitesAmericas: boolean;
  hasAncientSitesArtefacts: boolean;
  hasAncientSitesSubmerged: boolean;
  hasAncientSitesWorkedStone: boolean;
  hasAncientSitesAccepted: boolean;
  hasAncientSitesExcavated: boolean;
  hasGiantsHebrew: boolean;
  hasGiantsGreek: boolean;
  hasGiantsMesopotamia: boolean;
  hasThirtyThreeVedic: boolean;
  hasBrutusAlbion: boolean;
  hasSetSutekh: boolean;
  hasSacredTrees: boolean;
  hasOkomilo: boolean;
  hasMoorsOrigins: boolean;
  hasHumanOrigins: boolean;
  hasSerpentCivilizations: boolean;
  hasRewritingHistory: boolean;
  hasBeninDeepPast: boolean;
  hasBeninDahomey: boolean;
  hasBeninVodun: boolean;
  hasBeninAtlantic: boolean;
  /** The Vodun expansion's tracks this community does not have yet, in seeding order. */
  vodunDiasporaMissing: { key: string; label: string }[];
  hasSerpentKundalini: boolean;
  hasHorusClaims: boolean;
  /** Seeded datasets this community has only part of — label, how many, of how many. */
  datasetGaps: { label: string; have: number; total: number }[];
  /** Records here whose dataset defines a picture for them and which have none. */
  recordsMissingPictures: number;
  /** The Hannibal dataset is here, but was taken before it had pictures. */
  hannibalNeedsPictures: boolean;
  /** Its pictures are missing, or point at somebody else's server and don't load. */
  showcaseNeedsPictures: boolean;
  /** Every extra claim→source link in the community, for the detail panel. */
  citations: TimelineClaimSource[];
  initialTruncated: boolean;
  sources: TimelineSource[];
  tracks: TimelineTrack[];
  facets: { people: string[]; civilisations: string[]; categories: string[]; tags: string[] };
  canContribute: boolean;
  isStaff: boolean;
  userId: string | null;
  pendingCount: number;
  /** Scale, selection and filters read from the address (see url-state.ts). */
  initialUrlState: Omit<TimelineUrlState, "window">;
  /** Records this member has opened before. Empty when signed out. */
  seenEventIds: string[];
}) {
  const router = useRouter();

  const [view, setView] = useState<TimeWindow>(initialWindow);
  const [events, setEvents] = useState(initialEvents);
  const [truncated, setTruncated] = useState(initialTruncated);
  const [loading, setLoading] = useState(false);
  // Bumped whenever something was written — closing the add flow, closing an
  // event after approving or deleting it. The window and the filters haven't
  // changed in those moments, so without this the effect below has no reason to
  // re-run and the new entry simply doesn't appear.
  const [reloadToken, setReloadToken] = useState(0);

  // Read straight from props rather than held in state: router.refresh() gives
  // this component new props but keeps its state, so a count in state would go
  // on saying "nothing on it yet" after the first event was added.
  const total = initialTotal;

  const [mode, setMode] = useState<Mode>("timeline");
  // Linear by default, always. A log axis is a distortion — a useful one, but a
  // reader who has not chosen it must never be shown it.
  // (Unless the reader chose it and the address remembers they did.)
  const [scale, setScale] = useState<TimeScale>(initialUrlState.scale);
  const [seeding, setSeeding] = useState(false);
  // Its own flag: the two seed cards can both be on screen, and one spinner
  // for both would put "Adding…" on the button nobody pressed.
  const [seedingHannibal, setSeedingHannibal] = useState(false);
  // EVERY ANSWER THESE BUTTONS GIVE NEEDS A PLACE THAT IS ALWAYS ON THE PAGE.
  //
  // This was seedError: a string, rendered in exactly three places, each one
  // INSIDE a dataset-offer block that withdraws as soon as its dataset is
  // seeded. On a timeline that has been set up, all three are gone — so
  // seventeen call sites wrote their answer into a variable nothing displayed.
  // A failed "Add the Lemuria dataset" said nothing. "Check for corrections"
  // said nothing. The buttons looked broken because, from the outside, they
  // were.
  //
  // The picture check was fixed by giving it its own panel, and that fixed one
  // button out of seventeen. This is the same fix made once, for all of them:
  // one report, one place, stays until dismissed.
  //
  // A TONE, because not every answer is a failure. "Put back 2 missing records"
  // rendered in danger red was the other half of the same bug.
  const [seedReport, setSeedReport] = useState<{ tone: "error" | "note"; text: string } | null>(null);
  // Kept as functions with the old name so the sixteen error call sites read
  // exactly as they did, and so adding a button cannot accidentally reintroduce
  // a string with nowhere to go.
  const setSeedError = (text: string) => setSeedReport({ tone: "error", text });
  const setSeedNote = (text: string) => setSeedReport({ tone: "note", text });
  const seedReportRef = useRef<HTMLDivElement | null>(null);
  // Once per report, not once per render. See the ref on the panel below.
  useEffect(() => {
    if (!seedReport) return;
    seedReportRef.current?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [seedReport]);
  // THE PICTURE REPORT NEEDS ITS OWN STATE AND ITS OWN PLACE ON THE PAGE.
  // It used to write into seedError, which is only rendered inside three of the
  // dataset-offer blocks — so once those datasets were seeded and their offers
  // withdrew, the report had nowhere to appear and the button looked like it
  // did nothing at all.
  const [pictureReport, setPictureReport] = useState<
    | null
    | { kind: "none" }
    | { kind: "all-good"; checked: number }
    | {
        kind: "problems";
        checked: number;
        problems: { slug: string; title: string; where: string; outcome: string; detail: string }[];
      }
    // The failure has to land in the same panel as the answer. Sending it to
    // seedError instead would put it back in the three places that withdraw.
    | { kind: "error"; message: string }
  >(null);
  // Its own panel for the same reason as the picture report above.
  const [hotlinkReport, setHotlinkReport] = useState<
    | null
    | { kind: "error"; message: string }
    | {
        kind: "done";
        broughtIn: number;
        recordsUpdated: number;
        stillWaiting: number;
        leftAlone: number;
        failures: { slug: string; title: string; reason: string }[];
      }
  >(null);
  const [, startSeed] = useTransition();
  // ?track= may name the track by slug as well as by id, so a hand-written or
  // in-code link works in every community. Resolved once, before anything
  // filters on it; arriving on a track opens the list too, because a track's
  // undated records live there and nowhere on the strip.
  const [initialTrackId] = useState(() => resolveTrackParam(initialUrlState.trackId, tracks));
  const [showList, setShowList] = useState(Boolean(initialTrackId));
  // "SEE ALL" FROM A CLUSTER: the strip and the list show only these records
  // until the reader asks for everything back. Kept as the records themselves,
  // not a filter on the loaded window, so panning away never empties it.
  const [showingOnly, setShowingOnly] = useState<TimelineEventWithClaims[] | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [adding, setAdding] = useState(false);

  const [category, setCategory] = useState(initialUrlState.category);
  const [trackId, setTrackId] = useState(initialTrackId);
  const [chronology, setChronology] = useState(initialUrlState.chronology);
  const [sourceType, setSourceType] = useState(initialUrlState.sourceType);
  const [person, setPerson] = useState(initialUrlState.person);
  const [civilisation, setCivilisation] = useState(initialUrlState.civilisation);
  const [tag, setTag] = useState(initialUrlState.tag);
  // How many records carry the tag, and where they sit in time — fetched when
  // the tag changes, so the chip can say "12 records" and frame all of them.
  const [tagExtent, setTagExtent] = useState<{ tag: string; from: number; to: number; count: number } | null>(null);
  const [disputedOnly, setDisputedOnly] = useState(initialUrlState.disputedOnly);
  const [pendingOnly, setPendingOnly] = useState(initialUrlState.pendingOnly);

  const [term, setTerm] = useState("");
  const [results, setResults] = useState<TimelineEventWithClaims[] | null>(null);
  // Scrolled to when the selection changes: a click on the strip can be a long
  // way above the panel, and detail that appears off-screen reads as a click
  // that did nothing — the exact bug the strip had before.
  const detailRef = useRef<HTMLDivElement | null>(null);
  // The band you clicked. A separate slot from `selected` rather than one
  // "thing being read", because a period and an event are different questions
  // and a reader often wants both: which period am I in, and what is this event
  // inside it. Opening one closes the other only where that would be confusing
  // — see selectPeriod.
  // THE ID, NOT THE OBJECT. Holding the period itself meant holding a copy that
  // went stale the moment the server sent a newer one — the same bug the event
  // panel had after a rename. The id is the thing the reader chose; the period
  // is looked up from the current props on every render, so it cannot be old.
  const [selectedPeriodId, setSelectedPeriodId] = useState<string | null>(initialUrlState.period);
  const periodDetailRef = useRef<HTMLDivElement>(null);

  const [selected, setSelected] = useState<TimelineEventWithClaims | null>(
    initialUrlState.focus ? initialEvents.find((event) => event.slug === initialUrlState.focus) ?? null : null
  );
  const [compareTrackIds, setCompareTrackIds] = useState<string[]>(() => tracks.slice(0, 4).map((track) => track.id));

  const filters: TimelineFilters = useMemo(
    () => ({
      category: category || null,
      trackId: trackId || null,
      chronology: chronology || null,
      sourceType: sourceType || null,
      person: person || null,
      civilisation: civilisation || null,
      tag: tag || null,
      disputedOnly,
      includePending: pendingOnly || isStaff,
    }),
    [category, trackId, chronology, sourceType, person, civilisation, tag, disputedOnly, pendingOnly, isStaff]
  );

  // --- The address follows the reader --------------------------------------
  //
  // Position, zoom, selection and filters are written into the URL as they
  // change, so Back from a record's own page — or a reload, or a shared link —
  // lands exactly here rather than on the default window.
  //
  // replaceState, not router.replace: the router would re-run this whole
  // server page (every dataset check, the initial window query) once per pan.
  // The native call updates the address and Next's router keeps in step with
  // it without a round trip. Replace rather than push, because a history entry
  // per drag would make Back step through every pixel the reader moved.
  //
  // Debounced so a drag writes once when it settles, not once per frame.
  // Skipped until something actually changed, so an untouched timeline keeps
  // the address it was opened with.
  const selectedSlug = selected?.slug ?? null;
  const urlState: TimelineUrlState = useMemo(
    () => ({
      window: view,
      scale,
      focus: selectedSlug,
      period: selectedPeriodId,
      category,
      trackId,
      chronology,
      sourceType,
      person,
      civilisation,
      tag,
      disputedOnly,
      pendingOnly,
    }),
    [view, scale, selectedSlug, selectedPeriodId, category, trackId, chronology, sourceType, person, civilisation, tag, disputedOnly, pendingOnly]
  );
  const openedWith = useRef<TimelineUrlState | null>(null);
  useEffect(() => {
    if (openedWith.current === null) {
      openedWith.current = urlState;
      return;
    }
    const handle = setTimeout(() => {
      // Built against the live address so parameters this page does not own
      // are carried along rather than dropped.
      const next = timelineSearch(urlState, window.location.search);
      if (next !== window.location.search) {
        window.history.replaceState(window.history.state, "", `${window.location.pathname}${next}${window.location.hash}`);
      }
    }, URL_WRITE_DEBOUNCE_MS);
    return () => clearTimeout(handle);
  }, [urlState]);

  // --- Progressive loading --------------------------------------------------
  //
  // The window and the filters together are the query. Debounced, because a
  // drag produces one of these per frame and the server is not the thing that
  // should be keeping up with a finger.
  //
  // FETCH WIDER THAN THE SCREEN, AND THEN USUALLY DON'T FETCH AT ALL.
  //
  // Every pan used to be a 260ms wait plus a round trip before anything
  // appeared, and in between the strip showed the previous window's events —
  // which are, by definition, somewhere else — so it looked empty for most of a
  // second on every drag. The fix is not a faster server; it is not asking it.
  //
  // A window's worth of time is loaded either side of what is on screen, so
  // panning up to a full screen in either direction is arithmetic on data the
  // page already holds. Only leaving that loaded stretch costs a request.
  //
  // The padding is only safe while the whole community fits inside the window
  // cap: above that a wider query could hit the cap and silently drop events
  // that are actually in view, so a big timeline keeps the exact-window
  // behaviour it has always had.
  const requestId = useRef(0);
  const loadedRef = useRef<{ from: number; to: number; key: string } | null>(null);

  // AND THE FILTERS ARE APPLIED HERE, NOT THERE.
  //
  // Every press of a category chip was a round trip — "Archaeology" meant
  // waiting on the network to find out which of twenty-eight events say
  // archaeology. Once a window is loaded whole, every filter this page offers
  // can be answered from what is already in memory: a category is a field, a
  // lane is a list of ids on the event, a source type is a lookup in the source
  // list the page was given, and "where sources disagree" is the same function
  // the server runs. So the filters are client-side and instant.
  //
  // The server still does the filtering for a timeline too big to load whole,
  // because there the capped window has to be a window of MATCHING events or
  // the filter would silently show only the first four hundred.
  const canFilterHere = total > 0 && total <= TIMELINE_WINDOW_CAP;
  const serverFilters: TimelineFilters = useMemo(
    () => (canFilterHere ? { includePending: filters.includePending } : filters),
    [canFilterHere, filters]
  );
  const loadKey = `${JSON.stringify(serverFilters)}#${reloadToken}`;

  useEffect(() => {
    const span = view.to - view.from;
    const loaded = loadedRef.current;
    if (loaded && loaded.key === loadKey && view.from >= loaded.from && view.to <= loaded.to) {
      // Already in hand. This is the branch that makes scrolling feel instant.
      setLoading(false);
      return;
    }

    const pad = total > 0 && total <= TIMELINE_WINDOW_CAP ? span : 0;
    const wanted = clampWindow({ from: view.from - pad, to: view.to + pad });

    const id = ++requestId.current;
    const handle = setTimeout(async () => {
      setLoading(true);
      try {
        const payload = await loadTimelineWindow(communitySlug, wanted.from, wanted.to, serverFilters);
        // A slow response for a window the reader has already left must not
        // overwrite a fast one for the window they are in.
        if (id !== requestId.current) return;
        setEvents(payload.events);
        setTruncated(payload.truncated);
        // AND THE OPEN PANEL, which is a copy of one of these events taken at
        // the moment it was clicked. Without this an edit saved from the panel
        // left the panel showing what the event used to be called — the strip
        // reloaded around it and the panel did not.
        setSelected((current) =>
          current ? payload.events.find((event) => event.id === current.id) ?? current : current
        );
        // Remember what this payload actually covers, so the next pan inside it
        // costs nothing. A truncated answer covers only what was asked for.
        loadedRef.current = payload.truncated
          ? { from: view.from, to: view.to, key: loadKey }
          : { from: wanted.from, to: wanted.to, key: loadKey };
      } finally {
        if (id === requestId.current) setLoading(false);
      }
    }, REFETCH_DEBOUNCE_MS);
    return () => clearTimeout(handle);
  }, [communitySlug, view.from, view.to, serverFilters, loadKey, total]);

  // WHOLE TIMELINE — everything this community has, in one frame.
  //
  // Not a fetch. The extent came down with the page, so this is arithmetic on
  // two numbers the client already holds: set the window to span them and the
  // ordinary windowed loader does the rest, on the path it always uses.
  //
  // That matters more than it sounds. The first version of this button read
  // every event through a server action of its own and showed a spinner while
  // it did — a whole second code path, with its own way to be slow and its own
  // way to hang, to answer a question the page could already answer. There is
  // no spinner here because there is nothing to wait for.
  //
  // The padding keeps the earliest and latest events off the very edges, where
  // a marker sits half out of view and reads as cut off.
  const fitEverything = useCallback(() => {
    if (!extent) return;
    const span = Math.max(50, extent.to - extent.from);
    const pad = span * 0.04;
    setView(clampWindow({ from: extent.from - pad, to: extent.to + pad }));
    setMode("timeline");
  }, [extent]);

  // A TAG IS "EVERYTHING FILED WITH THIS", and that is usually spread far
  // wider than the window it was clicked from. The extent is asked for once
  // per tag; framing on it is then the same arithmetic as fitEverything.
  useEffect(() => {
    // A stale extent is harmless: the chip only reads one whose tag matches.
    if (!tag) return;
    let cancelled = false;
    loadTagExtent(communitySlug, tag)
      .then((found) => {
        if (!cancelled) setTagExtent(found ? { tag, ...found } : null);
      })
      .catch(() => {
        if (!cancelled) setTagExtent(null);
      });
    return () => {
      cancelled = true;
    };
  }, [communitySlug, tag]);

  const frameWindow = useCallback((found: { from: number; to: number }) => {
    const span = Math.max(50, found.to - found.from);
    const pad = span * 0.08;
    setView(clampWindow({ from: found.from - pad, to: found.to + pad }));
    setMode("timeline");
  }, []);

  // From a tag on a record: filter to it and frame every record carrying it,
  // keeping the record that was clicked open.
  const showTag = useCallback(
    async (next: string) => {
      setTag(next);
      const found = await loadTagExtent(communitySlug, next).catch(() => null);
      if (found) frameWindow(found);
    },
    [communitySlug, frameWindow]
  );

  // ONE TOPIC, ON ITS OWN, from the dropdown under the heading: that topic's
  // filter set and every other topic filter cleared, framed on the span its
  // dated records cover, with the list open for the records that have no date.
  // Only the latest choice frames the strip — an earlier, slower extent that
  // lands afterwards is dropped.
  const focusRequest = useRef(0);
  const [focusCopied, setFocusCopied] = useState(false);
  const showOnItsOwn = useCallback(
    async (choice: FocusChoice | null) => {
      const request = ++focusRequest.current;
      const next = filtersForFocus(choice);
      setShowingOnly(null);
      setFocusCopied(false);
      setTrackId(next.trackId);
      setCategory(next.category);
      setCivilisation(next.civilisation);
      setTag(next.tag);
      setPerson(next.person);
      if (!choice) return;
      setShowList(true);
      // The Okomilo track keeps the window it was written for, which also
      // takes in the records dated only by "today".
      const okomilo = choice.kind === "track" && tracks.find((track) => track.id === choice.value)?.slug === OKOMILO_TRACK.slug;
      if (okomilo) {
        setView(clampWindow({ ...OKOMILO_TRACK_WINDOW }));
        setMode("timeline");
        return;
      }
      const found = await loadFocusExtent(communitySlug, choice).catch(() => null);
      if (found && request === focusRequest.current) frameWindow(found);
    },
    [communitySlug, frameWindow, tracks]
  );

  // Bring the panel into view when the selection changes — but only when it
  // changes, so scrolling away from an open panel doesn't yank you back on
  // every unrelated re-render.
  // WHICH CARD AM I ON? A row of spans with nothing marked is a row of guesses:
  // the reader has just pressed one and cannot tell which. Matched loosely,
  // because panning a few pixels should not un-select the span you chose, and
  // exactly enough that two neighbouring spans are never both lit.
  const matchesWindow = useCallback(
    (candidate: TimeWindow) => {
      const span = view.to - view.from;
      const tolerance = Math.max(1, span * 0.02);
      return Math.abs(candidate.from - view.from) <= tolerance && Math.abs(candidate.to - view.to) <= tolerance;
    },
    [view.from, view.to]
  );

  // REVEAL THE RECORD WITHOUT TAKING THE STRIP WITH IT.
  //
  // These both used scrollIntoView({ block: "start" }), which aligns the
  // detail to the top of the viewport and so puts the canvas entirely above
  // the fold — you click a card to look at it and lose the instrument you
  // were reading it on. revealDetailAt works out a position that shows the
  // detail and keeps the strip, and returns null when the page should not
  // move at all. See reveal-detail.ts.
  const reveal = useCallback((node: HTMLElement | null) => {
    if (!node) return;
    const target = revealDetailAt({
      detailTop: node.getBoundingClientRect().top + window.scrollY,
      scrollY: window.scrollY,
      viewportHeight: window.innerHeight,
    });
    if (target !== null) window.scrollTo({ top: target, behavior: "smooth" });
  }, []);

  const selectedId = selected?.id ?? null;
  useEffect(() => {
    if (!selectedId) return;
    reveal(detailRef.current);
  }, [selectedId, reveal]);

  // WHAT THIS MEMBER HAS OPENED. Seeded from the server and added to the moment
  // a record is opened — from the strip, a cluster card, the list or a search —
  // so the cluster it came from stops leading with it straight away rather than
  // on the next visit. Written to the account in the background; a failure only
  // costs which record leads a card. Signed-out readers keep no history.
  //
  // The local set is updated DURING RENDER, keyed on the selection changing —
  // React's pattern for state that follows another value — so the card that
  // was clicked re-ranks in the same frame, with no effect-driven second pass.
  const [seenState, setSeenState] = useState<{ last: string | null; ids: ReadonlySet<string> }>(() => ({
    last: null,
    ids: new Set(seenEventIds),
  }));
  if (selectedId && userId && selectedId !== seenState.last) {
    const ids = seenState.ids.has(selectedId) ? seenState.ids : new Set([...seenState.ids, selectedId]);
    setSeenState({ last: selectedId, ids });
  }
  const seen = seenState.ids;
  // The account copy, once per newly opened record.
  const recorded = useRef(new Set(seenEventIds));
  useEffect(() => {
    if (!selectedId || !userId || recorded.current.has(selectedId)) return;
    recorded.current.add(selectedId);
    void markEventSeen(selectedId);
  }, [selectedId, userId]);

  useEffect(() => {
    if (!selectedPeriodId) return;
    reveal(periodDetailRef.current);
  }, [selectedPeriodId, reveal]);

  const periodsById = useMemo(() => new Map(periods.map((period) => [period.id, period])), [periods]);
  const selectedPeriod = selectedPeriodId ? periodsById.get(selectedPeriodId) ?? null : null;

  /** Which periods this one is joined to, and which way round. */
  const relatedPeriods = useMemo(() => {
    if (!selectedPeriod) return [];
    const out: { period: PeriodWithClaims; relation: "contains" | "related"; direction: "parent" | "child" }[] = [];
    for (const link of periodLinks) {
      if (link.from_period_id === selectedPeriod.id) {
        const other = periodsById.get(link.to_period_id);
        if (other) out.push({ period: other, relation: link.relation, direction: "child" });
      } else if (link.to_period_id === selectedPeriod.id) {
        const other = periodsById.get(link.from_period_id);
        if (other) out.push({ period: other, relation: link.relation, direction: "parent" });
      }
    }
    return out;
  }, [selectedPeriod, periodLinks, periodsById]);

  // PERIODS ARE SEARCHABLE BY NAME AND BY ALIAS. "Age of Dinosaurs" and
  // "Mesozoic Era" are one period, and a reader who types either should land on
  // it — not on nothing, and not on a second period somebody created because
  // the search came up empty.
  const periodResults = useMemo(
    () => (term.trim().length >= 2 ? periods.filter((period) => periodMatches(period, term)) : []),
    [periods, term]
  );

  // --- Search ---------------------------------------------------------------
  // Whether a search is running at all is derived from the box, not stored — so
  // clearing it needs no state change and no effect to do the clearing.
  const searching = term.trim().length >= 2;
  useEffect(() => {
    if (!searching) return;
    const handle = setTimeout(async () => {
      setResults(await searchTimeline(communitySlug, term));
    }, 300);
    return () => clearTimeout(handle);
  }, [term, communitySlug, searching]);

  // --- Flying to a date ------------------------------------------------------
  //
  // A jump TRAVELS rather than cuts, so the reader sees which way and how far
  // they went — the difference between being moved and being teleported. The
  // flight is interpolated by interpolateWindow (geometric zoom, log-distance
  // travel), and any gesture during it wins: the moment the view is set by
  // something other than the flight, the flight stops.
  const flight = useRef<{ frame: number; last: TimeWindow } | null>(null);
  const cancelFlight = useCallback(() => {
    if (flight.current) cancelAnimationFrame(flight.current.frame);
    flight.current = null;
  }, []);
  useEffect(() => {
    if (flight.current && view !== flight.current.last) cancelFlight();
  }, [view, cancelFlight]);
  useEffect(() => cancelFlight, [cancelFlight]);

  const flyTo = useCallback(
    (target: TimeWindow) => {
      cancelFlight();
      const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
      if (reduceMotion) {
        setView(target);
        return;
      }
      const start = view;
      const startedAt = performance.now();
      const step = (now: number) => {
        const t = Math.min(1, (now - startedAt) / FLIGHT_MS);
        // Ease in and out, so the strip neither lurches off nor slams to a stop.
        const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        const next = t >= 1 ? target : interpolateWindow(start, target, eased);
        flight.current = t >= 1 ? null : { frame: requestAnimationFrame(step), last: next };
        setView(next);
      };
      flight.current = { frame: requestAnimationFrame(step), last: start };
    },
    [view, cancelFlight]
  );

  const jumpTo = useCallback(
    (position: number) => {
      flyTo(jumpWindow(view, position, scale));
    },
    [flyTo, view, scale]
  );

  const goTo = useCallback((event: TimelineEventWithClaims) => {
    // Jump to the first claim that is actually somewhere. An event whose only
    // claims are positionless has nowhere to jump to, so the strip stays put
    // and the record simply opens.
    const position = event.claims.map(claimMidpoint).find((midpoint) => midpoint != null) ?? null;
    if (position != null) {
      // A window proportional to the event's own age: fifty years around a
      // modern event, fifty million around a geological one. A fixed span would
      // put the reader either inside a blank century or outside their own event.
      const span = Math.max(60, Math.abs(position) * 0.03);
      setView(windowAround(position, span));
    }
    setSelected(event);
    setTerm("");
    setResults(null);
  }, []);

  /** Source ids of the chosen type, for "show me what archaeology says". */
  const sourceIdsOfType = useMemo(() => {
    if (!sourceType) return null;
    return new Set(sources.filter((source) => source.source_type === sourceType).map((source) => source.id));
  }, [sources, sourceType]);

  // The same questions the server asks, asked of the events already in hand.
  const matchesFilters = useCallback(
    (event: TimelineEventWithClaims) => {
      if (category && event.category !== category) return false;
      if (trackId && !event.trackIds.includes(trackId)) return false;
      if (person && !event.people.includes(person)) return false;
      if (civilisation && !event.civilisations.includes(civilisation)) return false;
      if (tag && !event.tags.includes(tag)) return false;
      if (chronology && !event.claims.some((claim) => claim.chronology === chronology)) return false;
      if (sourceIdsOfType && !event.claims.some((claim) => claim.source_id && sourceIdsOfType.has(claim.source_id)))
        return false;
      if (disputedOnly && !claimsDisagree(event.claims)) return false;
      return true;
    },
    [category, trackId, person, civilisation, tag, chronology, sourceIdsOfType, disputedOnly]
  );

  // Loaded is wider than shown (see the loader above), so the list is filtered
  // back to the window: a reader scrolling the list should see what the strip
  // is showing, not the margin either side of it that happens to be in memory.
  const inWindow = useMemo(
    () =>
      events.filter(
        (event) =>
          matchesFilters(event) &&
          event.claims.some((claim) => {
            const interval = claimInterval(claim);
            // No position, never in the window — the same answer the server's
            // own start_position filter gives, so the list and the strip agree.
            if (!interval) return false;
            return interval.hi >= view.from && interval.lo <= view.to;
          })
      ),
    [events, matchesFilters, view.from, view.to]
  );
  // EVERY SPAN THE RAIL OFFERS, IN ONE ASCENDING SEQUENCE.
  //
  // Three kinds of jump — this community's own extent, the named eras, and the
  // look-backs from today — sorted together by how much time each one puts on
  // screen. Sorting them as one list is the whole of the fix: separately they
  // each ascended and the rail restarted in the middle.
  const spanCards = useMemo(() => {
    const cards: {
      key: string;
      span: number;
      caption: string;
      window: TimeWindow;
      accent?: boolean;
      icon?: React.ReactNode;
      /** Where plain `setView(window)` is not quite what this card should do. */
      onSelect?: () => void;
    }[] = [];

    if (extent) {
      cards.push({
        key: "whole",
        span: Math.max(1, extent.to - extent.from),
        caption: "Whole timeline",
        window: { from: extent.from, to: extent.to },
        accent: true,
        icon: <Maximize2 className="h-4 w-4" />,
        // Padded, and it leaves Compare mode — framing everything is a
        // different intention from jumping to a span.
        onSelect: fitEverything,
      });
    }

    for (const jump of TIMELINE_JUMPS) {
      cards.push({
        key: `jump-${jump.key}`,
        span: jump.window.to - jump.window.from,
        caption: jump.label,
        window: jump.window,
      });
    }

    for (const years of LOOKBACK_SPANS) {
      const span = lookbackWindow(years);
      cards.push({
        key: `back-${years}`,
        span: years,
        // Both ends, so a look-back card is recognisable as one without a
        // heading over it — they all finish just past today and only the reach
        // back changes.
        caption: `${formatYear(Math.floor(span.from), { compact: true })} – ${LOOKBACK_END_YEAR}`,
        window: span,
      });
    }

    return cards.sort((a, b) => a.span - b.span);
  }, [extent, fitEverything]);

  const visible = pendingOnly ? inWindow.filter((event) => event.status === "pending") : inWindow;
  const activeResults = searching ? results : null;
  // A pinned set reads its records' latest copies where the window has them,
  // so an edit made while it is showing is shown too.
  const pinned = useMemo(() => {
    if (!showingOnly) return null;
    const latest = new Map(events.map((event) => [event.id, event]));
    return showingOnly.map((event) => latest.get(event.id) ?? event);
  }, [showingOnly, events]);
  const displayed = activeResults ?? pinned ?? visible;
  const activeFilterCount = [category, trackId, chronology, sourceType, person, civilisation, tag].filter(Boolean).length +
    (disputedOnly ? 1 : 0) + (pendingOnly ? 1 : 0);

  // Nothing at all, ever — as opposed to nothing in this window, which the
  // canvas says for itself.
  if (total === 0 && events.length === 0 && !isStaff && !canContribute) {
    return (
      <EmptyState
        icon={<Milestone className="h-6 w-6" />}
        title="Build your learning timeline"
        description="Explore history, science and civilisation across billions of years — and compare what different sources say happened when."
      />
    );
  }

  return (
    <div>
      {/* ---- Header ---------------------------------------------------- */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">Timeline</h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {total === 0
              ? "Nothing on it yet."
              : `${total} event${total === 1 ? "" : "s"}, from the deep past to what hasn't happened yet.`}
          </p>
        </div>
        {canContribute && (
          <Button type="button" onClick={() => setAdding(true)}>
            <Plus className="h-4 w-4" /> Add event
          </Button>
        )}
      </div>

      {(() => {
        // SHOW ONE THING ON ITS OWN. With every dataset showing, a track's
        // records sit between unrelated ones and "See all" on a cluster only
        // lists that cluster. This picks any track, topic, civilisation,
        // shared tag or person and shows only that. It sits at the top, under
        // the heading, because at the foot of the page nobody found it.
        const groups = buildFocusGroups({
          tracks,
          categories: TIMELINE_CATEGORIES.filter((meta) => facets.categories.includes(meta.key)),
          civilisations: facets.civilisations,
          tags: facets.tags,
          people: facets.people,
        });
        if (groups.length === 0) return null;
        const current = currentFocus({ trackId, category, civilisation, tag, person });
        const currentTrack = current?.kind === "track" ? tracks.find((track) => track.id === current.value) : null;
        return (
          <div className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-2 rounded-lg border border-border bg-muted/30 px-3.5 py-2.5">
            <label htmlFor="timeline-focus" className="text-sm font-medium text-foreground">
              Show on its own
            </label>
            <FocusSearch
              id="timeline-focus"
              groups={groups}
              value={current ? encodeFocus(current) : ""}
              onChange={(value) => void showOnItsOwn(decodeFocus(value))}
            />
            {current ? (
              <>
                <button
                  type="button"
                  className="text-sm text-muted-foreground underline underline-offset-2 hover:text-foreground"
                  onClick={() => void showOnItsOwn(null)}
                >
                  Show everything
                </button>
                <button
                  type="button"
                  className="text-sm text-muted-foreground underline underline-offset-2 hover:text-foreground"
                  onClick={() => {
                    // A link, not a navigation: the same page keeps its state on
                    // a client-side route change, so following it from here would
                    // not re-apply the filter. Copy it for sharing instead.
                    // The page's own address, so it works on a community's custom domain
                    // as well as under /c/<slug>. A track is named by slug, which
                    // is the same in every community it is seeded into.
                    const linkValue = currentTrack ? currentTrack.slug : current.value;
                    const url = `${window.location.origin}${window.location.pathname}${focusLinkSearch(current.kind, linkValue, view)}`;
                    navigator.clipboard?.writeText(url).then(
                      () => setFocusCopied(true),
                      () => window.prompt("Copy this link", url)
                    );
                  }}
                >
                  {focusCopied ? "Link copied" : "Copy link"}
                </button>
              </>
            ) : (
              <span className="min-w-0 flex-1 text-sm text-muted-foreground">
                Pick a track, topic or related group to see it together, without the other datasets in between.
              </span>
            )}
          </div>
        );
      })()}

      {isStaff && pendingCount > 0 && (
        <button
          type="button"
          onClick={() => setPendingOnly((current) => !current)}
          className={cn(
            "mb-4 flex w-full items-center gap-2 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors",
            pendingOnly ? "bg-accent text-accent-foreground" : "bg-accent-soft text-accent hover:opacity-90"
          )}
        >
          {pendingCount} timeline entr{pendingCount === 1 ? "y is" : "ies are"} waiting for your approval
          <span className="ml-auto text-xs opacity-80">{pendingOnly ? "Show everything" : "Review them"}</span>
        </button>
      )}

      {/* ---- One line: search, categories, filters ----------------------
          Three stacked rows of controls pushed the timeline itself below
          the fold on a laptop. They are one row now, wrapping only when
          the width genuinely runs out: the search box takes what is left
          after the chips and the filters, which is the right way round —
          the chips and filters are fixed-size and the search is elastic. */}
      <div className="mb-3 flex flex-wrap items-center gap-2">
      {/* ---- Search ------------------------------------------------------ */}
        <div className="relative min-w-[200px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={term}
            onChange={(event) => setTerm(event.target.value)}
            placeholder="Search the timeline — an event, a person, a civilisation, a source…"
            className="pl-9"
          />
          {term && (
            <button
              type="button"
              onClick={() => setTerm("")}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted-foreground hover:bg-muted"
            >
              <X className="h-4 w-4" />
            </button>
          )}

          {/* PERIODS FIRST IN THE RESULTS, and marked as periods. A reader who
              types "Bronze Age" wants the frame, not the eleven events with
              "bronze" in them — and showing a period in the same list as the
              events without saying which is which would teach that they are the
              same kind of thing. */}
          {searching && periodResults.length > 0 && (
            <ul className="absolute inset-x-0 top-full z-30 mt-1 max-h-80 overflow-y-auto rounded-xl border border-border bg-card shadow-lg">
              {periodResults.map((period) => (
                <li key={period.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedPeriodId(period.id);
                      const extent = periodExtent(period, presentPosition());
                      if (extent) setView(clampWindow({ from: extent.from, to: extent.to }));
                      setTerm("");
                    }}
                    className="flex w-full items-center gap-3 px-3.5 py-2.5 text-left hover:bg-muted"
                  >
                    <Layers className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-foreground">{period.name}</span>
                      <span className="block truncate text-xs text-muted-foreground">
                        {periodTypeLabel(period.period_type)}
                        {period.aliases.length > 0 ? ` · also called ${period.aliases.join(", ")}` : ""}
                        {periodRegions(period).length > 1
                          ? ` · ${periodRegions(period).length} regional boundaries`
                          : ""}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
              {activeResults && activeResults.length > 0 && (
                <li className="border-t border-border px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">
                  Events
                </li>
              )}
              {(activeResults ?? []).map((event) => {
                const meta = timelineCategory(event.category);
                return (
                  <li key={event.id}>
                    <button
                      type="button"
                      onClick={() => goTo(event)}
                      className="flex w-full items-center gap-3 px-3.5 py-2.5 text-left hover:bg-muted"
                    >
                      <span className={cn("h-2 w-2 shrink-0 rounded-full", meta.dotClass)} aria-hidden />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-foreground">{event.title}</span>
                        <span className="block truncate text-xs text-muted-foreground">
                          {event.claims.length > 0 ? claimHeadline(event.claims[0]).headline : "No date yet"}
                          {event.claims.length > 1 ? ` · ${event.claims.length} proposed dates` : ""}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}

          {periodResults.length === 0 && activeResults && activeResults.length > 0 && (
            <ul className="absolute inset-x-0 top-full z-30 mt-1 max-h-80 overflow-y-auto rounded-xl border border-border bg-card shadow-lg">
              {activeResults.map((event) => {
                const meta = timelineCategory(event.category);
                return (
                  <li key={event.id}>
                    <button
                      type="button"
                      onClick={() => goTo(event)}
                      className="flex w-full items-center gap-3 px-3.5 py-2.5 text-left hover:bg-muted"
                    >
                      <span className={cn("h-2 w-2 shrink-0 rounded-full", meta.dotClass)} aria-hidden />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-foreground">{event.title}</span>
                        <span className="block truncate text-xs text-muted-foreground">
                          {event.claims.length > 0 ? claimHeadline(event.claims[0]).headline : "No date yet"}
                          {event.claims.length > 1 ? ` · ${event.claims.length} proposed dates` : ""}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
          {activeResults && activeResults.length === 0 && periodResults.length === 0 && (
            <p className="absolute inset-x-0 top-full z-30 mt-1 rounded-xl border border-border bg-card px-3.5 py-3 text-sm text-muted-foreground shadow-lg">
              Nothing matches “{term}”.
            </p>
          )}
        </div>
      {/* ---- Category rail + filters ------------------------------------- */}
        <div className="flex min-w-0 gap-1.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setCategory("")}
            aria-pressed={category === ""}
            className={cn(
              "shrink-0 rounded-full px-4 py-2 text-sm font-medium transition-colors",
              category === "" ? "bg-accent text-accent-foreground shadow-sm" : "bg-accent-soft/60 text-foreground hover:bg-accent-soft"
            )}
          >
            All
          </button>
          {TIMELINE_CATEGORIES.filter((meta) => facets.categories.includes(meta.key) || meta.key === "history").map((meta) => {
            const Icon = meta.icon;
            const active = category === meta.key;
            return (
              <button
                key={meta.key}
                type="button"
                onClick={() => setCategory(active ? "" : meta.key)}
                aria-pressed={active}
                className={cn(
                  "flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition-colors",
                  active ? "bg-accent text-accent-foreground shadow-sm" : "bg-accent-soft/60 text-foreground hover:bg-accent-soft"
                )}
              >
                <Icon className="h-4 w-4" />
                {meta.label}
              </button>
            );
          })}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowFilters((open) => !open)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-medium transition-colors",
              activeFilterCount > 0 ? "bg-accent-soft text-accent" : "bg-muted/60 text-muted-foreground hover:bg-muted"
            )}
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters
            {activeFilterCount > 0 && <span className="tabular-nums">({activeFilterCount})</span>}
            <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", showFilters && "rotate-180")} />
          </button>

          <button
            type="button"
            onClick={() => setDisputedOnly((current) => !current)}
            aria-pressed={disputedOnly}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-medium transition-colors",
              disputedOnly ? "bg-danger/12 text-danger" : "bg-muted/60 text-muted-foreground hover:bg-muted"
            )}
          >
            <Scale className="h-4 w-4" />
            Where sources disagree
          </button>

          <div className="ml-auto flex rounded-full bg-muted p-0.5">
            {(
              [
                { key: "timeline", label: "Timeline", icon: Milestone },
                { key: "compare", label: "Compare", icon: Layers },
              ] as const
            ).map((option) => {
              const Icon = option.icon;
              return (
                <button
                  key={option.key}
                  type="button"
                  onClick={() => setMode(option.key)}
                  aria-pressed={mode === option.key}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium transition-colors",
                    mode === option.key ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* ---- The tag being followed -------------------------------------
          Outside the filter drawer, because it is usually set from a record
          rather than from the drawer, and a filter the reader cannot see is a
          timeline that has silently gone quiet. */}
      {tag && (
        <div className="mb-3 flex flex-wrap items-center gap-2 rounded-xl border border-border bg-card px-3 py-2 text-sm">
          <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
            <Hash className="h-4 w-4 text-muted-foreground" />
            Records tagged {tag}
          </span>
          {tagExtent?.tag === tag && (
            <span className="text-muted-foreground">
              {tagExtent.count} {tagExtent.count === 1 ? "record" : "records"}
            </span>
          )}
          {tagExtent?.tag === tag && (
            <button
              type="button"
              onClick={() => frameWindow(tagExtent)}
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <Maximize2 className="h-3.5 w-3.5" />
              Show all of them
            </button>
          )}
          <button
            type="button"
            onClick={() => setTag("")}
            aria-label={`Stop filtering by ${tag}`}
            className="ml-auto inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-sm text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <X className="h-3.5 w-3.5" />
            Clear
          </button>
        </div>
      )}

      {showFilters && (
        <div className="mb-3 flex flex-wrap gap-2 rounded-xl border border-border bg-card p-3">
          {tracks.length > 0 && (
            <FilterSelect
              label="Lane"
              value={trackId}
              onChange={setTrackId}
              options={tracks.map((track) => ({ value: track.id, label: track.name }))}
            />
          )}
          <FilterSelect
            label="Civilisation"
            value={civilisation}
            onChange={setCivilisation}
            options={facets.civilisations.map((name) => ({ value: name, label: name }))}
          />
          <FilterSelect
            label="Person"
            value={person}
            onChange={setPerson}
            options={facets.people.map((name) => ({ value: name, label: name }))}
          />
          <FilterSelect
            label="Viewpoint"
            value={chronology}
            onChange={setChronology}
            options={CHRONOLOGIES.map((option) => ({ value: option.key, label: option.label }))}
          />
          <FilterSelect
            label="Kind of source"
            value={sourceType}
            onChange={setSourceType}
            options={TIMELINE_SOURCE_TYPES.map((option) => ({ value: option.key, label: option.label }))}
          />
          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={() => {
                setCategory("");
                setTrackId("");
                setChronology("");
                setSourceType("");
                setPerson("");
                setCivilisation("");
                setTag("");
                setDisputedOnly(false);
                setPendingOnly(false);
              }}
              className="rounded-full px-3.5 py-2 text-sm font-medium text-muted-foreground hover:bg-muted"
            >
              Clear all
            </button>
          )}
        </div>
      )}

      {/* ---- Compare lane picker ----------------------------------------- */}
      {mode === "compare" && (
        <div className="mb-3">
          {tracks.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border p-5 text-center">
              <p className="text-sm font-medium text-foreground">No compare lanes yet</p>
              <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">
                Lanes are the parallel rows Compare reads — Ancient Egypt, Mesopotamia, China, Science. Add the starter
                set and file events into them as you go.
              </p>
              {isStaff && (
                <Button
                  type="button"
                  variant="secondary"
                  className="mt-3"
                  onClick={async () => {
                    await seedStarterTracks(communitySlug);
                    router.refresh();
                  }}
                >
                  Add the starter lanes
                </Button>
              )}
            </div>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {tracks.map((track) => {
                const on = compareTrackIds.includes(track.id);
                return (
                  <button
                    key={track.id}
                    type="button"
                    onClick={() =>
                      setCompareTrackIds((current) =>
                        on ? current.filter((id) => id !== track.id) : [...current, track.id]
                      )
                    }
                    aria-pressed={on}
                    className={cn(
                      "rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
                      on ? "bg-accent text-accent-foreground" : "bg-muted text-muted-foreground hover:text-foreground"
                    )}
                  >
                    {track.name}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ---- Choose a span --------------------------------------------
          Above the timeline rather than below it, because this is the first
          thing a reader does: pick how much time to look at, then look at it.

          ONE ROW, ONE SEQUENCE, SHORTEST FIRST. These used to be two rails with
          a rule between them — the named eras, then the look-backs from today —
          each ascending on its own and therefore starting over halfway along.
          Reading left to right you went 70, 560, 1,100 … 13.9 billion, and then
          back to 2,000. The grouping was real (an era is a PLACE in time, a
          look-back is a DEPTH from now) and it was not worth the reader losing
          their place: a rail of numbers that counts up and then restarts is a
          rail nobody trusts to be in any order at all.

          So it is one continuous zoom out, whatever kind each card is, and the
          kind shows in the caption underneath rather than in the arrangement. */}
      <div className="-mx-4 mb-3 flex w-0 min-w-full gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
        {spanCards.map((card) => (
          <SpanCard
            key={card.key}
            accent={card.accent}
            icon={card.icon}
            {...durationParts(card.span)}
            caption={card.caption}
            active={matchesWindow(card.window)}
            onClick={card.onSelect ?? (() => setView(card.window))}
          />
        ))}
      </div>

      {/* ---- When the middle of the view is, and a picture of it ----------
          Above the strip: the middle date, large, with one picture from the
          record nearest it among those shown. Clicking the picture opens it. */}
      <SpanRuler window={view} scale={scale} events={displayed} onOpen={setSelected} />

      {/* ---- The scrollbar -------------------------------------------------
          Where everything is, and where you are in it. Above the strip, under
          the measurement, so the three read as one instrument: how wide, what
          is out there, and then the detail. Grab the thumb to travel, pull its
          ends to zoom; it moves with every pan and zoom of the strip below. */}
      <TimelineOverview
        markers={markers}
        window={view}
        onWindowChange={setView}
        // The centre date it writes has to be the date the strip's own centre
        // line marks, and that depends on how the strip spaces its years.
        scale={scale}
        className="mt-3"
      />

      {/* "See all" from a cluster: say so, and how to undo it. */}
      {pinned && (
        <ShowingOnlyBar count={pinned.length} onClear={() => setShowingOnly(null)} />
      )}
      {/* ---- The timeline itself ------------------------------------------ */}
      {mode === "timeline" ? (
        // ONE canvas, sized by a class. A phone gets a shorter strip for the
        // SHAPE of time and the list below for actually reaching an event, so
        // nobody is asked to hit a four-pixel dot — but it is the same strip,
        // not a second copy of it in the DOM.
        <TimelineCanvas
          events={displayed}
          window={view}
          scale={scale}
          onWindowChange={setView}
          present={presentPosition()}
          selectedId={selected?.id ?? null}
          onSelect={setSelected}
          periods={periods}
          selectedPeriodId={selectedPeriod?.id ?? null}
          onSelectPeriod={(period) => setSelectedPeriodId((current) => (current === period.id ? null : period.id))}
          loading={loading}
          truncated={truncated}
          seenIds={seen}
          onShowOnly={(records, window) => {
            setShowingOnly(records);
            setView(window);
            setShowList(true);
            // After the list has rendered with them in it.
            requestAnimationFrame(() => listRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
          }}
          className="h-[260px] sm:h-[440px] xl:h-[560px]"
        />
      ) : (
        <CompareLanes
          tracks={tracks}
          selectedTrackIds={compareTrackIds}
          events={displayed}
          window={view}
          scale={scale}
          onWindowChange={setView}
          onSelect={setSelected}
          selectedId={selected?.id ?? null}
        />
      )}

      {/* ---- Zoom rail -----------------------------------------------------
          Nothing to zoom when the page is already showing everything, so the
          rail and the era jumps go away rather than sitting there inert. */}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-1 rounded-full bg-muted p-0.5">
          <button
            type="button"
            onClick={() => setView((current) => zoomWindow(current, 1 / 1.8))}
            aria-label="Zoom in"
            className="rounded-full px-2.5 py-1.5 text-foreground hover:bg-card"
          >
            <Plus className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setView((current) => zoomWindow(current, 1.8))}
            aria-label="Zoom out"
            className="rounded-full px-2.5 py-1.5 text-foreground hover:bg-card"
          >
            <Minus className="h-4 w-4" />
          </button>
        </div>

        {/* LINEAR OR LOG.
            Two buttons rather than a switch, because a switch has an "off" and
            neither of these is off — they are two ways of spacing the same
            time, and the reader is choosing between them rather than enabling
            something. */}
        <div className="flex items-center gap-0.5 rounded-full bg-muted p-0.5">
          {(
            [
              { key: "linear", label: "Years", hint: "A year is the same width wherever it falls." },
              { key: "log", label: "Log", hint: "Each ten-fold step in age gets equal width, so deep time and last week are both readable. Distances are distorted." },
            ] as const
          ).map((option) => (
            <button
              key={option.key}
              type="button"
              onClick={() => setScale(option.key)}
              aria-pressed={scale === option.key}
              title={option.hint}
              className={cn(
                "rounded-full px-2.5 py-1.5 text-xs font-medium transition-colors",
                scale === option.key ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
              )}
            >
              {option.label}
            </button>
          ))}
        </div>

        {/* Straight to a moment: "10,500 BCE", "500 AD", "65 million years ago". */}
        <JumpToDate communitySlug={communitySlug} onJump={jumpTo} />

        <button
          type="button"
          onClick={() => setShowList((open) => !open)}
          className="ml-auto hidden items-center gap-1.5 rounded-full bg-muted/60 px-3.5 py-2 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground sm:inline-flex"
        >
          <List className="h-4 w-4" />
          {showList ? "Hide the list" : "Read as a list"}
        </button>

        {/* THE LIMITS OF THE DATASET, WHERE SOMEBODY READING IT WILL SEE THEM.
            Not tucked into staff tools: which regions are missing, and why, is
            part of what this timeline means rather than a maintenance note. */}
        <Link
          href={`/c/${communitySlug}/timeline/coverage`}
          className="hidden items-center gap-1.5 rounded-full bg-muted/60 px-3.5 py-2 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground sm:inline-flex"
        >
          <Globe2 className="h-4 w-4" />
          What this covers
        </Link>

        {/* COMPARING BY CONTENT, because most of these records have no date to
            compare by. The link sits beside the coverage one: both are about
            reading the dataset as a whole rather than one record in it. */}
        <Link
          href={`/c/${communitySlug}/timeline/comparison`}
          className="hidden items-center gap-1.5 rounded-full bg-muted/60 px-3.5 py-2 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground sm:inline-flex"
        >
          <Scale className="h-4 w-4" />
          Compare the traditions
        </Link>

        {/* THE TEXTS THEMSELVES. Each sits on the strip once, at its dates;
            the archive is where they are read passage by passage. */}
        <Link
          href={`/c/${communitySlug}/timeline/texts`}
          className="inline-flex items-center gap-1.5 rounded-full bg-muted/60 px-3.5 py-2 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <BookOpenText className="h-4 w-4" />
          Ancient texts
        </Link>

        {/* THE REWRITING OF HISTORY. The history of how these records came to
            be told the way they are: its stories run across the strip at their
            own dates, and the collection is where each is followed and compared. */}
        <Link
          href={`/c/${communitySlug}/timeline/rewriting-history`}
          className="inline-flex items-center gap-1.5 rounded-full bg-muted/60 px-3.5 py-2 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <History className="h-4 w-4" />
          The Rewriting of History
        </Link>

        <Link
          href={`/c/${communitySlug}/timeline/map`}
          className="hidden items-center gap-1.5 rounded-full bg-muted/60 px-3.5 py-2 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground sm:inline-flex"
        >
          <MapPin className="h-4 w-4" />
          Where these are
        </Link>

        {/* HUMAN ORIGINS: who lived when, side by side, and how they are
            related. The strip shows each species as a record; the explorer
            draws their durations together, which a strip of markers cannot. */}
        <Link
          href={`/c/${communitySlug}/timeline/human-origins`}
          className="inline-flex items-center gap-1.5 rounded-full bg-muted/60 px-3.5 py-2 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <Footprints className="h-4 w-4" />
          Human origins
        </Link>
      </div>

      {/* ---- The event you clicked -----------------------------------------
          Inline, under the strip, rather than in a drawer over the top of it.
          A panel that covers the timeline hides the very thing the event needs
          to be read against — what else was happening then — and on a phone it
          took the whole screen. Here the strip stays visible above it, so the
          marker you clicked is still in view while you read what it is. */}
      {/* ---- The band you clicked ------------------------------------------
          Above the event panel, because it is the wider frame: if both are
          open, the reader is looking at an event inside a period and that is
          the order they want to read them in. */}
      {selectedPeriod && (
        <div ref={periodDetailRef} className="mt-5 scroll-mt-4">
          <PeriodDetail
            period={selectedPeriod}
            periods={periods}
            related={relatedPeriods}
            events={events}
            sources={sources}
            citations={citations}
            onClose={() => setSelectedPeriodId(null)}
            onShowContext={(from, to) => setView(clampWindow({ from, to }))}
            onSelectPeriod={(next) => setSelectedPeriodId(next.id)}
            onSelectEvent={setSelected}
          />
        </div>
      )}

      {selected && (
        <div ref={detailRef} className="mt-5 scroll-mt-4 rounded-xl border border-border bg-card p-5 sm:p-6">
          <EventDetail
            event={selected}
            sources={sources}
            citations={citations}
            links={eventLinks}
            linkedRecords={linkedRecords}
            archiveWorks={archiveWorksByEvent[selected.id]}
            tracks={tracks}
            userId={userId}
            communitySlug={communitySlug}
            canContribute={canContribute}
            isStaff={isStaff}
            onClose={() => {
              setSelected(null);
              setReloadToken((token) => token + 1);
            }}
            // The strip moves; the panel stays. With the detail beside the
            // timeline rather than over it, jumping to "what else was happening
            // then" no longer has to close what you were reading.
            onShowContext={(from, to) => setView({ from, to })}
            onSelectTag={showTag}
            activeTag={tag}
          // A save writes to the database and refreshes the server components;
          // this is what tells the client-side copy of the timeline to go and
          // look again, so a renamed event is renamed on the strip too.
          onSaved={() => setReloadToken((token) => token + 1)}
          />
        </div>
      )}

      {/* ---- List ----------------------------------------------------------
          Also one list, not two. Always on a phone, where it is the primary way
          in; on a desktop only when asked for, because there the strip is doing
          that job. */}
      <div ref={listRef} className={cn("mt-4 scroll-mt-4", showList ? "block" : "block sm:hidden")}>
        <h2 className="mb-2 text-sm font-semibold uppercase tracking-[0.12em] text-muted-foreground sm:hidden">
          In order
        </h2>
        {pinned && <ShowingOnlyBar count={pinned.length} onClear={() => setShowingOnly(null)} className="mb-2" />}
        <TimelineList
          events={displayed}
          onSelect={setSelected}
          selectedId={selected?.id ?? null}
          emptyMessage="Nothing in this stretch of time. Move the timeline, or clear the filters."
        />
      </div>

      {total === 0 && events.length === 0 && (
        <div className="mt-6">
          <EmptyState
            icon={<Milestone className="h-6 w-6" />}
            title="Build your learning timeline"
            description="Explore history, science and civilisation across billions of years — and compare what different sources say happened when."
            action={
              canContribute ? (
                <Button type="button" onClick={() => setAdding(true)}>
                  <Plus className="h-4 w-4" /> Add your first event
                </Button>
              ) : undefined
            }
          />

        </div>
      )}

      {/* ---- The worked example --------------------------------------------
          Offered to staff until it is taken, then never again — hasShowcase
          is the whole of the logic. Not gated on an empty timeline, which is
          where this started and which meant a community with four events of
          their own could never reach it. Not seeded automatically either: a
          community's timeline is theirs, and a monument they did not choose
          appearing in it uninvited is worse than not offering at all. */}
      {isStaff && !hasShowcase && (
        <div className="mt-8 rounded-xl border border-dashed border-border bg-muted/30 p-5">
          <p className="text-sm font-semibold text-foreground">Want to see what a well-sourced event looks like?</p>
          <p className="mt-1 max-w-3xl text-sm text-muted-foreground">
            Add the Great Pyramid of Giza as a worked example: one event with five proposed dates — the archaeological
            consensus, a radiocarbon study, two alternative arguments and a medieval legend — each with its own source,
            its own reasoning, and the objections to it. It is there to show how this timeline handles a real
            disagreement without pretending there is a single certain answer.
          </p>
          <Button
            type="button"
            variant="secondary"
            className="mt-3"
            disabled={seeding}
            onClick={() => {
              setSeeding(true);
              startSeed(async () => {
                const result = await seedShowcaseEvent(communitySlug);
                setSeeding(false);
                if (result && "error" in result) {
                  setSeedError(result.error);
                  return;
                }
                setReloadToken((token) => token + 1);
                router.refresh();
              });
            }}
          >
            {seeding ? "Adding…" : "Add the worked example"}
          </Button>
        </div>
      )}

      {/* ---- A worked example whose pictures never arrived --------------------
          Two ways to get here, and they look identical to a reader. A copy
          taken before the photographs were part of the worked example has none
          at all, because seeding is a no-op once the event exists. A copy taken
          after that has them as links to Wikimedia, which show as empty boxes.
          Neither is something a reader can fix from the page, and neither is
          something to fix without being asked — so it is offered here, to the
          people who can say yes. The same action does it, in place. */}
      {isStaff && hasShowcase && showcaseNeedsPictures && (
        <div className="mt-8 rounded-xl border border-dashed border-border bg-muted/30 p-5">
          <p className="text-sm font-semibold text-foreground">The worked example is missing its photographs</p>
          <p className="mt-1 max-w-3xl text-sm text-muted-foreground">
            Either it was added before the pictures were part of it, or it is still fetching them from Wikimedia every
            time somebody opens the event — which is why they show as empty boxes. Bring them in and they are copied
            once into this community&rsquo;s own storage, with the photographer and licence kept in the caption
            underneath each one.
          </p>
          <Button
            type="button"
            variant="secondary"
            className="mt-3"
            disabled={seeding}
            onClick={() => {
              setSeeding(true);
              startSeed(async () => {
                const result = await seedShowcaseEvent(communitySlug);
                setSeeding(false);
                if (result && "error" in result) {
                  setSeedError(result.error);
                  return;
                }
                // Nothing arrived. Say WHICH step failed and why: "couldn't
                // be fetched just now" was true of a refused connection, a 403,
                // an HTML error page and a rejected upload alike, and gave
                // nobody anything to act on.
                if (result && "broughtIn" in result && result.broughtIn === 0) {
                  const why = "reason" in result && result.reason ? result.reason : null;
                  setSeedError(
                    why
                      ? `The photographs weren't brought in — ${why}.`
                      : "The photographs weren't brought in, and the server didn't say why. Try again in a moment."
                  );
                }
                setReloadToken((token) => token + 1);
                router.refresh();
              });
            }}
          >
            {seeding ? "Bringing them in…" : "Bring the pictures in"}
          </Button>
        </div>
      )}

      {/* ---- The Hannibal dataset --------------------------------------------
          Seventeen events rather than one, and a different lesson from the
          worked example: not a single argued-over date, but a whole campaign
          in which every kind of evidence a historian uses turns up somewhere —
          a lost bronze tablet, coins, a prisoner's report, two ancient
          narratives that disagree about casualty figures, a modern radiocarbon
          study, and a legend about vinegar. Offered to staff until it is
          taken. Nothing is seeded into a community that has not asked. */}
      {isStaff && (!hasHannibal || hannibalNeedsPictures) && (
        <div className="mt-8 rounded-xl border border-dashed border-border bg-muted/30 p-5">
          <p className="text-sm font-semibold text-foreground">
            {hasHannibal ? "The Hannibal dataset is missing its pictures" : "Add the Hannibal dataset?"}
          </p>
          <p className="mt-1 max-w-3xl text-sm text-muted-foreground">
            {hasHannibal ? (
              <>
                Its events were added before the pictures were part of it. Bring them in and six of them gain a
                picture — a Barcid coin, the disputed bust from Capua, Turner&rsquo;s storm, the woodcut that invented
                the elephants-in-the-snow image — each copied into this community&rsquo;s own storage, with the
                creator and licence in the caption, and each captioned for what it actually is rather than as
                evidence.
              </>
            ) : (
              <>
                Seventeen events from the Second Punic War — Hannibal&rsquo;s birth, the oath, Saguntum, the Alps,
                Cannae, the march on Rome — built to show how historical knowledge is actually assembled:
                contemporary objects, a near-contemporary witness, two ancient histories that disagree, later legend,
                and modern scholarship, each kept apart and labelled. Where the ancient sources give different
                numbers, both numbers are shown.
              </>
            )}
          </p>
          <Button
            type="button"
            variant="secondary"
            className="mt-3"
            disabled={seedingHannibal}
            onClick={() => {
              setSeedingHannibal(true);
              startSeed(async () => {
                const result = await seedHannibalDataset(communitySlug);
                setSeedingHannibal(false);
                if (result && "error" in result) {
                  setSeedError(result.error);
                  return;
                }
                if (result && "failed" in result && result.failed > 0) {
                  setSeedError(
                    `Added ${result.added} of ${result.added + result.failed} events — ${result.failed} could not be added.`
                  );
                }
                setReloadToken((token) => token + 1);
                router.refresh();
              });
            }}
          >
            {seedingHannibal
              ? "Working…"
              : hasHannibal
                ? "Bring the Hannibal pictures in"
                : "Add the Hannibal dataset"}
          </Button>
        </div>
      )}

      {/* ---- The other ready-made datasets ------------------------------------
          The same idea as the Hannibal set, asked of periods with no texts at
          all: every date is an inference from teeth, magnetised rock, isotopes,
          pigment or DNA, and several of the records sit nowhere near each other
          on the strip because the evidence puts them where it puts them. */}
      {isStaff && !hasDeepTime && (
        <DatasetOffer
          title="Add the deep time dataset?"
          busyLabel="Adding the records…"
          label="Add the deep time dataset"
          onAdd={() =>
            new Promise<void>((resolve) => {
              startSeed(async () => {
                const result = await seedDeepTimeDataset(communitySlug);
                if (result && "error" in result) setSeedError(result.error);
                setReloadToken((token) => token + 1);
                router.refresh();
                resolve();
              });
            })
          }
        >
          Ten records from the Middle Pleistocene — Homo heidelbergensis, Acheulean handaxes, Boxgrove, the ice age
          cycles, the Neanderthal divergence, the Brunhes&ndash;Matuyama magnetic reversal. There are no texts from any
          of it, so every date is an inference from teeth, magnetised rock, ocean isotopes or DNA, and where the
          specialists disagree by a quarter of a million years the disagreement is shown rather than averaged away.
        </DatasetOffer>
      )}



      {isStaff && !hasEarlySapiens && (
        <DatasetOffer
          title="Add the early Homo sapiens dataset?"
          busyLabel="Adding the records…"
          label="Add the early Homo sapiens dataset"
          onAdd={() =>
            new Promise<void>((resolve) => {
              startSeed(async () => {
                const result = await seedEarlySapiensDataset(communitySlug);
                if (result && "error" in result) setSeedError(result.error);
                setReloadToken((token) => token + 1);
                router.refresh();
                resolve();
              });
            })
          }
        >
          Five records from around a hundred thousand years ago — Qafzeh, ochre, shell beads, the Neanderthals next
          door, and the burials. Built to separate what was dug up from what it is taken to mean: a body in a pit with
          two antlers on its chest is an observation, and a funeral is an interpretation, and this dataset never lets
          the second be printed as the first.
        </DatasetOffer>
      )}

      {isStaff && !hasPeriods && (
        <DatasetOffer
          title="Add the time periods?"
          busyLabel="Adding the periods…"
          label="Add the time periods"
          onAdd={() =>
            new Promise<void>((resolve) => {
              startSeed(async () => {
                const result = await seedTimePeriods(communitySlug);
                if (result && "error" in result) setSeedError(result.error);
                setReloadToken((token) => token + 1);
                router.refresh();
                resolve();
              });
            })
          }
        >
          Fifteen named stretches of time, drawn as quiet bands behind the events — the Mesozoic, the Bronze Age, the
          Middle Palaeolithic, the medieval period. Each one says what KIND of name it is: a geological era ratified by
          a standards body is a different sort of thing from a convention archaeologists use differently in every
          region, and a strip that draws them identically teaches otherwise. None of them has a date. They have
          boundary claims — the Iron Age has six, one per region, more than a thousand years apart — and you can open
          any band to see who put the boundary there and why.
        </DatasetOffer>
      )}

      {isStaff && !hasAtlantis && (
        <DatasetOffer
          title="Add the Atlantis dataset?"
          busyLabel="Adding the records…"
          label="Add the Atlantis dataset"
          onAdd={() =>
            new Promise<void>((resolve) => {
              startSeed(async () => {
                const result = await seedAtlantisDataset(communitySlug);
                if (result && "error" in result) setSeedError(result.error);
                setReloadToken((token) => token + 1);
                router.refresh();
                resolve();
              });
            })
          }
        >
          Twelve proposed dates for the destruction of Atlantis, two hundred thousand years apart — Plato, Donnelly,
          Scott-Elliot, Cayce, Steiner, Gurdjieff, the Younger Dryas correlation and the Minoan identifications. The
          entry takes no view on whether Atlantis existed. What it teaches is the difference between a date that is
          written in a source, a date somebody calculated from a source, and a date that exists only as a remembered
          remark — and Plato&apos;s famous 9600 BCE turns out to be the second of those. The mainstream academic
          position comes with it, in full, on the one record here that can actually be dated.
        </DatasetOffer>
      )}

      {isStaff && !hasLemuria && (
        <DatasetOffer
          title="Add the Lemuria dataset?"
          busyLabel="Adding the records…"
          label="Add the Lemuria dataset"
          onAdd={() =>
            new Promise<void>((resolve) => {
              startSeed(async () => {
                const result = await seedLemuriaDataset(communitySlug);
                if (result && "error" in result) setSeedError(result.error);
                setReloadToken((token) => token + 1);
                router.refresh();
                resolve();
              });
            })
          }
        >
          Thirteen records on two clocks at once. Sclater proposed Lemuria in 1864 to explain lemurs — no people, no
          civilisation — and Theosophy took the word twenty-four years later and put a root race behind it, 34½ million
          years back. Every claim here carries BOTH dates: when somebody said it, and when they say it happened. Zoom
          out far enough to see the claims and you can no longer see the claimants, which is the lesson. The geology
          that actually answers Sclater&apos;s question is here too — Gondwana, the India&ndash;Madagascar split, and
          the genuinely sunken continental crust under Mauritius, correctly dated and correctly described.
        </DatasetOffer>
      )}

      {isStaff && !hasCosmology && (
        <DatasetOffer
          title="Add the beginning of the universe?"
          busyLabel="Adding the records…"
          label="Add the cosmology dataset"
          onAdd={() =>
            new Promise<void>((resolve) => {
              startSeed(async () => {
                const result = await seedCosmologyDataset(communitySlug);
                if (result && "error" in result) setSeedError(result.error);
                setReloadToken((token) => token + 1);
                router.refresh();
                resolve();
              });
            })
          }
        >
          The hardest record here, and the one that changed what this timeline can hold: one of the serious answers is
          that there is no date. The classical Steady State model of Bondi, Gold and Hoyle says the universe has no
          finite beginning — a claim made in named papers, not a date nobody has found — so it is stored as a claim
          with no position and is not drawn on the strip, because it claims none. Beside it sit Planck&apos;s two
          measured ages (they differ, and both are shown), the cyclic models that put something before the Big Bang,
          the Hindu cycles as LENGTHS rather than dates, and Ussher&apos;s 4004 BCE — which the Bible does not say and
          Ussher calculated. Every claim names what it dates, because the age of cosmic expansion and the creation of
          the world are different propositions and stacking them as rival figures would be the lie.
        </DatasetOffer>
      )}

      {isStaff && !hasFloodPhysical && (
        <DatasetOffer
          title="Add the ice age floods and sea level?"
          busyLabel="Adding the records…"
          label="Add the ice age floods dataset"
          onAdd={() =>
            new Promise<void>((resolve) => {
              startSeed(async () => {
                const result = await seedFloodPhysicalDataset(communitySlug);
                if (result && "error" in result) setSeedError(result.error);
                setReloadToken((token) => token + 1);
                router.refresh();
                resolve();
              });
            })
          }
        >
          The floods that actually happened, dated from ice and rock — and seeded before any flood tradition, on
          purpose, because a physical event that exists as the explanation for a story has already been bent to fit
          it. Meltwater Pulse 1A raised the sea fourteen metres in under 350 years; the Missoula floods were forty or
          more, not one; Meltwater Pulse 1B may not have happened at all, and both sides of that argument are here.
          Every date is stored as its sources publish it — years before 1950 — because &ldquo;14,650 years ago&rdquo;
          is 12,700 BCE and not 14,650 BCE, and the 1,949-year difference is enough to manufacture a correlation out
          of nothing. The Bonneville flood carries the same lesson in a different unit: its famous
          &ldquo;14,500 years ago&rdquo; is a radiocarbon age, and the calendar age is three thousand years older.
        </DatasetOffer>
      )}

      {isStaff && !hasFloodMesopotamia && (
        <DatasetOffer
          title="Add the Mesopotamian flood traditions?"
          busyLabel="Adding the records…"
          label="Add the flood traditions dataset"
          onAdd={() =>
            new Promise<void>((resolve) => {
              startSeed(async () => {
                const result = await seedFloodMesopotamiaDataset(communitySlug);
                if (result && "error" in result) setSeedError(result.error);
                setReloadToken((token) => token + 1);
                router.refresh();
                resolve();
              });
            })
          }
        >
          Eight records on three clocks. None of the Mesopotamian flood texts gives a date, so none is assigned one:
          Utnapishtim&apos;s story says only &ldquo;before&rdquo;, the tablets it survives on are seventh century BCE,
          and the flood deposit at Shuruppak around 2900 BCE is something people have PROPOSED it remembers — three
          different kinds of statement, kept as three. The excavations are here too, and they carry the best lesson in
          the set: in one season in 1929, Ur and Kish each announced a flood layer and each identified it with Genesis,
          and the two are not even contemporary with each other. And Genesis gives no year at all — Ussher&apos;s 2348
          BCE is the Masoretic count, the Septuagint gives about 3298 BCE, and the Samaritan text is here without a
          year because none could be verified.
        </DatasetOffer>
      )}

      {isStaff && !hasFloodEurasia && (
        <DatasetOffer
          title="Add the Greek, Indian and Iranian traditions?"
          busyLabel="Adding the records…"
          label="Add these flood traditions"
          onAdd={() =>
            new Promise<void>((resolve) => {
              startSeed(async () => {
                const result = await seedFloodEurasiaDataset(communitySlug);
                if (result && "error" in result) setSeedError(result.error);
                setReloadToken((token) => token + 1);
                router.refresh();
                resolve();
              });
            })
          }
        >
          Six records, each breaking a different assumption. GREECE has a precise ancient date for Deucalion&apos;s
          flood — 1528/27 BCE — assigned by an unknown compiler on a marble slab twelve centuries later, and Plato has
          an Egyptian priest telling Solon the Greeks remember one deluge when there were many. INDIA shows a tradition
          changing: in the oldest surviving version the fish that saves Manu is just a fish, and its identification
          with Viṣṇu is a later development with a record of its own. IRAN is the stress case — Yima is warned, builds
          an enclosure and preserves the best of every living kind, which is the whole shape of a flood story with no
          flood in it. The catastrophe is a killing winter, and this timeline will not call it a deluge even though the
          standard English translation&apos;s own chapter heading does.
        </DatasetOffer>
      )}

      {isStaff && !hasAncientSitesAmericas && (
        <DatasetOffer
          title="Add the Andes and the early Americas?"
          busyLabel="Adding the records…"
          label="Add these sites"
          onAdd={() =>
            new Promise<void>((resolve) => {
              startSeed(async () => {
                const result = await seedAncientSitesAmericasDataset(communitySlug);
                if (result && "error" in result) setSeedError(result.error);
                setReloadToken((token) => token + 1);
                router.refresh();
                resolve();
              });
            })
          }
        >
          Five records asking two different questions. At Tiwanaku the question is WHEN something was built:
          excavated radiocarbon says the middle of the first millennium CE, and Arthur Posnansky said about 15,000
          BCE — by an astronomical calculation whose error can be pointed at, because it runs a solstice alignment
          backwards at the rate a STAR&apos;s would move. The Pumapunku is its own record with its own date, from
          material inside the mound it stands on, because a complex is not one building. At Calico, Hueyatlaco and
          Pedra Furada the question is different and harder: not how old the deposit is, but whether the stone in it
          was struck by a person or by the place — an alluvial fan in the Mojave, a cliff above a Brazilian shelter.
          These are also where this dataset&apos;s most useful lesson lives: some pre-Clovis claims became the
          accepted account and some did not, and &quot;science changes its mind&quot; is the wrong half of it.
        </DatasetOffer>
      )}

      {isStaff && !hasGiantsHebrew && (
        <DatasetOffer
          title="Add the giants records — fossils, texts and manuscripts?"
          busyLabel="Adding the records…"
          label="Add these records"
          onAdd={() =>
            new Promise<void>((resolve) => {
              startSeed(async () => {
                const result = await seedGiantsHebrewDataset(communitySlug);
                if (result && "error" in result) setSeedError(result.error);
                setReloadToken((token) => token + 1);
                router.refresh();
                resolve();
              });
            })
          }
        >
          Ask &quot;when were there giants?&quot; and the question hides FOUR different questions wearing one coat:
          when the story says it happened, when the text was composed, when the surviving copy was written, and —
          if anything physical is involved — when the creature actually lived. Collapsing those into one number is
          the mistake this group exists to avoid, so every claim says which of the four it answers. Gigantopithecus
          leads because it is the only record here with bones: about two thousand teeth and four jawbones, extinct
          295,000–215,000 years ago on 157 radiometric ages — and NOT a giant human, but an ape related to
          orangutans. Every &quot;three metres tall&quot; figure is extrapolated from teeth, because there is not a
          single postcranial bone. Then four texts. The Nephilim carry a claim with NO DATE AT ALL, because
          &quot;before the Flood&quot; is a position in a story, not a year — alongside Ussher&apos;s calculated
          4004 BCE and the text&apos;s own composition date. The Watchers show the lesson twice over: the story is
          argued to the third century BCE, while the parchment it survives on is measured at 200–150 BCE. And at
          Goliath the manuscripts disagree about a MEASUREMENT — the oldest Hebrew witness says about 2.06 m, the
          later authoritative tradition says 2.97 m, and both readings are here.
        </DatasetOffer>
      )}

      {isStaff && !hasGiantsMesopotamia && (
        <DatasetOffer
          title="Add the Mesopotamian and Anatolian giants \u2014 and the word itself?"
          busyLabel="Adding the records…"
          label="Add these records"
          onAdd={() =>
            new Promise<void>((resolve) => {
              startSeed(async () => {
                const result = await seedGiantsMesopotamiaDataset(communitySlug);
                if (result && "error" in result) setSeedError(result.error);
                setReloadToken((token) => token + 1);
                router.refresh();
                resolve();
              });
            })
          }
        >
          Four records answering the question the first two groups could not: when a source calls something a
          giant, WHICH of these is actually happening? THE TEXT GIVES A MEASUREMENT — Gilgamesh is eleven cubits
          tall, about five and a half metres, and the figure everyone quotes comes from a tablet found in Syria and
          only published in 2007, which changed what the opening of the most famous poem in the world was thought
          to say. THE TEXT DESCRIBES SOMETHING ENORMOUS — Ullikummi is a child made of stone, set on a giant&apos;s
          shoulder in the sea, growing until the water reaches his waist and his head touches the sky. THE TEXT
          DESCRIBES A MONSTER AND NEVER MENTIONS SIZE — Humbaba has a lion&apos;s face, seven supernatural auras
          and a voice like the flood, and no height anywhere; &quot;giant&quot; is a word retellings add. AND THE
          TEXT SAYS NONE OF IT, AND A TRANSLATOR SUPPLIED THE WORD — Nimrod is a gibbor in Hebrew, which means
          mighty, a champion, a warrior; the Greek translators wrote gigas, and an English Bible has had a giant in
          it ever since. A reader who can tell those four apart can read almost any giant story.
        </DatasetOffer>
      )}


      {isStaff && !hasOkomilo && (
        <DatasetOffer
          title="Add the Okomilo family, Ogbona and Avhianwu (Kingdom of Benin, Nigeria)?"
          busyLabel="Adding the records…"
          label="Add the family and community history"
          onAdd={() => new Promise<void>((resolve) => {
            startSeed(async () => {
              const result = await seedOkomiloDataset(communitySlug);
              if (result && "error" in result) setSeedError(result.error);
              setReloadToken((token) => token + 1);
              router.refresh();
              resolve();
            });
          })}
        >
          The Okomilo family of Innih, Ogbona, from family testimony back to Sam Ikhenemho Okomilo&apos;s unnamed father — then a record marking where the documented line stops — then the community genealogy and oral tradition of Ogbona and Avhianwu, the competing Ewuare and Ozolua migration dates, Alokoko and the python, and the Kingdom of Benin (Nigeria, not the Republic of Benin) as context.
        </DatasetOffer>
      )}

      {isStaff && !hasMoorsOrigins && (
        <DatasetOffer
          title="Add the Origins of the Moors, from Jebel Irhoud to 711?"
          busyLabel="Adding the records…"
          label="Add the Origins of the Moors"
          onAdd={() => new Promise<void>((resolve) => {
            startSeed(async () => {
              const result = await seedMoorsOriginsDataset(communitySlug);
              if (result && "error" in result) setSeedError(result.error);
              setReloadToken((token) => token + 1);
              router.refresh();
              resolve();
            });
          })}
        >
          The deep human history of North Africa, from the Jebel Irhoud fossils of about 315,000 years ago through Taforalt, the Green Sahara, the Libyans of the Egyptian records, Carthage and the Etruscans, Numidia and Mauretania, the Garamantes and Roman Africa, to Tariq ibn Ziyad&apos;s crossing into Iberia in 711. Nobody before the Latin name Mauri existed is called a Moor; disputed theories sit in their own lane with the case for, the case against and the current scholarly view.
        </DatasetOffer>
      )}

      {isStaff && !hasHumanOrigins && (
        <DatasetOffer
          title="Add Human Origins & Evolution, and Human Migration?"
          busyLabel="Adding the records…"
          label="Add Human Origins & Evolution"
          onAdd={() => new Promise<void>((resolve) => {
            startSeed(async () => {
              const result = await seedHumanOriginsDataset(communitySlug);
              if (result && "error" in result) setSeedError(result.error);
              setReloadToken((token) => token + 1);
              router.refresh();
              resolve();
            });
          })}
        >
          Twenty-seven human species from Sahelanthropus, 7 million years ago, to Homo sapiens, each with its known time span, where it lived, its brain size and body, and why scientists date it as they do; twenty-two famous fossil finds, each shown twice (how old it is, and when it was found); twenty early achievements from walking upright to farming; disputed and discredited claims, labelled; and a second track for how humans spread across the world and interbred. Then press &ldquo;Bring hotlinked pictures in&rdquo; for the pictures.
        </DatasetOffer>
      )}

      {isStaff && !hasRewritingHistory && (
        <DatasetOffer
          title="Add The Rewriting of History?"
          busyLabel="Adding the collection…"
          label="Add The Rewriting of History"
          onAdd={() => new Promise<void>((resolve) => {
            startSeed(async () => {
              const result = await seedRewritingOfHistoryDataset(communitySlug);
              if (result && "error" in result) setSeedError(result.error);
              setReloadToken((token) => token + 1);
              router.refresh();
              resolve();
            });
          })}
        >
          A research collection about how history has been retold: each subject is a story laid across the timeline at its own dates — what happened, the earliest account, who changed the telling and when, what evidence emerged, and what is still unknown — with accounts to compare side by side, the people and institutions involved, and an evidence classification that keeps the kind of claim apart from how well it is supported. Starts with Great Zimbabwe. Press again after each new batch is merged; it only adds what is missing.
        </DatasetOffer>
      )}

      {isStaff && !hasSerpentCivilizations && (
        <DatasetOffer
          title="Add The Serpent Across Civilizations?"
          busyLabel="Adding the records…"
          label="Add The Serpent Across Civilizations"
          onAdd={() => new Promise<void>((resolve) => {
            startSeed(async () => {
              const result = await seedSerpentCivilizationsDataset(communitySlug);
              if (result && "error" in result) setSeedError(result.error);
              setReloadToken((token) => token + 1);
              router.refresh();
              resolve();
            });
          })}
        >
          An open investigation of one question: could the biblical tribe of Dan, Egyptian and Kushite serpent religion, and the Dan and Dangbé serpent traditions of the Gbe coast share any historical, religious, linguistic or migratory connection? Nine lanes: the tribe of Dan and Tel Dan, Danite traditions in Africa, Egypt, Nubia and Kush, Gbe serpent traditions and Savi, words compared, gods and rituals compared, five possible routes, and the comparisons with an evidence assessment. Biblical narrative, excavation, reconstruction and speculation are kept apart throughout.
        </DatasetOffer>
      )}

      {isStaff && !hasBeninDeepPast && (
        <DatasetOffer
          title="Add Bénin before the kingdoms?"
          busyLabel="Adding the records…"
          label="Add these records"
          onAdd={() =>
            new Promise<void>((resolve) => {
              startSeed(async () => {
                const result = await seedBeninDeepPastDataset(communitySlug);
                if (result && "error" in result) setSeedError(result.error);
                setReloadToken((token) => token + 1);
                router.refresh();
                resolve();
              });
            })
          }
        >
          <span className="mb-3 block rounded-lg border-l-4 border-l-accent bg-accent-soft/40 p-3 text-foreground">
            <span className="block font-semibold">The history of this ground does not begin with Dahomey.</span>
            <span className="mt-1 block">
              A settlement of some five hundred hectares stood on the Abomey plateau, working iron, more
              than two thousand years before anybody built a palace there — and had been abandoned for two
              millennia before the kingdom arrived.
            </span>
          </span>
          Thirty-two records on the territory of modern Bénin before the kingdoms. THE ENVIRONMENT FIRST:
          pollen from a lake in the south shows southern Bénin under rainforest until about four and a half
          thousand years ago — the savanna corridor that now reaches the sea did not exist, and the
          landscape every later event happens in was made by a climate change nobody recorded. THEN THE
          ARCHAEOLOGY: Acheulean and Middle Stone Age tools along the Mékrou, mostly undated because most of
          it was picked up off the ground rather than dug out of a layer — which is the honest headline and
          has a record of its own. An iron spearhead from Sodohémé reported as the oldest directly dated
          iron object in Africa, recorded as the large claim it is, next to the argument it belongs in.
          THEN THE PEOPLES: Tado, the migrations, the three brothers, Nikki and the Kisra legend, Hogbonu,
          Ganvié — with every traditional date marked as traditional and the method that produced it shown,
          because multiplying a remembered number of generations by a guessed number of years is how most
          pre-1500 dates in this region are made. AND ONE RECORD THAT SAVES A LOT OF CONFUSION: the Republic
          of Bénin is not the Kingdom of Benin, which was in Nigeria.
        </DatasetOffer>
      )}

      {isStaff && !hasBeninDahomey && (
        <DatasetOffer
          title="Add Dahomey: the rulers, Abomey, the Agojie and the wars?"
          busyLabel="Adding the records…"
          label="Add these records"
          onAdd={() =>
            new Promise<void>((resolve) => {
              startSeed(async () => {
                const result = await seedBeninDahomeyDataset(communitySlug);
                if (result && "error" in result) setSeedError(result.error);
                setReloadToken((token) => token + 1);
                router.refresh();
                resolve();
              });
            })
          }
        >
          <span className="mb-3 block rounded-lg border-l-4 border-l-accent bg-accent-soft/40 p-3 text-foreground">
            <span className="block font-semibold">
              &ldquo;A British report alleged that two thousand might be sacrificed&rdquo; and &ldquo;two thousand
              people were sacrificed&rdquo; are different claims.
            </span>
            <span className="mt-1 block">
              This dataset keeps six kinds of evidence apart — documented practice, eyewitness count,
              second-hand report, diplomatic allegation, colonial propaganda, modern estimate — and never
              lets one stand in for another.
            </span>
          </span>
          Forty records. EVERY RULER from Gangnihessou to Agoli-Agbo, with competing reign dates where they
          exist and with the method that produced each one visible: the early ones are back-counted through
          a king list and say so. THE FOUNDATION STORY — &ldquo;in Dan&rsquo;s belly&rdquo; — recorded in full as an
          oral tradition and a contested etymology, not as history. QUEEN HANGBE, whose reign lasted three
          months or three years depending on the account, with the argument about whether she ruled at all
          set out and not settled. THE AGOJIE: three competing origin traditions, the corps Ghezo built, the
          European eyewitnesses who are almost the only description there is, the posters advertising them
          as an attraction in Frankfurt in 1891, and the 2022 film. ABOMEY: three centuries of palace
          building, walls that carry history in relief, and a system of royal emblems that stores a claim
          about each reign in image, object, proverb and ceremony at once. AND THE WARS that ended it, dated
          from the archive of the army that won them.
        </DatasetOffer>
      )}

      {isStaff && !hasBeninVodun && (
        <DatasetOffer
          title="Add Vodun: a religion older than its first written word?"
          busyLabel="Adding the records…"
          label="Add these records"
          onAdd={() =>
            new Promise<void>((resolve) => {
              startSeed(async () => {
                const result = await seedBeninVodunDataset(communitySlug);
                if (result && "error" in result) setSeedError(result.error);
                setReloadToken((token) => token + 1);
                router.refresh();
                resolve();
              });
            })
          }
        >
          <span className="mb-3 block rounded-lg border-l-4 border-l-accent bg-accent-soft/40 p-3 text-foreground">
            <span className="block font-semibold">How old is Vodun? Nobody knows, and this dataset says so.</span>
            <span className="mt-1 block">
              The earliest written use of the word <span className="font-medium">vodu</span> found here is 1658,
              in a Christian catechism made for a mission to Allada. That proves the vocabulary existed then.
              It proves nothing whatever about when the traditions began — and the figures of several
              thousand years that circulate have no evidential basis at all.
            </span>
          </span>
          Thirty-five records. THE HERO RECORD is that 1658 catechism, which preserves the earliest trace of
          a religious vocabulary in a document written to replace it. THE POWERS get individual records —
          Mawu and Lisa, Legba at the threshold, Dan, Sakpata and the smallpox that ended in 1980 while the
          cult did not, Heviosso and the Stone Age axes taken for his thunderbolts, Gu and the iron — each
          with the origin of the DESCRIPTION recorded beside the description, because most of the tidy
          pantheons in circulation descend from one 1930s ethnography. FA gets its 256 signs, its bokonon and
          its corpus, plus a record describing it as an oral information-retrieval system that is explicitly
          labelled A MODERN ANALYTICAL READING rather than anything a practitioner would say. POSSESSION is
          recorded in three separate layers: what is observed, what practitioners say is happening, and the
          fact that supernatural causation is not empirically established — all three, none replacing the
          others. AND THE SERPENT AT OUIDAH, where a Dutch trader described an established python cult two
          decades before the tradition that explains the temple&rsquo;s founding. WHAT IT REFUSES: any Egyptian
          derivation, any prehistoric date, the word &ldquo;voodoo&rdquo;, and the very common claim that Vodun
          is UNESCO-listed. Gèlèdé is. Vodun is not — a nomination was being prepared in 2025–26.
        </DatasetOffer>
      )}

      {isStaff && !hasBeninAtlantic && (
        <DatasetOffer
          title="Add Ouidah, the Atlantic, colonial rule and modern Bénin?"
          busyLabel="Adding the records…"
          label="Add these records"
          onAdd={() =>
            new Promise<void>((resolve) => {
              startSeed(async () => {
                const result = await seedBeninAtlanticDataset(communitySlug);
                if (result && "error" in result) setSeedError(result.error);
                setReloadToken((token) => token + 1);
                router.refresh();
                resolve();
              });
            })
          }
        >
          <span className="mb-3 block rounded-lg border-l-4 border-l-accent bg-accent-soft/40 p-3 text-foreground">
            <span className="block font-semibold">A European fort is not evidence of European control.</span>
            <span className="mt-1 block">
              The three forts at Ouidah were about a hundred metres square, built of mud by African labour,
              on land granted by African kings, garrisoned by a few dozen men inside a kingdom that taxed
              them. That arrangement lasted two centuries. It ended in the 1890s, in four years.
            </span>
          </span>
          Twenty records. OUIDAH as one landscape holding a serpent shrine, a royal administration, three
          European forts, a Catholic mission and the busiest slaving beach on the coast at the same time —
          usually written as five separate histories, which is what makes each of them wrong. THE PORTUGUESE
          FORT was still Portuguese in 1961, when independent Dahomey took it and the occupants are said to
          have burned it behind them: two hundred and forty years, bracketed at both ends by an African
          decision. THE NUMBERS for the trade come from a database of documented voyages, and this dataset
          quotes none from memory, because the difference between a documented figure and a modelled
          estimate is the thing that always gets lost. THE MEMORIALS on the slave route date from 1992 and
          the captions say so, because the most photographed object in Ouidah is younger than most people
          reading about it. THEN the colony, the conscription, independence in 1960, six coups in nine years,
          a Marxist-Leninist state that attacked traditional religion for the opposite reasons the colonial
          one had, the National Conference of 1990 that was copied across francophone Africa — and the
          twenty-six royal treasures that went home in 2021, with the argument about the rest left open.
        </DatasetOffer>
      )}

      {isStaff && vodunDiasporaMissing.length > 0 && (
        <DatasetOffer
          title="Add the history of Vodun, Vodou and Voodoo, from the Bight of Benin to the Americas?"
          busyLabel="Adding the six tracks…"
          label={vodunDiasporaMissing.length === 6 ? "Add all six tracks" : `Add the ${vodunDiasporaMissing.length} missing tracks`}
          onAdd={() =>
            new Promise<void>((resolve) => {
              startSeed(async () => {
                // One track per request, in reading order, so each request
                // stays small and every cross-link is drawn once both ends exist.
                for (const track of vodunDiasporaMissing) {
                  const result = await seedVodunDiasporaDataset(communitySlug, track.key);
                  if (result && "error" in result) {
                    setSeedError(`${track.label}: ${result.error}`);
                    break;
                  }
                }
                setReloadToken((token) => token + 1);
                router.refresh();
                resolve();
              });
            })
          }
        >
          <span className="mb-3 block rounded-lg border-l-4 border-l-accent bg-accent-soft/40 p-3 text-foreground">
            <span className="block font-semibold">Haitian Vodou is not West African Vodun in exile, and Louisiana Voodoo is not either.</span>
            <span className="mt-1 block">
              Each formed under slavery, from many African traditions and in contact with Catholicism. These
              tracks follow the gods, the practices and the places across the ocean, and say at every step what
              the evidence for a connection actually is.
            </span>
          </span>
          Six tracks that carry the Vodun records above across three centuries and two continents: West
          Africa&apos;s powers, ancestors and knowledge; Vodun and the kingdoms of Allada, Hueda and Dahomey; the
          Atlantic crossing; Haitian Vodou from Saint-Domingue and Bwa Kayiman to the 2003 recognition;
          Louisiana Voodoo and Marie Laveau, Lucumí, Candomblé, Tambor de Mina, Winti and Trinidad&apos;s Rada;
          and practice and perception today, from Ouidah&apos;s festivals to Hollywood. Every date names the kind
          of evidence it rests on, comparisons keep resemblance apart from descent, and shared tags such as
          &ldquo;deity: legba&rdquo; let the search follow one god, practice or place through all of them. Add the
          Bénin datasets first so the links into them are drawn; pictures are copied in afterwards with
          &ldquo;Bring hotlinked pictures in&rdquo;.
        </DatasetOffer>
      )}

      {isStaff && !hasSerpentKundalini && (
        <DatasetOffer
          title="Add the serpent, Kundalini and sacred ascent?"
          busyLabel="Adding the records…"
          label="Add the serpent collection"
          onAdd={() => new Promise<void>((resolve) => {
            startSeed(async () => {
              const result = await seedSerpentKundaliniDataset(communitySlug);
              if (result && "error" in result) setSeedError(result.error);
              setReloadToken((token) => token + 1);
              router.refresh();
              resolve();
            });
          })}
        >
          Serpents, staffs, inner fire and ascent across five thousand years and four continents — from the Indus seals to Tantric and Tibetan practice. Each record says what it claims about Kundalini and whether anything is shown to have travelled between cultures; resemblance is never presented as descent.
        </DatasetOffer>
      )}

      {isStaff && !hasHorusClaims && (
        <DatasetOffer
          title="Add four claims about Horus, and where they came from?"
          busyLabel="Adding the records…"
          label="Add the Horus claims"
          onAdd={() => new Promise<void>((resolve) => {
            startSeed(async () => {
              const result = await seedHorusClaimsDataset(communitySlug);
              if (result && "error" in result) setSeedError(result.error);
              setReloadToken((token) => token + 1);
              router.refresh();
              resolve();
            });
          })}
        >
          Virgin birth, December 25, twelve disciples, crucifixion — each claim traced backwards through the people who made it until the chain reaches an Egyptian source or stops.
        </DatasetOffer>
      )}

      {isStaff && !hasSacredTrees && (
        <DatasetOffer
          title="Add dated sacred trees and Tree of Life diagrams?"
          busyLabel="Adding the records…"
          label="Add nine records"
          onAdd={() => new Promise<void>((resolve) => {
            startSeed(async () => {
              const result = await seedSacredTreesDataset(communitySlug);
              if (result && "error" in result) setSeedError(result.error);
              setReloadToken((token) => token + 1);
              router.refresh();
              resolve();
            });
          })}
        >
          Nine records from Ur and the Indus Valley through Egypt, Mari, Assyria, medieval Kabbalah, and a modern Kamitic diagram. Dates belong to surviving objects or publications. Source pages show the images; resemblance is kept separate from evidence of transmission.
        </DatasetOffer>
      )}

      {isStaff && !hasSetSutekh && (
        <DatasetOffer
          title="Add Set, Seth, Sutekh: five thousand years of a changing god?"
          busyLabel="Adding the records…"
          label="Add these records"
          onAdd={() =>
            new Promise<void>((resolve) => {
              startSeed(async () => {
                const result = await seedSetSutekhDataset(communitySlug);
                if (result && "error" in result) setSeedError(result.error);
                setReloadToken((token) => token + 1);
                router.refresh();
                resolve();
              });
            })
          }
        >
          <span className="mb-3 block rounded-lg border-l-4 border-l-accent bg-accent-soft/40 p-3 text-foreground">
            <span className="block font-semibold">Two questions, never merged.</span>
            <span className="mt-1 block">
              WHEN is this from, and WHY do we think it is Set? A Naqada potsherd can be securely dated,
              securely provenanced and held in a named museum, and still be only{" "}
              <span className="font-medium">possibly</span> a Set animal. Every record answers both questions
              separately, and the second one has its own degrees of doubt.
            </span>
          </span>
          Twenty-nine records from Predynastic Egypt to the present. THE FINDING THAT SURPRISES PEOPLE: for most
          of Egyptian history Set is not a devil. He stands in the prow of the sun boat and spears Apep, the
          serpent that would end the world; he holds up the kingship jointly with Horus; a Second Dynasty king
          puts him where the Horus falcon belongs, over his own name; Nineteenth Dynasty pharaohs are NAMED for
          him; he witnesses the earliest surviving peace treaty between two empires. The demonised Set arrives
          late, unevenly, and mostly through Greek eyes — Plutarch calls him Typhon around 100 CE, some three
          thousand years after the earliest object here, and the film version descends from Plutarch rather than
          from Egypt. WHAT THE DATASET REFUSES TO DO: give a date for when Set &quot;became evil&quot;, because
          there is not one; read Plutarch backwards into the Old Kingdom; or close the long documented gap
          between the end of the ancient cult and the modern revivals, which has a record of its own so it
          cannot be quietly filled in. Nobody knows what animal the Set animal is, and that has its own record
          too, because it governs how much weight every identification-by-resemblance here can carry.
        </DatasetOffer>
      )}

      {isStaff && !hasBrutusAlbion && (
        <DatasetOffer
          title="Add Brutus, Albion and the giants?"
          busyLabel="Adding the records…"
          label="Add these records"
          onAdd={() =>
            new Promise<void>((resolve) => {
              startSeed(async () => {
                const result = await seedBrutusAlbionDataset(communitySlug);
                if (result && "error" in result) setSeedError(result.error);
                setReloadToken((token) => token + 1);
                router.refresh();
                resolve();
              });
            })
          }
        >
          <span className="mb-3 block rounded-lg border-l-4 border-l-accent bg-accent-soft/40 p-3 text-foreground">
            <span className="block font-semibold">
              Written without the primary texts open, and every record says so.
            </span>
            <span className="mt-1 block">
              Manuscript dates, translated wording and scholarly positions here come from search results quoting
              those pages rather than from reading them. Claims that need a book opened carry{" "}
              <span className="font-medium">NEEDS SOURCE VERIFICATION</span> naming what to check.
            </span>
          </span>
          Eight records on the founding legend of Britain — and the rule they are built on is that
          &quot;myth&quot; is not a terminal label and neither is &quot;history&quot;. A legendary tradition can
          hold invented genealogy, political argument, remembered geography, real places and etymological
          guesswork all at once. THE STORY: a great-grandson of Aeneas is exiled for killing his father, an oracle
          of Diana sends him west, he lands at Totnes, finds Albion held by &quot;none but a few giants&quot;,
          drives them into the mountain caves, and his companion Corineus wrestles their champion Gogmagog —
          twelve cubits tall, able to uproot oaks like hazel wands — off a cliff. THE FINDING: almost none of
          that is in the earliest version. The Historia Brittonum of about 829 has Brutus and the Trojan descent
          and NO giants, NO wrestling, NO New Troy. All of it arrives with Geoffrey of Monmouth in the 1130s, and
          watching the story grow across those three centuries is the most useful thing a reader can do here. AND
          THE GAP GETS ITS OWN RECORD: roughly nineteen centuries separate the traditional landing date from the
          first surviving text that mentions Brutus, with nothing in between — no inscription, no classical
          mention, no archaeology. That is not a footnote on somebody else&apos;s record. Also here: whether Welsh
          tradition had giants before Geoffrey (it depends on a contested redating of Culhwch ac Olwen), and
          whether London was really founded as New Troy — with the linguistic objection that the real Iron Age
          Trinovantes came first and the legend was built backwards from their name.
        </DatasetOffer>
      )}

      {isStaff && !hasThirtyThreeVedic && (
        <DatasetOffer
          title="Add the oldest chain of the number 33?"
          busyLabel="Adding the records…"
          label="Add these records"
          onAdd={() =>
            new Promise<void>((resolve) => {
              startSeed(async () => {
                const result = await seedThirtyThreeVedicDataset(communitySlug);
                if (result && "error" in result) setSeedError(result.error);
                setReloadToken((token) => token + 1);
                router.refresh();
                resolve();
              });
            })
          }
        >
          <span className="mb-3 block rounded-lg border-l-4 border-l-accent bg-accent-soft/40 p-3 text-foreground">
            <span className="block font-semibold">
              These records were written without the primary texts open, and every one of them says so.
            </span>
            <span className="mt-1 block">
              The network policy where they were assembled blocked every host the Vedic, Buddhist and Avestan
              texts live on. Search worked; opening the page did not. So most claims carry{" "}
              <span className="font-medium">NEEDS SOURCE VERIFICATION</span> naming exactly what somebody with the
              books should check. Take them as a well-organised starting point, not as checked work.
            </span>
          </span>
          Seven records asking why 33 keeps appearing in religion — and whether the appearances are connected
          or merely all equal to 33. THE OLDEST SECURE USE is the Rgveda, which addresses thirty-three gods and
          names far more than thirty-three gods, so the number is a formula and not a census. Its record holds
          FOUR DIFFERENT DATES that are usually collapsed into one: when the hymns were composed, when they were
          fixed into a collection, when the oldest surviving copy was written — the eleventh century CE, two
          and a half thousand years later — and the tradition&apos;s own position that the text has no
          beginning at all, which sits on the record with no year, because it is not an early date but a different
          kind of answer. THEN THE CHAIN: the Brahmanas sort the thirty-three into eight Vasus, eleven Rudras,
          twelve Adityas and two more that are not the same two in every telling — the total is stable and the
          last two float, which is what an inherited number looks like. Yajnavalkya is asked how many gods there
          are and answers 3306, then 33, then six, three, two, one and a half, and one, without withdrawing any of
          them. And the Buddhist Heaven of the Thirty-Three takes the name, holds far more than thirty-three
          beings, and is ruled by Indra under another name. AND TWO NEGATIVE RECORDS, which are the point: the
          Avestan thirty-three that is asserted everywhere and could not be found — what exists is a
          present-day Zoroastrian usage counted off a thirty-day calendar, which cannot be the second ancient
          witness a Proto-Indo-Iranian reconstruction needs — and the famous 330 million gods, which are very
          probably one Sanskrit word read in the wrong sense. The reconstruction record carries no date at all,
          deliberately.
        </DatasetOffer>
      )}

      {isStaff && !hasGiantsGreek && (
        <DatasetOffer
          title="Add the Greek and Roman giant-bone finds?"
          busyLabel="Adding the records…"
          label="Add these records"
          onAdd={() =>
            new Promise<void>((resolve) => {
              startSeed(async () => {
                const result = await seedGiantsGreekDataset(communitySlug);
                if (result && "error" in result) setSeedError(result.error);
                setReloadToken((token) => token + 1);
                router.refresh();
                resolve();
              });
            })
          }
        >
          The second giants group, and the most useful part of the whole subject, because here ancient people
          actually DUG SOMETHING UP. Three times — at Tegea, on Skyros and at Tingis — a writer records enormous
          bones being found, and twice the finder did exactly what this timeline asks of a reader. A Tegean
          blacksmith struck a coffin seven cubits long while digging a well, said he did not believe men had ever
          been taller, and so OPENED IT AND MEASURED THE BODY. Sertorius refused to believe the Libyans about
          Antaeus and had the mound dug open — and the sixty cubits he reported is about 27 metres, which the record
          shows you is impossible for anything shaped like a person, with the arithmetic, while being careful to say
          that this is physics and not a finding about what was in the mound. Plutarch, on Skyros, gives NO
          measurement at all, and the record keeps that gap open rather than filling it. Alongside them: the
          Gigantes, whose name our word &quot;giant&quot; comes from and who are man-sized soldiers in early Greek
          art; Polyphemus, where two different traditions share one word and a 1914 proposal about dwarf elephant
          skulls is argued about to this day — proposed by Othenio Abel, defended by Adrienne Mayor, and resting on
          a famous detail about Empedocles that has no ancient source at all. And the fossil beds themselves:
          Pikermi and Samos, full of animals far larger than any human, SEVEN MILLION YEARS older than anybody who
          found their bones. Every reported body is lost, so the explanation cannot be checked against any of them —
          which is an honest place to stand, and the group says so.
        </DatasetOffer>
      )}

      {isStaff && !hasAncientSitesExcavated && (
        <DatasetOffer
          title="Add the last five sites — excavated, or not?"
          busyLabel="Adding the records…"
          label="Add these sites"
          onAdd={() =>
            new Promise<void>((resolve) => {
              startSeed(async () => {
                const result = await seedAncientSitesExcavatedDataset(communitySlug);
                if (result && "error" in result) setSeedError(result.error);
                setReloadToken((token) => token + 1);
                router.refresh();
                resolve();
              });
            })
          }
        >
          The tranche that answers the question all the others raise. Some claims on this timeline sounded impossible
          and are now the accepted account; others are not. WHAT SEPARATES THEM IS NOT HOW STRANGE THE CLAIM WAS.
          Tell Qaramel&apos;s five stone towers are older than the famous one at Jericho — which had itself been the
          oldest known — and that is accepted because FIFTY-SEVEN charcoal samples were dated and published with the
          stratigraphy. Karahan Tepe is monumental architecture built by people who had not yet taken up farming,
          accepted because it has been dug since 2019 under a named director. Nabta Playa&apos;s radiocarbon is
          solid and its astronomical reading is argued about — and its own authors said certainty was hard, because
          sand moves and the stones are damaged. Then Visočica at Visoko, cored by geologists who found the same
          conglomerate, clay and sandstone as every neighbouring hill, its triangular profile a FLATIRON; and
          Gornaya Shoria, granite TORS where orthogonal joints split the rock into rectangular blocks and weathering
          rounds their corners. Third and last time this dataset makes the point, so plainly: ROCK FRACTURES IN
          STRAIGHT LINES. A right angle is not a signature.
        </DatasetOffer>
      )}

      {isStaff && !hasAncientSitesAccepted && (
        <DatasetOffer
          title="Add the sites where the accepted date is the surprising one?"
          busyLabel="Adding the records…"
          label="Add these sites"
          onAdd={() =>
            new Promise<void>((resolve) => {
              startSeed(async () => {
                const result = await seedAncientSitesAcceptedDataset(communitySlug);
                if (result && "error" in result) setSeedError(result.error);
                setReloadToken((token) => token + 1);
                router.refresh();
                resolve();
              });
            })
          }
        >
          Read enough disputed-date records and a false impression creeps in: that the alternative claim is always
          the astonishing one and official chronology is always the deflating answer. These three are all
          mainstream, all arrived at by ordinary means, and all MORE interesting than the alternative accounts
          attached to them. Malta&apos;s temples are among the oldest free-standing buildings on Earth — older than
          Giza, older than Stonehenge — and that is the radiocarbon answer; nobody needed an alternative chronology
          to get there. Nan Madol is the most precisely dated building in the whole dataset, because uranium–thorium
          was run on coral IN THE WALL rather than on a deposit nearby: a twenty-year window, AD 1180 to 1200. And
          Rapa Nui is where the MAINSTREAM date moved, and moved LATER — AD 400–800 was the accepted figure for
          decades until Hunt and Lipo&apos;s stricter sample selection put settlement at about AD 1200. Put that
          beside Pedra Furada, where the accepted date moved earlier, and you get the useful lesson: revision runs
          both ways, by the same methods, and neither direction is a scandal. What changed at Rapa Nui was which
          measurements to believe — they excluded old wood, the same contaminant that makes Giza&apos;s mortar dates
          messy and cannot be excluded there.
        </DatasetOffer>
      )}

      {isStaff && !hasAncientSitesWorkedStone && (
        <DatasetOffer
          title="Add the worked-stone sites?"
          busyLabel="Adding the records…"
          label="Add these sites"
          onAdd={() =>
            new Promise<void>((resolve) => {
              startSeed(async () => {
                const result = await seedAncientSitesWorkedStoneDataset(communitySlug);
                if (result && "error" in result) setSeedError(result.error);
                setReloadToken((token) => token + 1);
                router.refresh();
                resolve();
              });
            })
          }
        >
          Baalbek, the Osireion at Abydos, and Giza — three sites where NOBODY doubts the stone was cut by people, so
          the argument is about who cut it. That makes each record a study in where a date for worked stone can
          actually come from. At Baalbek it comes from the quarry: the two largest blocks were never moved at all,
          and one was abandoned because of a flaw along an edge, which is a quarryman&apos;s decision recorded in
          rock. &quot;Nobody could have moved stones that size&quot; is answered by the fact that nobody did. At
          Abydos there are THREE named attributions and all three were specialists — Seti I by a cartouche on the
          entrance passage (and not one inscription inside), the 4th Dynasty by Naville from the cyclopean masonry,
          and Amenemhet III via Strabo. And Giza carries three uses of precession on one record: Spence dated the
          ACT of orienting the Great Pyramid to within a few years and other specialists published against her;
          Bauval ran Orion&apos;s belt backwards to 10,500 BCE, which is a date for a SKY; and Posnansky at Tiwanaku
          ran a solstice azimuth backwards at a star&apos;s rate and got nothing. Same physics, three standings.
          Giza&apos;s mortar is here too, with its real scatter — about 400 years, running older than the textbook
          date. Tidier summaries in either direction are both wrong.
        </DatasetOffer>
      )}

      {isStaff && !hasAncientSitesSubmerged && (
        <DatasetOffer
          title="Add the drowned coasts?"
          busyLabel="Adding the records…"
          label="Add these sites"
          onAdd={() =>
            new Promise<void>((resolve) => {
              startSeed(async () => {
                const result = await seedAncientSitesSubmergedDataset(communitySlug);
                if (result && "error" in result) setSeedError(result.error);
                setReloadToken((token) => token + 1);
                router.refresh();
                resolve();
              });
            })
          }
        >
          Sea level in the early Holocene is known well — it rose some sixty metres between roughly 10,000 and 5000
          BCE — so for any depth there is a real, checkable answer to &quot;when was this last dry land&quot;. What
          that buys you is a FLOOR, and only if two things hold: the thing was made by people, and it is still where
          it was made. On each of these five records a different link in that chain is the one being argued about.
          At Yonaguni and Bimini nobody disputes the depth or the date — the question is whether anyone shaped the
          rock, and at Bimini a core through the blocks could answer it, because the bedding runs continuously from
          one block into the next. At the Gulf of Khambhat the radiocarbon is accepted by everyone and the material
          was DREDGED, so nothing recovered can be tied to anything on the sonar: wood is not a city. Two of these
          are not disputes at all, and they are why the group is worth having — a twelve-metre worked monolith at
          forty metres depth off Pantelleria, peer-reviewed, on a bank the sea took at 9350 ± 200 BP; and Dwarka, a
          genuinely drowned port excavated by divers under archaeological control. Submerged structures of real
          antiquity are an ordinary finding. Also here: Kimura himself revised Yonaguni down to 2,000–3,000 years in
          2007, and the 10,000-year figure kept circulating under his name anyway.
        </DatasetOffer>
      )}

      {isStaff && !hasAncientSitesArtefacts && (
        <DatasetOffer
          title="Add the objects said to have come out of old rock?"
          busyLabel="Adding the records…"
          label="Add these records"
          onAdd={() =>
            new Promise<void>((resolve) => {
              startSeed(async () => {
                const result = await seedAncientSitesArtefactsDataset(communitySlug);
                if (result && "error" in result) setSeedError(result.error);
                setReloadToken((token) => token + 1);
                router.refresh();
                resolve();
              });
            })
          }
        >
          A metal vessel in blasting rubble at Dorchester in 1852. A gold chain in a lump of coal at Morrisonville in
          1891. Eight lines in an 1862 journal about bones on a coal bed in Macoupin County. Stone mortars under a
          lava cap in California, argued in print by two of the most senior scientists in America. These records all
          have the SAME SHAPE, and it is the shape that teaches: a date for the REPORT, which is certain; a date for
          the HOST ROCK, which is also certain and is nobody&apos;s point of disagreement; and, for four of the five,
          no date for the OBJECT at all — because no object here has ever been dated. &quot;Found associated with
          coal&quot; is not &quot;scientifically dated to 300 million years&quot;, and you can watch that
          substitution happen by reading the two claims next to each other. What is actually in dispute is
          PROVENANCE: who saw what, when, and whether anyone independent ever did. At Morrisonville the finder&apos;s
          husband owned the newspaper that reported it and was the town jeweller — which is not an accusation, and is
          recorded because it is how much verification exists. Michael Cremo appears throughout and discovered none
          of it: his 1993 compilation is its own record, making its own and quite different claim about how evidence
          gets set aside.
        </DatasetOffer>
      )}

      {isStaff && !hasEarlyAustralia && (
        <DatasetOffer
          title="Add the early Australian records?"
          busyLabel="Adding the records…"
          label="Add these records"
          onAdd={() =>
            new Promise<void>((resolve) => {
              startSeed(async () => {
                const result = await seedEarlyAustraliaDataset(communitySlug);
                if (result && "error" in result) setSeedError(result.error);
                setReloadToken((token) => token + 1);
                router.refresh();
                resolve();
              });
            })
          }
        >
          Three records, and the distinctions between them are the point. At Moyjil on the Victorian coast the
          deposit really is about 120,000 years old and that is not disputed — what is disputed is whether people
          made the burnt stones and gathered the shells, and the researchers put it as a question in their own
          titles: &quot;nature or people?&quot; and &quot;is it a hearth?&quot;. Madjedbebe in Arnhem Land has an
          assemblage nobody disputes is artefacts, interpreted as occupation by about 65,000 years ago, with a
          published argument that a tropical sand sheet could have moved small artefacts downwards and the
          excavators&apos; reply on the record beside it. And arrival in Sahul is its own record, because an
          occupation date at one rock shelter is a MINIMUM for presence on a continent and never a date of arrival —
          a question the archaeology and the 2025 genetic commentaries currently answer differently.
        </DatasetOffer>
      )}

      {isStaff && !hasAncientSites && (
        <DatasetOffer
          title="Add the ancient sites whose proposed dates disagree?"
          busyLabel="Adding the records…"
          label="Add these sites"
          onAdd={() =>
            new Promise<void>((resolve) => {
              startSeed(async () => {
                const result = await seedAncientSitesDataset(communitySlug);
                if (result && "error" in result) setSeedError(result.error);
                setReloadToken((token) => token + 1);
                router.refresh();
                resolve();
              });
            })
          }
        >
          Five records where a site carries more than one proposed date, and the dates are answers to different
          questions. The Great Sphinx has three, four and a half thousand years apart: Egyptology dating a monument by
          its place in Khafre&apos;s complex, Schoch dating the WEATHERING and reasoning back to a wetter climate, and
          Hancock and Bauval dating the SKY of 10,500 BCE. Gunung Padang has the clearest case of the confusion the
          whole dataset is built against — a paper proposing construction 27,000 years ago, retracted because the
          radiocarbon came from soil that was not associated with any artefacts, so the sediment really is that old
          and nothing follows about anybody building in it. The Ottosdal objects carry one date and it is of the rock
          they came out of, not of them. The Cerutti mastodon is a disputed claim in Nature rather than an
          alternative-history one, and the reply by ten specialists is on the record with it. And Göbekli Tepe is
          here as the control: older than Schoch&apos;s Sphinx, disputed by nobody, because OLD IS NOT THE SAME AS
          ALTERNATIVE.
        </DatasetOffer>
      )}

      {isStaff && !hasFloodRegions && (
        <DatasetOffer
          title="Add North America, the Pacific and northern Europe?"
          busyLabel="Adding the records…"
          label="Add these traditions"
          onAdd={() =>
            new Promise<void>((resolve) => {
              startSeed(async () => {
                const result = await seedFloodRegionsDataset(communitySlug);
                if (result && "error" in result) setSeedError(result.error);
                setReloadToken((token) => token + 1);
                router.refresh();
                resolve();
              });
            })
          }
        >
          Six records that break the last assumptions. The Haudenosaunee Sky Woman account has NO FLOOD IN IT — the
          world below was always water, nothing is destroyed and land is made rather than uncovered — and compendia
          file it as a flood myth and then count it as evidence that flood stories are universal. The Anishinaabe
          account shares its earth-diver shape and stays a separate record, because a shared shape stops being a
          finding the moment two nations are merged to display it. In the Norse account the frost giants drown in
          Ymir&apos;s blood and there are no people in the story at all. The Māori flood is prayed for, by people, to
          settle an argument about doctrine. The Hawaiian one is a rising sea in the native historians and closer to
          Genesis in a collector who drew Christian material into Hawaiian genealogy. And the last record is about the
          evidence itself: fewer than two dozen sub-Saharan African traditions appear in the standard indexes, and
          Frazer said there were none — which is a fact about collecting, not about Africa.
        </DatasetOffer>
      )}

      {isStaff && !hasFloodAmericas && (
        <DatasetOffer
          title="Add the Mesoamerican and Andean traditions?"
          busyLabel="Adding the records…"
          label="Add these flood traditions"
          onAdd={() =>
            new Promise<void>((resolve) => {
              startSeed(async () => {
                const result = await seedFloodAmericasDataset(communitySlug);
                if (result && "error" in result) setSeedError(result.error);
                setReloadToken((token) => token + 1);
                router.refresh();
                resolve();
              });
            })
          }
        >
          Four records, and not one of them dates a flood — because not one of the sources does. The Popol Vuh&apos;s
          wooden people are not humanity: they are a failed attempt at it, destroyed because they could not speak the
          names of their makers, and the survivors became monkeys. The Aztec Fourth Sun ends in water, and the Leyenda
          de los Soles gives a real elapsed count — four hundred years, two ages and seventy-six — anchored to nothing
          that can be converted. In the Huarochirí account a llama warns its owner, the refuge is a mountain already
          crowded with animals, nobody is chosen and there is no ark. That manuscript was compiled around 1608 by
          indigenous assistants working for a judge in the campaign to destroy the beliefs he was having written down,
          and its own redactor notes that Christians read it as Noah&apos;s flood &ldquo;but they believe it was Villca
          Coto mountain that saved them&rdquo;. The circumstances are their own dated record.
        </DatasetOffer>
      )}

      {isStaff && !hasFloodSubmerged && (
        <DatasetOffer
          title="Add the drowned lands, and the coasts people remember?"
          busyLabel="Adding the records…"
          label="Add the drowned lands"
          onAdd={() =>
            new Promise<void>((resolve) => {
              startSeed(async () => {
                const result = await seedFloodSubmergedDataset(communitySlug);
                if (result && "error" in result) setSeedError(result.error);
                setReloadToken((token) => token + 1);
                router.refresh();
                resolve();
              });
            })
          }
        >
          The same question from both ends. Doggerland, the Sunda Shelf and the floor of the Persian Gulf were land and
          are not — measurements, dated by seismic survey and radiocarbon, and drowned over thousands of years rather
          than in an afternoon. Against them, two South Australian accounts: the Ngarrindjeri Ngurunderi narrative, in
          which Backstairs Passage could be walked, and the Narungga account of Spencer Gulf as marshy country with
          freshwater lagoons. A published method reads each for the water depth that would make it literally true and
          dates THAT — which is not the same as dating the story, and the difference is the whole record. Every account
          carries two claims kept apart: when the water rose, which is geology, and that the telling remembers it,
          which is a proposal most scientists doubt. The nations stay distinct; there is no &ldquo;Aboriginal flood
          myth&rdquo; here and there will not be one.
        </DatasetOffer>
      )}

      {isStaff && !hasFloodChina && (
        <DatasetOffer
          title="Add the Chinese Great Flood?"
          busyLabel="Adding the records…"
          label="Add the Chinese flood records"
          onAdd={() =>
            new Promise<void>((resolve) => {
              startSeed(async () => {
                const result = await seedFloodChinaDataset(communitySlug);
                if (result && "error" in result) setSeedError(result.error);
                setReloadToken((token) => token + 1);
                router.refresh();
                resolve();
              });
            })
          }
        >
          The sharpest case in the flood material, because the argument is in the journals. In 2016 Science published a
          paper placing an outburst flood at Jishi Gorge around 1920 BCE and identifying it as the flood Yu controlled —
          and Science then published a Comment arguing the events are not even contemporary. Both are here, because
          seeding one would turn a live dispute into a finding. The tradition is also a different shape from every
          other on this timeline: no ark, no chosen survivor, no end of humanity. Gun fails by damming the water and Yu
          succeeds by giving it a path to the sea, and the moral is about method.
        </DatasetOffer>
      )}

      {/* ---- Are the pictures actually there? --------------------------------
          A picture is added by writing a URL into a file, and nobody can tell
          whether it resolves until somebody opens the record. A broken one is
          silent: the page renders, the layout holds, and a grey box sits where
          a photograph should be. This asks. It changes nothing. */}
      {isStaff && (
        <DatasetOffer
          title="Check the pictures?"
          busyLabel="Asking every picture…"
          label="Check every picture"
          onAdd={() =>
            new Promise<void>((resolve) => {
              startSeed(async () => {
                setPictureReport(null);
                const result = await checkTimelinePictures(communitySlug);
                if (result && "error" in result) setPictureReport({ kind: "error", message: result.error });
                else if (result && "checked" in result) {
                  if (result.checked === 0) setPictureReport({ kind: "none" });
                  else if (result.problems.length === 0)
                    setPictureReport({ kind: "all-good", checked: result.checked });
                  else setPictureReport({ kind: "problems", checked: result.checked, problems: result.problems });
                }
                resolve();
              });
            })
          }
        >
          {recordsMissingPictures > 0 && (
            <span className="mb-3 block rounded-lg border-l-4 border-l-danger bg-danger/5 p-3 text-foreground">
              <span className="block font-semibold">
                {recordsMissingPictures === 1
                  ? "One picture is available to a record here that never received it."
                  : `${recordsMissingPictures} pictures are available to records here that never received them.`}
              </span>
              <span className="mt-1 block">
                Pictures were added to these datasets after most communities had already taken them, and the card that
                offers a dataset withdraws once you have it — so there was nowhere to press. This counts PICTURES and
                not records: a record that arrived with one picture and is now offered three is two short, and is
                counted as two. Use <span className="font-medium">Check for corrections</span>, below, which fills
                them in a batch at a time — press it until this number reaches zero. Checking the pictures will not:
                it only tests the ones that are already here.
              </span>
            </span>
          )}
          Every picture on every record here, fetched from the server to see whether it still answers. Nothing is
          changed and nothing is removed — the report names the records so a broken one can be fixed or dropped
          deliberately. A picture that answers with an error page rather than an image is reported too, because that
          is what a renamed file looks like and a status check alone would call it healthy.
        </DatasetOffer>
      )}

      {/* THE ANSWER, WHERE THE QUESTION WAS ASKED. It stays until dismissed:
          a report that vanishes on the next render is indistinguishable from a
          button that does nothing, which is exactly how this read before. */}
      {isStaff && pictureReport && (
        <div className="mt-3 rounded-xl border border-border bg-card p-4 sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <h3 className="text-sm font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              Picture check
            </h3>
            <button
              type="button"
              onClick={() => setPictureReport(null)}
              aria-label="Dismiss the picture check"
              className="shrink-0 rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {pictureReport.kind === "error" && (
            <p className="mt-2 text-sm text-danger">
              <span className="font-medium">The check could not run.</span> {pictureReport.message}
            </p>
          )}

          {pictureReport.kind === "none" && (
            <p className="mt-2 text-sm text-muted-foreground">
              <span className="font-medium text-foreground">No pictures to check.</span> Nothing on this timeline has
              an image yet — so there is nothing broken, and nothing missing that was expected.
            </p>
          )}

          {pictureReport.kind === "all-good" && (
            <p className="mt-2 text-sm text-muted-foreground">
              <span className="font-medium text-foreground">
                All {pictureReport.checked} {pictureReport.checked === 1 ? "picture" : "pictures"} load.
              </span>{" "}
              Each was asked for from the server and answered with an image.
            </p>
          )}

          {pictureReport.kind === "problems" &&
            (() => {
              // RATE-LIMITED IS NOT BROKEN. A 429 is the host asking us to
              // slow down and says nothing about whether the file exists — so
              // those are counted apart and never listed as pictures that
              // failed. Listing them was how a report of 49 "broken" pictures
              // turned out to be mostly healthy ones.
              const broken = pictureReport.problems.filter((problem) => problem.outcome !== "rate-limited");
              const unchecked = pictureReport.problems.length - broken.length;
              return (
                <>
                  <p className="mt-2 text-sm text-muted-foreground">
                    <span className="font-medium text-foreground">
                      {broken.length === 0
                        ? "Nothing failed."
                        : `${broken.length} of ${pictureReport.checked} did not load.`}
                    </span>{" "}
                    Nothing has been changed — this is a report.
                  </p>
                  {unchecked > 0 && (
                    <p className="mt-2 rounded-lg border border-border bg-muted/40 p-3 text-sm text-muted-foreground">
                      <span className="font-medium text-foreground">
                        {unchecked === 1 ? "One picture" : `${unchecked} pictures`} could not be checked.
                      </span>{" "}
                      The host asked us to slow down (429), which says nothing about whether{" "}
                      {unchecked === 1 ? "it loads" : "they load"}. Run the check again in a few minutes.
                    </p>
                  )}

                  {/* WHEN EVERY PICTURE FAILS THE SAME WAY, THE PICTURES ARE NOT
                      THE PROBLEM. A server behind a proxy that refuses outbound
                      requests answers 403 for every URL alike, and the honest
                      report then names twelve healthy records as broken — which
                      sends somebody editing good data to fix a network. Twelve
                      files going bad at once in identical fashion is not what
                      rot looks like; a blocked server is exactly what it looks
                      like, so say so before the list rather than after it. */}
                  {broken.length === pictureReport.checked &&
                    pictureReport.checked > 2 &&
                    new Set(broken.map((problem) => problem.detail)).size === 1 && (
                      <p className="mt-2 rounded-lg border border-border bg-muted/40 p-3 text-sm text-muted-foreground">
                        <span className="font-medium text-foreground">Read this before editing anything.</span> Every
                        picture failed in the same way — {broken[0].detail}. That is what a server which cannot reach
                        the internet looks like, not what {pictureReport.checked} separately broken addresses look
                        like. Check whether this server is allowed to make outbound requests before changing any
                        record below.
                      </p>
                    )}
                  <ul className="mt-3 space-y-2">
                    {broken.map((problem, index) => (
                      <li key={`${problem.slug}-${index}`} className="text-sm">
                        <a
                          href={`/c/${communitySlug}/timeline/${problem.slug}`}
                          className="font-medium text-foreground hover:text-accent hover:underline"
                        >
                          {problem.title}
                        </a>
                        <span className="text-muted-foreground">
                          {" "}
                          — {problem.where === "cover" ? "cover image" : "picture"}: {problem.detail}
                        </span>
                      </li>
                    ))}
                  </ul>
                </>
              );
            })()}
        </div>
      )}

      {/* PICTURES STILL POINTING AT SOMEBODY ELSE'S SERVER. A copy that
          failed at seeding time keeps its original address for good, so a
          reader's browser asks Wikimedia for it on every visit — and the
          picture check keeps listing it. This tries the copy again. */}
      {isStaff && (
        <DatasetOffer
          title="Bring hotlinked pictures in?"
          busyLabel="Copying pictures in…"
          label="Bring hotlinked pictures in"
          onAdd={() =>
            new Promise<void>((resolve) => {
              startSeed(async () => {
                setHotlinkReport(null);
                const result = await bringHotlinkedPicturesIn(communitySlug);
                if (result && "error" in result) setHotlinkReport({ kind: "error", message: result.error });
                else if (result) setHotlinkReport({ kind: "done", ...result });
                resolve();
              });
            })
          }
        >
          Copies pictures that still load from Wikimedia or another listed source into this community&apos;s own
          storage, so they no longer depend on somebody else&apos;s server. Only the address changes — captions,
          credits and order stay as they are, and nothing is removed. Pictures from hosts that are not on the list of
          licensed sources, or with no record of where they came from, are left where they are. It works a batch at a
          time: press it until nothing is left waiting.
        </DatasetOffer>
      )}

      {isStaff && hotlinkReport && (
        <div className="mt-3 rounded-xl border border-border bg-card p-4 sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <h3 className="text-sm font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              Bringing pictures in
            </h3>
            <button
              type="button"
              onClick={() => setHotlinkReport(null)}
              aria-label="Dismiss the report on bringing pictures in"
              className="shrink-0 rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {hotlinkReport.kind === "error" && (
            <p className="mt-2 text-sm text-danger">
              <span className="font-medium">Nothing was copied.</span> {hotlinkReport.message}
            </p>
          )}

          {hotlinkReport.kind === "done" && (
            <>
              <p className="mt-2 text-sm text-muted-foreground">
                <span className="font-medium text-foreground">
                  {hotlinkReport.broughtIn === 0
                    ? "No pictures were copied in."
                    : `${hotlinkReport.broughtIn} ${hotlinkReport.broughtIn === 1 ? "picture" : "pictures"} copied in, on ${hotlinkReport.recordsUpdated} ${hotlinkReport.recordsUpdated === 1 ? "record" : "records"}.`}
                </span>
                {hotlinkReport.stillWaiting > 0 && (
                  <>
                    {" "}
                    {hotlinkReport.stillWaiting} more {hotlinkReport.stillWaiting === 1 ? "is" : "are"} waiting —
                    press the button again.
                  </>
                )}
                {hotlinkReport.broughtIn === 0 &&
                  hotlinkReport.stillWaiting === 0 &&
                  hotlinkReport.failures.length === 0 &&
                  " Every picture that can be copied in already has been."}
              </p>
              {hotlinkReport.leftAlone > 0 && (
                <p className="mt-2 text-sm text-muted-foreground">
                  {hotlinkReport.leftAlone === 1 ? "One picture was" : `${hotlinkReport.leftAlone} pictures were`} left
                  where {hotlinkReport.leftAlone === 1 ? "it is" : "they are"}: from a host that is not a listed
                  source, or with no record of where {hotlinkReport.leftAlone === 1 ? "it" : "they"} came from.
                </p>
              )}
              {hotlinkReport.failures.length > 0 && (
                <>
                  <p className="mt-2 text-sm text-muted-foreground">
                    <span className="font-medium text-foreground">
                      {hotlinkReport.failures.length} could not be copied
                    </span>{" "}
                    and still point where they did. Nothing was removed.
                  </p>
                  <ul className="mt-3 space-y-2">
                    {hotlinkReport.failures.map((failure, index) => (
                      <li key={`${failure.slug}-${index}`} className="text-sm">
                        <a
                          href={`/c/${communitySlug}/timeline/${failure.slug}`}
                          className="font-medium text-foreground hover:text-accent hover:underline"
                        >
                          {failure.title}
                        </a>
                        <span className="text-muted-foreground"> — {failure.reason}</span>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </>
          )}
        </div>
      )}

      {/* ---- Bringing a dataset that is already here up to date --------------
          The seeders skip an event that already exists, which is what makes
          running one twice harmless — and also means a correction to a seed
          file never reaches a community that took the dataset earlier. This is
          the way back. Offered to staff whenever this community has any seeded
          records at all; pressing it on an up-to-date community says so and
          changes nothing. */}
      {isStaff && (hasShowcase || hasHannibal || hasDeepTime || hasEarlySapiens || hasAtlantis || hasLemuria || hasCosmology || hasFloodPhysical || hasFloodMesopotamia || hasFloodEurasia || hasFloodChina) && (
        <DatasetOffer
          title="Bring the seeded datasets back up to date?"
          busyLabel="Checking the records…"
          label="Check for corrections"
          onAdd={() =>
            new Promise<void>((resolve) => {
              startSeed(async () => {
                const result = await refreshSeededDatasets(communitySlug);
                if (result && "error" in result) setSeedError(result.error);
                else if (result && "updated" in result) {
                  // Two different repairs, reported separately: a date that was
                  // WRONG and has been corrected, and a connection that was
                  // MISSING and has been added. Rolling them into one number
                  // would tell a reader their dates had changed when nothing of
                  // the sort had happened.
                  const parts: string[] = [];
                  // RESTORED RECORDS COME FIRST AND ARE NAMED. A number alone
                  // would tell somebody their timeline had changed without
                  // telling them how — and if they removed one of these on
                  // purpose, seeing its name is how they find out it is back.
                  if (result.restored > 0) {
                    parts.push(
                      `Put back ${result.restored} missing ${result.restored === 1 ? "record" : "records"}: ${result.restoredTitles.join(", ")}.`
                    );
                  }
                  if (result.pictured > 0) {
                    parts.push(
                      `Added ${result.pictured} ${result.pictured === 1 ? "picture" : "pictures"}.`
                    );
                  }
                  // SAY THAT MORE ARE COMING, or the run looks like it failed
                  // halfway. Each press brings in a fixed number so the request
                  // always finishes; the rest wait for the next one.
                  if (result.picturesStillMissing > 0) {
                    parts.push(
                      `${result.picturesStillMissing} more ${
                        result.picturesStillMissing === 1 ? "picture is" : "pictures are"
                      } still waiting — press this again to continue.`
                    );
                  }
                  if (result.updated > 0) {
                    parts.push(
                      `Updated ${result.updated} ${result.updated === 1 ? "date" : "dates"}${
                        result.changed.length > 0 ? ` on ${result.changed.join(", ")}` : ""
                      }.`
                    );
                  }
                  if (result.linked > 0) {
                    parts.push(
                      `Added ${result.linked} ${result.linked === 1 ? "connection" : "connections"} between records.`
                    );
                  }
                  // TEXT AND PICTURE CORRECTIONS, each named for what it did:
                  // a rewritten description and a removed picture are different
                  // news to somebody who knows their timeline.
                  if (result.retexted > 0) {
                    parts.push(
                      `Brought the wording of ${result.retexted} ${result.retexted === 1 ? "record" : "records"} up to date.`
                    );
                  }
                  if (result.picturesRemoved > 0) {
                    parts.push(
                      `Removed ${result.picturesRemoved} ${
                        result.picturesRemoved === 1 ? "picture the datasets no longer use" : "pictures the datasets no longer use"
                      }.`
                    );
                  }
                  if (result.picturesCorrected > 0) {
                    parts.push(
                      `Corrected the details of ${result.picturesCorrected} ${result.picturesCorrected === 1 ? "picture" : "pictures"}.`
                    );
                  }
                  // "Nothing changed" is the headline whenever nothing did —
                  // the kept count goes after it rather than standing alone,
                  // which read as though something had happened.
                  if (parts.length === 0) parts.push("Nothing needed changing — every seeded record here already matches.");
                  if (result.classified > 0) {
                    parts.push(
                      `Classified ${result.classified} ${result.classified === 1 ? "picture" : "pictures"} by what they show.`
                    );
                  }
                  if (result.keptBecauseEdited > 0) {
                    parts.push(
                      result.keptBecauseEdited === 1
                        ? "1 date was left alone because somebody here had edited it."
                        : `${result.keptBecauseEdited} dates were left alone because somebody here had edited them.`
                    );
                  }
                  if (result.textKeptBecauseEdited > 0) {
                    parts.push(
                      result.textKeptBecauseEdited === 1
                        ? "1 record's wording was left alone because somebody here had edited it."
                        : `${result.textKeptBecauseEdited} records' wording was left alone because somebody here had edited it.`
                    );
                  }
                  if (result.picturesKeptBecauseEdited > 0) {
                    parts.push(
                      result.picturesKeptBecauseEdited === 1
                        ? "1 record's pictures were left alone because somebody here had arranged them."
                        : `${result.picturesKeptBecauseEdited} records' pictures were left alone because somebody here had arranged them.`
                    );
                  }
                  setSeedNote(parts.join(" "));
                }
                setReloadToken((token) => token + 1);
                router.refresh();
                resolve();
              });
            })
          }
        >
          {datasetGaps.length > 0 && (
            <span className="mb-3 block rounded-lg border-l-4 border-l-danger bg-danger/5 p-3 text-foreground">
              <span className="block font-semibold">
                {datasetGaps.length === 1
                  ? "One dataset here is incomplete."
                  : `${datasetGaps.length} datasets here are incomplete.`}
              </span>
              <span className="mt-1 block">
                {datasetGaps.map((gap) => `${gap.label} (${gap.have} of ${gap.total})`).join(", ")}.
              </span>
              <span className="mt-1 block">
                A dataset&apos;s own card disappears as soon as any one of its records exists, so a run that stopped
                partway leaves a timeline that looks finished and is not. Pressing the button below adds exactly the
                missing records and nothing else.
              </span>
            </span>
          )}
          Research does not stop when a dataset ships. When a seeded date turns out to rest on something different from
          what the file first said — as Steiner&apos;s 7227 BC did, which is counted back from a boundary he gives
          rather than stated by him — the correction cannot reach a community that already took the dataset, because
          the seeders deliberately never overwrite what is already there. This checks. It updates only the wording,
          method, evidence and source of dates it can match exactly, it never adds or removes a date, and it leaves
          untouched anything anybody here has edited. It also adds any CONNECTIONS BETWEEN RECORDS the dataset has
          gained since — who said Mu and Lemuria were the same place, and which tradition puts which continent first —
          because those arrived after both datasets had already shipped.
          {" "}
          <strong className="font-semibold text-foreground">
            It also puts back any record from a dataset you have that has since gone missing.
          </strong>{" "}
          The card that offers a dataset withdraws once you have taken it, so until now a record deleted afterwards
          could not be added again from anywhere in the app. Anything restored is named in the result, so if you
          removed one on purpose you can see it is back and remove it again.
        </DatasetOffer>
      )}

      {/* WHAT THE LAST BUTTON SAID. One place, always on the page, stays until
          dismissed. Before this existed the answer was written into a variable
          rendered only inside offers that withdraw once their dataset is
          seeded, so on a set-up timeline every one of these buttons was silent.
          Placed with the offers rather than at the top of the page because this
          is where the button that produced it is. */}
      {isStaff && seedReport && (
        <div
          // A message below the fold is a message nobody reads, which is the
          // failure this panel exists to fix — so it brings itself into view.
          // ONCE. This was an inline callback ref, and React calls one of
          // those on every render, not just on mount: while a report was
          // showing, every re-render dragged the page back down to it and the
          // reader could not scroll away. The effect below runs on the report
          // itself changing, which is the thing worth reacting to.
          ref={seedReportRef}
          className={cn(
            "mt-3 rounded-xl border p-4 sm:p-5",
            seedReport.tone === "error" ? "border-danger/40 bg-danger/5" : "border-border bg-card"
          )}
        >
          <div className="flex items-start justify-between gap-3">
            <p
              className={cn(
                "text-sm",
                seedReport.tone === "error" ? "font-medium text-danger" : "text-foreground"
              )}
            >
              {seedReport.text}
            </p>
            <button
              type="button"
              onClick={() => setSeedReport(null)}
              aria-label="Dismiss this message"
              className="shrink-0 rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* ---- Detail panel --------------------------------------------------- */}


      {adding && userId && (
        <AddEventFlow
          communitySlug={communitySlug}
          userId={userId}
          tracks={tracks}
          isStaff={isStaff}
          onClose={async (createdSlug) => {
            setAdding(false);
            setReloadToken((token) => token + 1);
            if (!createdSlug) return;
            const created = await loadTimelineEvent(communitySlug, createdSlug);
            if (created) goTo(created);
          }}
        />
      )}
    </div>
  );
}

/**
 * The bar shown while "See all" has narrowed the timeline to one cluster's
 * records: how many, and the one button that brings everything back.
 */
function ShowingOnlyBar({ count, onClear, className }: { count: number; onClear: () => void; className?: string }) {
  return (
    <div
      role="status"
      className={cn(
        "mt-3 flex items-center gap-3 rounded-xl border border-accent/40 bg-accent-soft px-4 py-2.5 text-sm text-foreground",
        className
      )}
    >
      <span className="min-w-0 flex-1">
        Showing only these <span className="font-semibold tabular-nums">{count}</span> {count === 1 ? "record" : "records"}.
      </span>
      <button
        type="button"
        onClick={onClear}
        className="shrink-0 rounded-full bg-accent px-3.5 py-1.5 text-xs font-semibold text-white hover:opacity-90"
      >
        Show everything
      </button>
    </div>
  );
}
