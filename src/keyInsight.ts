/**
 * "Key Insight" narrative derived from Performance Report metric cards (demo copy).
 */

import type { PerformanceMetrics, ReportPeriod } from "./performanceMetrics";

export type InsightSeg = { text: string; bold?: boolean };

function stableHash(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = (h * 31 + s.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

function stableInt(seed: number, min: number, max: number): number {
  let x = seed;
  x = (x * 1103515245 + 12345) >>> 0;
  return min + (x % (max - min + 1));
}

function parseConversionToPct(mainLine: string): number | null {
  const m = mainLine.match(/→\s*(\d+)%/);
  return m ? parseInt(m[1]!, 10) : null;
}

function parseVpTTo(line: string): number | null {
  const m = line.match(/to\s+([\d.]+)\s*$/);
  return m ? parseFloat(m[1]!) : null;
}

function parseVolumeToM(line: string): number | null {
  const m = line.match(/to\s*\$([\d.]+)M/i);
  return m ? parseFloat(m[1]!) : null;
}

/** Parses "from 48% to 39%" or "71% → 64%" in decline copy. */
function parseFromToPercent(line: string): { from: number; to: number } | null {
  const m1 = line.match(/from\s+(\d+)%\s+to\s+(\d+)%/i);
  if (m1) return { from: parseInt(m1[1]!, 10), to: parseInt(m1[2]!, 10) };
  const m2 = line.match(/(\d+)%\s*→\s*(\d+)%/);
  if (m2) return { from: parseInt(m2[1]!, 10), to: parseInt(m2[2]!, 10) };
  return null;
}

function cohortAnchorLabel(growth: PerformanceMetrics["growth"]): string {
  const s = growth.metricShortLabel.toLowerCase();
  if (s.includes("registration")) return "New deposits";
  if (s.includes("1st trade")) return "Post-deposit first-trade conversion";
  if (s.includes("conversion")) return "Activation funnel conversion";
  if (s.includes("vpt")) return "VpT among onboarded traders";
  if (s.includes("volume")) return "Gross trading volume";
  if (s.includes("trader")) return "Active trader base";
  if (s.includes("start trading")) return "Post-deposit activation";
  if (s.includes("active")) return "Client activity mix";
  return "Peer acquisition throughput";
}

function positiveMetricLabel(growth: PerformanceMetrics["growth"]): string {
  const s = growth.metricShortLabel.toLowerCase();
  if (s.includes("1st trade")) return "Start-trading conversion";
  if (s.includes("conversion")) return "Activation";
  if (s.includes("registration")) return "Activation";
  if (s.includes("start trading")) return "Start-trading conversion";
  if (s.includes("trader")) return "Trader count momentum";
  if (s.includes("vpt")) return "Core VpT";
  if (s.includes("volume")) return "Ticket depth";
  return "Upstream funnel quality";
}

function retentionMetricLabel(
  decline: PerformanceMetrics["decline"],
  largest: PerformanceMetrics["largestDelta"],
): string {
  if (decline.kind === "volume") {
    return largest.metricName.toLowerCase().includes("volume")
      ? largest.metricName
      : "Volume run-rate";
  }
  if (decline.kind === "registrations") return "registration throughput";
  if (decline.kind === "traders") return "active trader count trend";
  if (decline.kind === "conversion") return "Conversion (Reg → Act)";
  if (decline.kind === "start_trading") return "Conversion (Act → 1st Trade)";
  if (decline.kind === "active_share") return "active client mix";
  const ln = largest.metricName.toLowerCase();
  if (ln.includes("vpt")) return largest.metricName;
  if (decline.kind === "vpt_old" || decline.kind === "vpt_new") {
    return decline.kind === "vpt_old" ? "VpT (retained traders)" : "VpT (new traders)";
  }
  return largest.metricName;
}

function introParagraph1(m: PerformanceMetrics): InsightSeg[] {
  const { decline } = m;
  if (decline.kind === "vpt_old" || decline.kind === "vpt_new") {
    return [
      { text: "The current performance is " },
      { text: "limited not by client inflow", bold: true },
      { text: ", but by " },
      { text: "insufficient trading depth after activation", bold: true },
      { text: "." },
    ];
  }
  if (decline.kind === "volume") {
    return [
      { text: "The current performance is " },
      { text: "not capped by top-of-funnel reach", bold: true },
      { text: ", but by " },
      { text: "softer realized volume and position depth after funding", bold: true },
      { text: "." },
    ];
  }
  if (decline.kind === "registrations" || decline.kind === "traders") {
    return [
      { text: "The current performance is " },
      { text: "weighed down less by pricing alone", bold: true },
      { text: ", and more by " },
      { text: "softer top-of-funnel throughput into funded accounts", bold: true },
      { text: "." },
    ];
  }
  if (decline.kind === "conversion") {
    return [
      { text: "The current performance is " },
      { text: "held back by mid-funnel friction", bold: true },
      { text: ", where " },
      { text: "users stall between activation and first deposit", bold: true },
      { text: "." },
    ];
  }
  if (decline.kind === "start_trading") {
    return [
      { text: "The current performance is " },
      { text: "constrained after funding", bold: true },
      { text: ", with " },
      { text: "a longer path from deposit to first trade", bold: true },
      { text: "." },
    ];
  }
  if (decline.kind === "active_share") {
    return [
      { text: "The current performance is " },
      { text: "pulled down by engagement mix", bold: true },
      { text: ", as " },
      { text: "a larger funded cohort sits dormant between sessions", bold: true },
      { text: "." },
    ];
  }
  return [
    { text: "The current performance is " },
    { text: "driven less by acquisition volume alone", bold: true },
    { text: ", and more by " },
    { text: "how consistently clients convert volume after they start", bold: true },
    { text: "." },
  ];
}

function formatPct(n: number): string {
  return `${Math.round(n)}%`;
}

function formatVpT(n: number): string {
  return n.toFixed(2);
}

function formatVolM(n: number): string {
  return `$${n.toFixed(1)}M`;
}

export function buildKeyInsightFromMetrics(
  m: PerformanceMetrics,
  partnerName: string,
  _period: ReportPeriod,
): {
  paragraph1: InsightSeg[];
  paragraph2: InsightSeg[];
  primaryConstraint: InsightSeg[];
  recommendedFocus: InsightSeg[];
} {
  const seed = stableHash(
    `${m.growth.mainLine}|${m.decline.line}|${m.largestDelta.badgeText}|${partnerName}`,
  );
  const name = partnerName.trim() || "This partner";
  const anchor = cohortAnchorLabel(m.growth);
  const posLabel = positiveMetricLabel(m.growth);
  const retLabel = retentionMetricLabel(m.decline, m.largestDelta);

  const convTo = parseConversionToPct(m.growth.mainLine);
  let actPartner = convTo ?? stableInt(seed, 52, 62);
  let actMed = actPartner - stableInt(seed + 1, 4, 9);
  if (actMed >= actPartner) actMed = actPartner - 3;
  if (actMed < 38) actMed = 38;

  const volEnd = parseVolumeToM(m.decline.line);
  const vptEnd = parseVpTTo(m.decline.line);
  const funnelPct = parseFromToPercent(m.decline.line);
  let negPartnerStr: string;
  let negMedStr: string;
  if (m.decline.kind === "volume") {
    let vPartner = volEnd ?? stableInt(seed + 2, 52, 118) / 10;
    let vMed = vPartner + stableInt(seed + 3, 6, 24) / 10;
    if (vMed <= vPartner) vMed = vPartner + 1.2;
    negPartnerStr = formatVolM(vPartner);
    negMedStr = formatVolM(vMed);
  } else if (
    m.decline.kind === "conversion" ||
    m.decline.kind === "start_trading" ||
    m.decline.kind === "active_share"
  ) {
    const to = funnelPct?.to ?? stableInt(seed + 2, 35, 58);
    let med = to + stableInt(seed + 3, 5, 14);
    if (med > 94) med = 94;
    if (med <= to) med = to + 4;
    negPartnerStr = formatPct(to);
    negMedStr = formatPct(med);
  } else if (m.decline.kind === "registrations" || m.decline.kind === "traders") {
    const low = stableInt(seed + 2, 22, 40);
    let high = low + stableInt(seed + 3, 6, 16);
    if (high <= low) high = low + 5;
    negPartnerStr = formatPct(low);
    negMedStr = formatPct(high);
  } else {
    let vptPartner = vptEnd ?? stableInt(seed + 2, 110, 132) / 100;
    let vptMed = vptPartner + stableInt(seed + 3, 8, 18) / 100;
    if (vptMed <= vptPartner) vptMed = vptPartner + 0.09;
    negPartnerStr = formatVpT(vptPartner);
    negMedStr = formatVpT(vptMed);
  }

  const commissionAbs = Math.abs(m.commission.pctWow);
  const capLo = Math.max(4, commissionAbs + stableInt(seed + 4, 2, 5));
  const capHi = capLo + stableInt(seed + 5, 3, 6);

  const k = m.decline.kind;
  let primaryClause: string;
  let recommend: string;
  if (k === "volume") {
    primaryClause =
      "Softer ticket size and turnover among funded accounts after the first week.";
    recommend =
      "Prioritize session prompts and volatility-window campaigns to rebuild depth without over-discounting.";
  } else if (k === "vpt_new") {
    primaryClause = "Shorter post–first-trade engagement among newer traders.";
    recommend =
      "Increase post–first trade trading scenarios through mass educational and community content.";
  } else if (k === "vpt_old") {
    primaryClause = "Reduced trading intensity of retained traders after the first trade.";
    recommend =
      "Increase post–first trade trading scenarios through mass educational and community content.";
  } else if (k === "registrations") {
    primaryClause = "Slower net new client intake versus comparable partners.";
    recommend =
      "Refresh acquisition creatives, partner landings, and CPL guardrails in weaker geos.";
  } else if (k === "traders") {
    primaryClause = "Contracting active trader base versus the prior period benchmark.";
    recommend =
      "Layer win-back and reactivation plays on the funded-but-quiet cohort.";
  } else if (k === "conversion") {
    primaryClause = "More users stalling between activation and first deposit.";
    recommend =
      "Tighten KYC messaging, payout trust cues, and timed nudges through the deposit step.";
  } else if (k === "start_trading") {
    primaryClause = "Longer gap from deposit to first trade for a growing share of users.";
    recommend =
      "Ship guided first-trade flows, low-risk instrument prompts, and tutorial-led pushes.";
  } else {
    primaryClause = "A larger funded cohort sitting dormant between trading sessions.";
    recommend =
      "Test volatility-window alerts, watchlist nudges, and segmented re-engagement journeys.";
  }

  return {
    paragraph1: introParagraph1(m),
    paragraph2: [
      { text: "Among partners with comparable " },
      { text: anchor, bold: true },
      { text: ", " },
      { text: name, bold: true },
      { text: " shows " },
      { text: `above-median ${posLabel}`, bold: true },
      { text: ` (${formatPct(actPartner)} vs ${formatPct(actMed)}), but ` },
      { text: `below-median ${retLabel}`, bold: true },
      { text: ` (${negPartnerStr} vs ${negMedStr}).` },
    ],
    primaryConstraint: [
      { text: primaryClause + " This results in slower progress on " },
      { text: m.largestDelta.metricName, bold: true },
      { text: " and caps commission upside by an estimated " },
      { text: `${capLo}–${capHi}%`, bold: true },
      { text: " over the next 2–3 weeks." },
    ],
    recommendedFocus: [{ text: recommend }],
  };
}
