/**
 * Performance Report metrics (random demo copy, English UI).
 */

export type ReportPeriod = "week" | "month";

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randFloat(min: number, max: number, decimals: number): number {
  const v = Math.random() * (max - min) + min;
  return Math.round(v * 10 ** decimals) / 10 ** decimals;
}

/** Random int in [lo, hi] capped so result never exceeds `cap` (for growth/decline vs largest delta). */
function randIntCapped(lo: number, hi: number, cap: number): number {
  const hi2 = Math.min(hi, cap);
  if (hi2 < lo) {
    return Math.max(1, hi2);
  }
  return randInt(lo, hi2);
}

function cmpLabel(period: ReportPeriod): "WoW" | "MoM" {
  return period === "month" ? "MoM" : "WoW";
}

export type GrowthBlock = {
  mainLine: string;
  /** Short metric name for compact tables (no “rose from … to …” copy). */
  metricShortLabel: string;
  badgeUp: string;
  subNote: string;
};

export type DeclineBlock = {
  kind:
    | "vpt_old"
    | "vpt_new"
    | "volume"
    | "registrations"
    | "traders"
    | "conversion"
    | "start_trading"
    | "active_share";
  line: string;
  pctWow: number;
  compareLabel: "WoW" | "MoM";
  subNote: string;
};

export type PerformanceMetrics = {
  growth: GrowthBlock;
  decline: DeclineBlock;
  largestDelta: {
    metricName: string;
    badgeText: string;
    badgePositive: boolean;
    subNote: string;
  };
  commission: {
    amount: number;
    /** Signed vs prior period: positive = up, negative = down. */
    pctWow: number;
    compareLabel: "WoW" | "MoM";
    subNote: string;
  };
};

function growthSubNoteFor(kind: string): string {
  const byKind: Record<string, string[]> = {
    conversion: [
      "Registrations strengthened and a larger share of users reached their first deposit.",
      "Less drop-off at verification; faster progression to start trading.",
      "Post-activation reminder triggers performed better.",
    ],
    vpt_all: [
      "Higher average ticket and trade frequency in core pairs.",
      "New retention tools for active traders went live.",
      "Mix shifted toward more liquid sessions.",
    ],
    registrations: [
      "Supported by acquisition campaigns and improved partner landings.",
      "Higher click-to-registration conversion.",
      "Lower abandonment on e-mail / phone steps.",
    ],
    traders: [
      "New client inflow outweighed churn in the long tail of the base.",
      "Previously dormant accounts reactivated after the mailing.",
      "Growth driven by geos with stronger registration economics.",
    ],
    start_trading: [
      "Shorter path from deposit to first trade via UX and nudges.",
      "More users finished onboarding and opened a first position.",
      "First-trade bonuses kicked in.",
    ],
    volume: [
      "Higher turnover on volatile days; more large-ticket trades.",
      "Average position size grew among the active cohort.",
      "Stronger interest in the week’s volatile instruments.",
    ],
    active_share: [
      "Fewer “stuck” users after deposit; more repeat market entries.",
      "Sleeping share fell after a series of triggered messages.",
      "Activity redistributed toward engaged segments.",
    ],
  };
  const list = byKind[kind] ?? byKind.conversion!;
  return list[randInt(0, list.length - 1)]!;
}

function buildGrowthBlock(period: ReportPeriod, c: "WoW" | "MoM", cap: number): GrowthBlock {
  const kinds = [
    "conversion",
    "conversion_act_first",
    "vpt_all",
    "registrations",
    "traders",
    "start_trading",
    "volume",
    "active_share",
  ] as const;
  const kind = kinds[randInt(0, kinds.length - 1)]!;
  const m = period === "month" ? 1.25 : 1;

  switch (kind) {
    case "conversion": {
      const pp = randIntCapped(5, Math.round(14 * m), cap);
      const fromPct = randInt(38, 52);
      const toPct = Math.min(95, fromPct + pp);
      return {
        mainLine: `Conversion (Reg → Act): ${fromPct}% → ${toPct}%`,
        metricShortLabel: "Conversion (Reg → Act)",
        badgeUp: `+${pp} p.p. ${c}`,
        subNote: growthSubNoteFor("conversion"),
      };
    }
    case "conversion_act_first": {
      const pp = randIntCapped(5, Math.round(14 * m), cap);
      const fromPct = randInt(42, 62);
      const toPct = Math.min(95, fromPct + pp);
      return {
        mainLine: `Conversion (Act → 1st Trade): ${fromPct}% → ${toPct}%`,
        metricShortLabel: "Conversion (Act → 1st Trade)",
        badgeUp: `+${pp} p.p. ${c}`,
        subNote: growthSubNoteFor("start_trading"),
      };
    }
    case "vpt_all": {
      const fromV = randFloat(1.08, 1.38, 2);
      const toV = randFloat(fromV + 0.04 * m, fromV + 0.22 * m, 2);
      return {
        mainLine: `VpT (all traders) rose from ${fromV} to ${toV}`,
        metricShortLabel: "VpT (all traders)",
        badgeUp: `+${randIntCapped(5, Math.round(14 * m), cap)} p.p. ${c}`,
        subNote: growthSubNoteFor("vpt_all"),
      };
    }
    case "registrations": {
      const pct = randIntCapped(4, Math.round(18 * m), cap);
      return {
        mainLine: "Registrations",
        metricShortLabel: "Registrations",
        badgeUp: `+${pct}% ${c}`,
        subNote: growthSubNoteFor("registrations"),
      };
    }
    case "traders": {
      const pct = randIntCapped(3, Math.round(12 * m), cap);
      return {
        mainLine: "Number of traders",
        metricShortLabel: "Number of traders",
        badgeUp: `+${pct}% ${c}`,
        subNote: growthSubNoteFor("traders"),
      };
    }
    case "start_trading": {
      const n = randInt(12, Math.round(85 * m));
      const pct = randIntCapped(5, Math.round(22 * m), cap);
      return {
        mainLine: `Start trading clients in the period: +${n}`,
        metricShortLabel: "Start trading clients",
        badgeUp: `+${pct}% ${c}`,
        subNote: growthSubNoteFor("start_trading"),
      };
    }
    case "volume": {
      const fromM = randFloat(5.2, 16.5, 1);
      const upPct = randIntCapped(4, Math.round(15 * m), cap);
      const toM = Math.round(fromM * (1 + upPct / 100) * 10) / 10;
      return {
        mainLine: `Volume rose from $${fromM}M to $${toM}M`,
        metricShortLabel: "Volume",
        badgeUp: `+${upPct}% ${c}`,
        subNote: growthSubNoteFor("volume"),
      };
    }
    case "active_share": {
      const fromP = randInt(58, 78);
      const pp = randIntCapped(3, Math.round(10 * m), cap);
      const toP = Math.min(92, fromP + pp);
      return {
        mainLine: `Share of active clients: ${fromP}% → ${toP}%`,
        metricShortLabel: "Share of active clients",
        badgeUp: `+${pp} p.p. ${c}`,
        subNote: growthSubNoteFor("active_share"),
      };
    }
  }
}

function declineSubNoteFor(kind: DeclineBlock["kind"]): string {
  const vptOld = [
    "Alongside weaker retention among long-term traders and softer activity late in the week.",
    "Some high-value clients shifted to less frequent trading.",
    "Correlates with a higher inactive share in the old-trader segment.",
  ];
  const vptNew = [
    "Faster churn after first trades for part of newcomers; shorter “honeymoon”.",
    "Geo mix shifted toward shorter retention cycles.",
    "Competition for new users pulled average starting VpT down.",
  ];
  const vol = [
    "Lower liquidity in key instruments; market volatility below expectations.",
    "Large traders cut size versus the prior week.",
    "Seasonal dip in risk-asset interest in adjacent geos.",
  ];
  const registrations = [
    "Campaign fatigue and higher CPL in a few key geos.",
    "Partner landings saw more drop-off before the registration step.",
    "Verification backlog lengthened the path to first login.",
  ];
  const traders = [
    "Churn in the long tail outweighed new funded accounts.",
    "Fewer repeat traders after a quiet macro week.",
    "Geo mix tilted toward segments with shorter account lifetimes.",
  ];
  const conversion = [
    "More users stalled between activation and first deposit.",
    "KYC friction and payout anxiety spiked mid-funnel.",
    "Reminder cadence underperformed versus the prior window.",
  ];
  const startTrading = [
    "Longer gap from deposit to first position for a growing share of users.",
    "Education nudges under-delivered after the welcome bonus window.",
    "Instrument discovery dropped after onboarding changes.",
  ];
  const activeShare = [
    "A larger funded cohort went dormant without repeat sessions.",
    "Push re-engagement underperformed versus the control cohort.",
    "Sleeping share rose after volatility cooled in core products.",
  ];
  const pools: Record<DeclineBlock["kind"], string[]> = {
    vpt_old: vptOld,
    vpt_new: vptNew,
    volume: vol,
    registrations,
    traders,
    conversion,
    start_trading: startTrading,
    active_share: activeShare,
  };
  const pool = pools[kind];
  return pool[randInt(0, pool.length - 1)]!;
}

function declineMetricShortLabel(kind: DeclineBlock["kind"]): string {
  switch (kind) {
    case "vpt_old":
      return "VpT (old traders)";
    case "vpt_new":
      return "VpT (new traders)";
    case "volume":
      return "Volume";
    case "registrations":
      return "Registrations";
    case "traders":
      return "Number of traders";
    case "conversion":
      return "Conversion (Reg → Act)";
    case "start_trading":
      return "Conversion (Act → 1st Trade)";
    case "active_share":
      return "Share of active clients";
  }
}

function buildDeclineBlock(period: ReportPeriod, c: "WoW" | "MoM", cap: number): DeclineBlock {
  const m = period === "month" ? 1.2 : 1;
  const branch = randInt(0, 7);
  if (branch === 0) {
    const fromVal = randFloat(1.15, 1.55, 2);
    const retDrop = randFloat(0.08, 0.28, 2);
    const toVal = Math.max(0.9, Math.round((fromVal - retDrop) * 100) / 100);
    return {
      kind: "vpt_old",
      line: `VpT (old traders) fell from ${fromVal} to ${toVal}`,
      pctWow: randIntCapped(Math.round(6 * m), Math.round(18 * m), cap),
      compareLabel: c,
      subNote: declineSubNoteFor("vpt_old"),
    };
  }
  if (branch === 1) {
    const fromVal = randFloat(0.95, 1.35, 2);
    const retDrop = randFloat(0.07, 0.22, 2);
    const toVal = Math.max(0.75, Math.round((fromVal - retDrop) * 100) / 100);
    return {
      kind: "vpt_new",
      line: `VpT (new traders) fell from ${fromVal} to ${toVal}`,
      pctWow: randIntCapped(Math.round(7 * m), Math.round(19 * m), cap),
      compareLabel: c,
      subNote: declineSubNoteFor("vpt_new"),
    };
  }
  if (branch === 2) {
    const fromM = randFloat(4.5, 18.2, 1);
    const dropPct = randIntCapped(Math.round(7 * m), Math.round(16 * m), cap);
    const toM = Math.max(0.5, Math.round(fromM * (1 - dropPct / 100) * 10) / 10);
    return {
      kind: "volume",
      line: `Volume fell from $${fromM}M to $${toM}M`,
      pctWow: dropPct,
      compareLabel: c,
      subNote: declineSubNoteFor("volume"),
    };
  }
  if (branch === 3) {
    const pctWow = randIntCapped(Math.round(5 * m), Math.round(22 * m), cap);
    return {
      kind: "registrations",
      line: "Registration volume slowed versus the prior period benchmark.",
      pctWow,
      compareLabel: c,
      subNote: declineSubNoteFor("registrations"),
    };
  }
  if (branch === 4) {
    const pctWow = randIntCapped(Math.round(4 * m), Math.round(18 * m), cap);
    return {
      kind: "traders",
      line: "Active trader count contracted versus the prior period.",
      pctWow,
      compareLabel: c,
      subNote: declineSubNoteFor("traders"),
    };
  }
  if (branch === 5) {
    const fromPct = randInt(40, 56);
    const drop = randIntCapped(Math.round(5 * m), Math.round(14 * m), cap);
    const toPct = Math.max(28, fromPct - drop);
    const pctWow = fromPct - toPct;
    return {
      kind: "conversion",
      line: `Conversion (Reg → Act) fell from ${fromPct}% to ${toPct}%`,
      pctWow: Math.max(1, pctWow),
      compareLabel: c,
      subNote: declineSubNoteFor("conversion"),
    };
  }
  if (branch === 6) {
    const fromPct = randInt(48, 72);
    const drop = randIntCapped(Math.round(6 * m), Math.round(16 * m), cap);
    const toPct = Math.max(32, fromPct - drop);
    const pctWow = fromPct - toPct;
    return {
      kind: "start_trading",
      line: `Conversion (Act → 1st Trade) fell from ${fromPct}% to ${toPct}%`,
      pctWow: Math.max(1, pctWow),
      compareLabel: c,
      subNote: declineSubNoteFor("start_trading"),
    };
  }
  const fromP = randInt(58, 82);
  const ppDrop = randIntCapped(Math.round(4 * m), Math.round(14 * m), cap);
  const toP = Math.max(42, fromP - ppDrop);
  const pctWow = fromP - toP;
  return {
    kind: "active_share",
    line: `Share of active clients fell from ${fromP}% to ${toP}%`,
    pctWow: Math.max(1, pctWow),
    compareLabel: c,
    subNote: declineSubNoteFor("active_share"),
  };
}

type LargestKind = "pp" | "pct_pp" | "pct";

const LARGEST_METRICS: { name: string; kind: LargestKind }[] = [
  { name: "VpT (all traders)", kind: "pp" },
  { name: "VpT (new traders)", kind: "pp" },
  { name: "Volume", kind: "pct" },
  { name: "Registrations", kind: "pct" },
  { name: "Number of traders", kind: "pct" },
  { name: "Activation", kind: "pct_pp" },
  { name: "Share of active clients", kind: "pp" },
];

const LARGEST_DELTA_SUB_NOTES = [
  "Single KPI with the strongest absolute swing vs the prior period.",
  "Highlighted where the benchmark moved most vs the prior window.",
  "The metric that deviated furthest from the prior window.",
  "Largest absolute gap among all tracked performance indicators.",
] as const;

function largestDeltaSubNote(): string {
  return LARGEST_DELTA_SUB_NOTES[randInt(0, LARGEST_DELTA_SUB_NOTES.length - 1)]!;
}

const COMMISSION_SUB_NOTES_WEEK = [
  "Net partner payouts after reversals for the last full calendar week.",
  "Accrued and settled; change vs the prior full week.",
  "Closed-period total before pending adjustments roll in.",
] as const;

const COMMISSION_SUB_NOTES_MONTH = [
  "Net partner payouts after reversals for the last full calendar month.",
  "Accrued and settled; change vs the prior full month.",
  "Closed-period total before pending adjustments roll in.",
] as const;

function commissionSubNote(period: ReportPeriod): string {
  const pool = period === "month" ? COMMISSION_SUB_NOTES_MONTH : COMMISSION_SUB_NOTES_WEEK;
  return pool[randInt(0, pool.length - 1)]!;
}

type LargestDeltaWithCap = PerformanceMetrics["largestDelta"] & { cap: number };

function buildLargestDelta(period: ReportPeriod, c: "WoW" | "MoM"): LargestDeltaWithCap {
  const m = period === "month" ? 1.2 : 1;
  const m2 = LARGEST_METRICS[randInt(0, LARGEST_METRICS.length - 1)]!;
  const positive = Math.random() > 0.35;
  const subNote = largestDeltaSubNote();

  if (m2.kind === "pp") {
    const v = randInt(Math.round(4 * m), Math.round(14 * m));
    return {
      metricName: m2.name,
      badgeText: positive ? `+${v} p.p. ${c}` : `−${v} p.p. ${c}`,
      badgePositive: positive,
      subNote,
      cap: v,
    };
  }

  if (m2.kind === "pct") {
    const v = randInt(Math.round(5 * m), Math.round(18 * m));
    return {
      metricName: m2.name,
      badgeText: positive ? `+${v}% ${c}` : `−${v}% ${c}`,
      badgePositive: positive,
      subNote,
      cap: v,
    };
  }

  const v = randInt(Math.round(4 * m), Math.round(12 * m));
  if (positive) {
    if (Math.random() < 0.5) {
      const pp2 = randInt(2, Math.round(6 * m));
      return {
        metricName: m2.name,
        badgeText: `+${pp2} p.p. ${c}`,
        badgePositive: true,
        subNote,
        cap: pp2,
      };
    }
    return {
      metricName: m2.name,
      badgeText: `+${v}% ${c}`,
      badgePositive: true,
      subNote,
      cap: v,
    };
  }
  return {
    metricName: m2.name,
    badgeText: `−${v}% ${c}`,
    badgePositive: false,
    subNote,
    cap: v,
  };
}

export function generateRandomMetrics(period: ReportPeriod = "week"): PerformanceMetrics {
  const c = cmpLabel(period);
  const maxMag = Math.max(2, Math.round(9 * (period === "month" ? 1.3 : 1)));
  const mag = randInt(2, maxMag);
  const pctWow = Math.random() < 0.5 ? mag : -mag;
  const { cap: largestCap, ...largestDelta } = buildLargestDelta(period, c);
  const cap = Math.max(largestCap, 1);
  return {
    growth: buildGrowthBlock(period, c, cap),
    decline: buildDeclineBlock(period, c, cap),
    largestDelta,
    commission: {
      amount: period === "month" ? randInt(45000, 140000) : randInt(28000, 78000),
      pctWow,
      compareLabel: c,
      subNote: commissionSubNote(period),
    },
  };
}

export function formatCommissionPctForCard(pctWow: number, compareLabel: "WoW" | "MoM"): string {
  const abs = Math.abs(pctWow);
  const core = pctWow > 0 ? `+${abs}%` : pctWow < 0 ? `−${abs}%` : "0%";
  return `${core} ${compareLabel}`;
}

export function formatUsd(n: number): string {
  return n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
}

/** Strip trailing WoW/MoM from demo badges for compact table cells. */
function tableBadgeStripCompare(s: string): string {
  return s.replace(/\s+(WoW|MoM)$/, "").trim();
}

/** Cell copy for partner list table (week snapshot): metric name + badge only. */
export function getUserTableCells(m: PerformanceMetrics) {
  return {
    growthTitle: m.growth.metricShortLabel,
    growthBadge: tableBadgeStripCompare(m.growth.badgeUp),
    declineTitle: declineMetricShortLabel(m.decline.kind),
    declineBadge: `−${m.decline.pctWow}%`,
    commissionTitle: formatUsd(m.commission.amount),
    commissionBadge:
      m.commission.pctWow > 0
        ? `+${m.commission.pctWow}%`
        : m.commission.pctWow < 0
          ? `−${Math.abs(m.commission.pctWow)}%`
          : "0%",
    commissionUp: m.commission.pctWow >= 0,
    largestTitle: m.largestDelta.metricName,
    largestBadge: tableBadgeStripCompare(m.largestDelta.badgeText),
    largestUp: m.largestDelta.badgePositive,
  };
}

export function commissionCardTitle(period: ReportPeriod): string {
  return period === "month"
    ? "Total Commission Paid (Last Full Month)"
    : "Total Commission Paid (Last Full Week)";
}

function startOfMondayWeek(ref: Date): Date {
  const d = new Date(ref);
  d.setHours(0, 0, 0, 0);
  const diffFromMonday = (d.getDay() + 6) % 7;
  d.setDate(d.getDate() - diffFromMonday);
  return d;
}

const RANGE_DATE_FMT: Intl.DateTimeFormatOptions = {
  month: "short",
  day: "numeric",
  year: "numeric",
};

function formatEnRange(start: Date, end: Date): string {
  const a = start.toLocaleDateString("en-US", RANGE_DATE_FMT);
  const b = end.toLocaleDateString("en-US", RANGE_DATE_FMT);
  return `${a} – ${b}`;
}

/** CRM partner profile URL; change the path or query to match your CRM routing. */
export function getPartnerCrmDetailUrl(partnerName: string): string {
  return `/crm/partners/detail?name=${encodeURIComponent(partnerName)}`;
}

/** Last full calendar week (Mon–Sun) or last full calendar month, relative to today. */
export function formatReportPeriodRange(period: ReportPeriod, ref: Date = new Date()): string {
  if (period === "month") {
    const end = new Date(ref.getFullYear(), ref.getMonth(), 0);
    const start = new Date(end.getFullYear(), end.getMonth(), 1);
    return formatEnRange(start, end);
  }
  const mondayThisWeek = startOfMondayWeek(ref);
  const mondayLast = new Date(mondayThisWeek);
  mondayLast.setDate(mondayThisWeek.getDate() - 7);
  const sundayLast = new Date(mondayLast);
  sundayLast.setDate(mondayLast.getDate() + 6);
  return formatEnRange(mondayLast, sundayLast);
}
