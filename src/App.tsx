import { useMemo, useState } from "react";
import {
  Avatar,
  Badge,
  Button,
  Card,
  Input,
  Layout,
  Menu,
  Segmented,
  Space,
  Tooltip,
  Typography,
} from "antd";
import type { MenuProps } from "antd";
import {
  type PerformanceMetrics,
  type ReportPeriod,
  type DeclineBlock,
  commissionCardTitle,
  formatCommissionPctForCard,
  formatReportPeriodRange,
  formatUsd,
  generateRandomMetrics,
  getPartnerCrmDetailUrl,
  getUserTableCells,
} from "./performanceMetrics";
import { buildKeyInsightFromMetrics, type InsightSeg } from "./keyInsight";
import { getRandomPartnerNames } from "./partnerNames";
import {
  ArrowLeftOutlined,
  BarChartOutlined,
  BellOutlined,
  CheckOutlined,
  CarryOutFilled,
  CrownOutlined,
  ExportOutlined,
  FileTextOutlined,
  GiftOutlined,
  GlobalOutlined,
  IdcardOutlined,
  MenuOutlined,
  PhoneOutlined,
  SearchOutlined,
  TableOutlined,
  TeamOutlined,
  UnlockOutlined,
  UserOutlined,
  WalletOutlined,
  WarningOutlined,
} from "@ant-design/icons";

const { Header, Sider, Content } = Layout;
const { Text } = Typography;

const DEMO_USERS = getRandomPartnerNames(22).map((name, i) => ({
  id: String(i + 1),
  name,
  metricsWeek: generateRandomMetrics("week"),
  metricsMonth: generateRandomMetrics("month"),
}));

const narrowItems: MenuProps["items"] = [
  { key: "users", icon: <TeamOutlined />, title: "Users" },
  { key: "home", icon: <CarryOutFilled />, title: "Home" },
  { key: "tables", icon: <TableOutlined />, title: "Tables" },
  { key: "charts", icon: <BarChartOutlined />, title: "Charts" },
];

function InsightRuns({ segments }: { segments: InsightSeg[] }) {
  return (
    <>
      {segments.map((s, i) =>
        s.bold ? (
          <strong key={i}>{s.text}</strong>
        ) : (
          <span key={i}>{s.text}</span>
        ),
      )}
    </>
  );
}

type TrendRow = { label: string; badge: string };

type InternalTrendsData = {
  summary: string;
  regional: TrendRow[];
  global: TrendRow[];
};

type DriverRow = { label: string; badge: string; up: boolean };

type DriverExtendedData = {
  growthRows: DriverRow[];
  declineRows: DriverRow[];
  growthAi: string;
  declineAi: string;
};

function normalizePositiveBadge(text: string): string {
  const trimmed = text.trim();
  const m = trimmed.match(/^([+\-−])\s*(.+)$/);
  if (m) {
    return `+${m[2]}`;
  }
  if (/^\d/.test(trimmed)) {
    return `+${trimmed}`;
  }
  return trimmed;
}

function declineKindShortLabel(kind: DeclineBlock["kind"]): string {
  switch (kind) {
    case "vpt_old":
      return "VpT (retained traders)";
    case "vpt_new":
      return "VpT (new traders)";
    case "volume":
      return "Volume";
    case "registrations":
      return "Registrations";
    case "traders":
      return "Retained traders";
    case "conversion":
      return "Conversion (Reg → Act)";
    case "start_trading":
      return "Conversion (Act → 1st Trade)";
    case "active_share":
      return "Share of active clients";
    default:
      return "Core metric";
  }
}

function topBucketFromPct(pct: number): string {
  const abs = Math.abs(pct);
  if (abs >= 14) return "TOP-3%";
  if (abs >= 10) return "TOP-5%";
  if (abs >= 6) return "TOP-10%";
  if (abs >= 3) return "TOP-25%";
  return "TOP-40%";
}

function buildInternalTrendsFromMetrics(metrics: PerformanceMetrics): InternalTrendsData {
  const { growth, decline, commission } = metrics;

  let summary: string;
  if (decline.kind === "volume") {
    summary =
      "Strong activation performance with shallower ticket size and turnover after funding versus internal peers.";
  } else if (decline.kind === "conversion" || decline.kind === "start_trading") {
    summary =
      "Activation looks solid, but a weaker hand‑off from verification to first trade drags short‑term value.";
  } else if (decline.kind === "active_share") {
    summary =
      "Onboarding is efficient, yet a larger dormant funded cohort keeps overall trading depth below top decile.";
  } else {
    summary =
      "Healthy top‑of‑funnel, with more of the drop‑off coming from post‑activation trading intensity than from acquisition volume.";
  }

  const baseBucket = topBucketFromPct(commission.pctWow);
  const activationLabel =
    growth.metricShortLabel.toLowerCase().includes("conversion") ||
    growth.metricShortLabel.toLowerCase().includes("activation")
      ? "Activation"
      : "Activation funnel";

  const regional: TrendRow[] = [
    { label: activationLabel, badge: baseBucket },
    {
      label: "First trade (≤48h)",
      badge: commission.pctWow >= 0 ? "TOP-10%" : "TOP-25%",
    },
  ];

  const global: TrendRow[] = [
    {
      label: activationLabel,
      badge: commission.pctWow >= 8 ? "TOP-10%" : "TOP-25%",
    },
  ];

  return { summary, regional, global };
}

function buildDriverExtendedFromMetrics(metrics: PerformanceMetrics): DriverExtendedData {
  const { growth, decline, largestDelta, commission } = metrics;

  const growthRows: DriverRow[] = [
    {
      label: growth.metricShortLabel,
      badge: normalizePositiveBadge(growth.badgeUp),
      up: true,
    },
    {
      label: largestDelta.metricName,
      badge: normalizePositiveBadge(largestDelta.badgeText),
      up: true,
    },
    {
      label: "Net commission trend",
      badge:
        commission.pctWow === 0
          ? `0% ${commission.compareLabel}`
          : `+${Math.abs(commission.pctWow)}% ${commission.compareLabel}`,
      up: true,
    },
  ];

  const declineLabel = declineKindShortLabel(decline.kind);
  const declineRows: DriverRow[] = [
    {
      label: declineLabel,
      badge: `−${Math.abs(decline.pctWow)}% ${decline.compareLabel}`,
      up: false,
    },
    {
      label: "Share of active clients",
      badge:
        decline.kind === "active_share"
          ? `−${Math.abs(decline.pctWow)}% ${decline.compareLabel}`
          : "−6% WoW",
      up: false,
    },
    {
      label: "Ticket depth vs peers",
      badge:
        decline.kind === "volume"
          ? `−${Math.abs(decline.pctWow)}% ${decline.compareLabel}`
          : "−9% WoW",
      up: false,
    },
  ];

  let growthAi: string;
  if (growth.metricShortLabel.toLowerCase().includes("conversion")) {
    growthAi =
      "Improved mid‑funnel conversion lifted more users from registration to first deposit and trade.";
  } else if (growth.metricShortLabel.toLowerCase().includes("volume")) {
    growthAi =
      "Higher average ticket and more frequent sessions expanded short‑term trading volumes.";
  } else {
    growthAi =
      "Partner campaigns are attracting a healthier mix of clients, supporting stronger early‑life value.";
  }

  let declineAi: string;
  if (decline.kind === "vpt_old" || decline.kind === "vpt_new") {
    declineAi =
      "Lower trading intensity after the first week among key cohorts is capping value per active trader.";
  } else if (decline.kind === "conversion" || decline.kind === "start_trading") {
    declineAi =
      "Friction between verification, first deposit, and first trade is slowing the ramp‑up for new users.";
  } else if (decline.kind === "active_share") {
    declineAi =
      "A growing slice of funded accounts sits inactive, diluting overall engagement metrics.";
  } else {
    declineAi =
      "Week‑to‑week volatility in activity and ticket size keeps overall value below the internal benchmark.";
  }

  return { growthRows, declineRows, growthAi, declineAi };
}

const orangeMenuItems: MenuProps["items"] = [
  {
    key: "cheater",
    icon: <WarningOutlined />,
    label: "Cheater",
    danger: true,
  },
  { key: "comoros", icon: <GlobalOutlined />, label: "Comoros" },
  {
    key: "bronze",
    icon: <CrownOutlined />,
    label: "Status Program Bronze",
  },
  { key: "verified", icon: <IdcardOutlined />, label: "Verified (ID)" },
  { key: "unlocked", icon: <UnlockOutlined />, label: "Cabinet Unlocked" },
];

function PartnerPerformanceCard({
  selectedPartnerName,
  initialMetricsByPeriod,
  initialPeriod = "week",
  onBack,
}: {
  selectedPartnerName: string | null;
  /** Same week/month snapshots as the partner row in the list. */
  initialMetricsByPeriod: { week: PerformanceMetrics; month: PerformanceMetrics };
  initialPeriod?: ReportPeriod;
  onBack: () => void;
}) {
  const [period, setPeriod] = useState<ReportPeriod>(initialPeriod);
  const [metricsByPeriod] = useState(() => ({ ...initialMetricsByPeriod }));
  const metrics = metricsByPeriod[period];
  const partnerTitle =
    selectedPartnerName != null
      ? `Performance Report — ${selectedPartnerName}`
      : "Performance Report";

  const { growth, decline, largestDelta, commission } = metrics;

  const keyInsight = useMemo(
    () =>
      buildKeyInsightFromMetrics(metrics, selectedPartnerName ?? "", period),
    [metrics, selectedPartnerName, period],
  );

  const internalTrends = useMemo(() => buildInternalTrendsFromMetrics(metrics), [metrics]);
  const driverExt = useMemo(() => buildDriverExtendedFromMetrics(metrics), [metrics]);

  const keyInsightTitle =
    period === "week" ? "Key Insight of the Week" : "Key Insight of the Month";

  return (
    <Card className="crm-content-card crm-partner-card">
      <div className="crm-partner-card-inner">
        <div className="crm-partner-card-head">
          <Button type="link" icon={<ArrowLeftOutlined />} onClick={onBack}>
            Back to list
          </Button>
            <div className="crm-partner-title-row">
              <div className="crm-partner-title-heading">
                <Text strong className="crm-partner-card-title">
                  {partnerTitle}
                </Text>
                {selectedPartnerName != null && (
                  <Tooltip title="Open full partner profile in CRM">
                    <a
                      className="crm-partner-detail-link"
                      href={getPartnerCrmDetailUrl(selectedPartnerName)}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Open full partner profile in CRM"
                    >
                      <ExportOutlined />
                    </a>
                  </Tooltip>
                )}
              </div>
              <Text type="secondary" className="crm-period-range">
                {formatReportPeriodRange(period)}
              </Text>
              <Segmented<ReportPeriod>
                className="crm-period-chips"
                size="small"
                value={period}
                onChange={setPeriod}
                options={[
                  { label: "Week", value: "week" },
                  { label: "Month", value: "month" },
                ]}
              />
            </div>
        </div>
        <div className="crm-partner-body">
          <div className="crm-performance-grid">
            <div className="crm-metric-card">
              <div className="crm-metric-card__label">Top Growth Driver</div>
              <div className="crm-metric-card__main">
                <span>{growth.mainLine}</span>
                <span className="crm-metric-badge crm-metric-badge--up">{growth.badgeUp}</span>
              </div>
              <div className="crm-metric-card__sub">{growth.subNote}</div>
            </div>
            <div className="crm-metric-card">
              <div className="crm-metric-card__label">Top Decline Driver</div>
              <div className="crm-metric-card__main">
                <span>{decline.line}</span>
                <span className="crm-metric-badge crm-metric-badge--down">
                  −{decline.pctWow}% {decline.compareLabel}
                </span>
              </div>
              <div className="crm-metric-card__sub">{decline.subNote}</div>
            </div>
            <div className="crm-metric-card">
              <div className="crm-metric-card__label">{commissionCardTitle(period)}</div>
              <div className="crm-metric-card__main">
                <span>{formatUsd(commission.amount)}</span>
                <span
                  className={
                    commission.pctWow >= 0
                      ? "crm-metric-badge crm-metric-badge--up"
                      : "crm-metric-badge crm-metric-badge--down"
                  }
                >
                  {formatCommissionPctForCard(commission.pctWow, commission.compareLabel)}
                </span>
              </div>
              <div className="crm-metric-card__sub">{commission.subNote}</div>
            </div>
            <div className="crm-metric-card">
              <div className="crm-metric-card__label">Metric with the Largest Delta</div>
              <div className="crm-metric-card__main">
                <span>{largestDelta.metricName}</span>
                <span
                  className={
                    largestDelta.badgePositive
                      ? "crm-metric-badge crm-metric-badge--up"
                      : "crm-metric-badge crm-metric-badge--down"
                  }
                >
                  {largestDelta.badgeText}
                </span>
              </div>
              <div className="crm-metric-card__sub">{largestDelta.subNote}</div>
            </div>
          </div>

          <section
            className="crm-internal-trends"
            aria-labelledby="crm-internal-trends-heading"
          >
            <div className="crm-internal-trends__summary">
              <h2 id="crm-internal-trends-heading" className="crm-key-insight__heading">
                Comparison with Internal Trends (TOP-10%)
              </h2>
              <div className="crm-internal-trends__lede">
                <p>
                  {internalTrends.summary}
                </p>
                <div className="crm-internal-trends__split">
                  <div className="crm-internal-trends__card">
                    <div className="crm-internal-trends__card-title">Regional Comparison</div>
                    {internalTrends.regional.map((row, idx) => (
                      <div key={idx} className="crm-internal-trends__compare-row">
                        <span className="crm-internal-trends__compare-label">{row.label}</span>
                        <span className="crm-internal-trends__top-badge">{row.badge}</span>
                      </div>
                    ))}
                  </div>
                  <div className="crm-internal-trends__card">
                    <div className="crm-internal-trends__card-title">Global Comparison</div>
                    {internalTrends.global.map((row, idx) => (
                      <div key={idx} className="crm-internal-trends__compare-row">
                        <span className="crm-internal-trends__compare-label">{row.label}</span>
                        <span className="crm-internal-trends__top-badge">{row.badge}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="crm-key-insight" aria-labelledby="crm-key-insight-heading">
            <div className="crm-key-insight__shell">
              <div className="crm-key-insight__body">
                <div className="crm-key-insight__narrative">
                  <h3 id="crm-key-insight-heading" className="crm-key-insight__heading">
                    {keyInsightTitle}
                  </h3>
                  <p className="crm-key-insight__text">
                    <InsightRuns segments={keyInsight.paragraph1} />
                  </p>
                  <p className="crm-key-insight__text">
                    <InsightRuns segments={keyInsight.paragraph2} />
                  </p>
                </div>
                <div className="crm-key-insight__nested">
                  <div
                    className="crm-key-insight__nested-block crm-key-insight__nested-block--constraint"
                    role="group"
                    aria-label="Primary constraint"
                  >
                    <span className="crm-key-insight__label">Primary constraint</span>
                    <p className="crm-key-insight__nested-body">
                      <InsightRuns segments={keyInsight.primaryConstraint} />
                    </p>
                  </div>
                  <div
                    className="crm-key-insight__nested-block crm-key-insight__nested-block--focus"
                    role="group"
                    aria-label="Recommended focus"
                  >
                    <span className="crm-key-insight__label">Recommended focus</span>
                    <p className="crm-key-insight__nested-body">
                      <InsightRuns segments={keyInsight.recommendedFocus} />
                    </p>
                  </div>
                </div>
              </div>
            </div>
            <div className="crm-driver-ext" role="region" aria-label="Extended driver context">
              <div className="crm-driver-ext__block">
                <div className="crm-driver-ext__panel crm-driver-ext__panel--growth">
                  <h3 className="crm-key-insight__heading">Growth-driving Metrics</h3>
                  <ul className="crm-driver-ext__metrics" role="list">
                    {driverExt.growthRows.map((row, idx) => (
                      <li key={idx} className="crm-driver-ext__metric-row">
                        <span className="crm-driver-ext__metric-name">{row.label}</span>
                        <span
                          className={
                            row.up
                              ? "crm-metric-badge crm-metric-badge--up"
                              : "crm-metric-badge crm-metric-badge--down"
                          }
                        >
                          {row.badge}
                        </span>
                      </li>
                    ))}
                  </ul>
                  <div className="crm-driver-ext__ai crm-driver-ext__ai--growth">
                    <span className="crm-driver-ext__ai-label">AI Interpretation</span>
                    <p className="crm-driver-ext__ai-text">{driverExt.growthAi}</p>
                  </div>
                </div>
              </div>
              <div className="crm-driver-ext__block">
                <div className="crm-driver-ext__panel crm-driver-ext__panel--decline">
                  <h3 className="crm-key-insight__heading">Decline-driving Metrics</h3>
                  <ul className="crm-driver-ext__metrics" role="list">
                    {driverExt.declineRows.map((row, idx) => (
                      <li key={idx} className="crm-driver-ext__metric-row">
                        <span className="crm-driver-ext__metric-name">{row.label}</span>
                        <span
                          className={
                            row.up
                              ? "crm-metric-badge crm-metric-badge--up"
                              : "crm-metric-badge crm-metric-badge--down"
                          }
                        >
                          {row.badge}
                        </span>
                      </li>
                    ))}
                  </ul>
                  <div className="crm-driver-ext__ai crm-driver-ext__ai--decline">
                    <span className="crm-driver-ext__ai-label">AI Interpretation</span>
                    <p className="crm-driver-ext__ai-text">{driverExt.declineAi}</p>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </Card>
  );
}

export default function App() {
  const [menuSelected, setMenuSelected] = useState<string[]>(["users"]);
  const [usersPage, setUsersPage] = useState<"list" | "partner">("list");
  const [selectedPartnerName, setSelectedPartnerName] = useState<string | null>(null);
  const [selectedPartnerMetricsByPeriod, setSelectedPartnerMetricsByPeriod] = useState<{
    week: PerformanceMetrics;
    month: PerformanceMetrics;
  } | null>(null);
  const [listReportPeriod, setListReportPeriod] = useState<ReportPeriod>("week");
  const [partnerViewKey, setPartnerViewKey] = useState(0);

  const onNarrowMenuClick: MenuProps["onClick"] = ({ key }) => {
    setMenuSelected([key]);
    if (key === "users") {
      setUsersPage("list");
      setSelectedPartnerName(null);
      setSelectedPartnerMetricsByPeriod(null);
    }
  };

  const renderContent = () => {
    if (menuSelected[0] !== "users") {
      return <Card className="crm-content-card" />;
    }

    if (usersPage === "partner") {
      if (selectedPartnerMetricsByPeriod == null) {
        return <Card className="crm-content-card" />;
      }
      return (
        <PartnerPerformanceCard
          key={partnerViewKey}
          selectedPartnerName={selectedPartnerName}
          initialMetricsByPeriod={selectedPartnerMetricsByPeriod}
          initialPeriod={listReportPeriod}
          onBack={() => {
            setUsersPage("list");
            setSelectedPartnerName(null);
            setSelectedPartnerMetricsByPeriod(null);
          }}
        />
      );
    }

    return (
      <Card
        className="crm-content-card crm-user-list-card"
        title={
          <div className="crm-user-list-toolbar">
            <Text strong className="crm-partner-card-title" style={{ margin: 0 }}>
              Partner list for monitoring
            </Text>
            <Text type="secondary" className="partner-period-range">
              {formatReportPeriodRange(listReportPeriod)}
            </Text>
            <Segmented<ReportPeriod>
              className="crm-period-chips partner-period-chips"
              size="small"
              value={listReportPeriod}
              onChange={setListReportPeriod}
              options={[
                { label: "Week", value: "week" },
                { label: "Month", value: "month" },
              ]}
            />
          </div>
        }
      >
        <div className="crm-user-table-wrap">
          <table className="crm-user-table">
            <thead>
              <tr>
                <th scope="col">Partner</th>
                <th scope="col">Top Growth Driver</th>
                <th scope="col">Top Decline Driver</th>
                <th scope="col">Commission Paid</th>
                <th scope="col">Largest Delta</th>
              </tr>
            </thead>
            <tbody>
              {DEMO_USERS.map((u) => {
                const rowMetrics = listReportPeriod === "month" ? u.metricsMonth : u.metricsWeek;
                const c = getUserTableCells(rowMetrics);
                return (
                  <tr
                    key={u.id}
                    role="button"
                    tabIndex={0}
                    className="crm-user-table__row"
                    onClick={() => {
                      setSelectedPartnerName(u.name);
                      setSelectedPartnerMetricsByPeriod({
                        week: u.metricsWeek,
                        month: u.metricsMonth,
                      });
                      setPartnerViewKey((k) => k + 1);
                      setUsersPage("partner");
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setSelectedPartnerName(u.name);
                        setSelectedPartnerMetricsByPeriod({
                          week: u.metricsWeek,
                          month: u.metricsMonth,
                        });
                        setPartnerViewKey((k) => k + 1);
                        setUsersPage("partner");
                      }
                    }}
                  >
                    <td className="crm-user-table__partner">
                      <Avatar
                        style={{ backgroundColor: "#d9d9d9", color: "#595959", flexShrink: 0 }}
                        icon={<UserOutlined />}
                      />
                      <span className="crm-user-table__name">{u.name}</span>
                    </td>
                    <td>
                      <div className="crm-user-metric-cell">
                        <span className="crm-metric-badge crm-metric-badge--up">{c.growthBadge}</span>
                        <div className="crm-user-metric-cell__title">{c.growthTitle}</div>
                      </div>
                    </td>
                    <td>
                      <div className="crm-user-metric-cell">
                        <span className="crm-metric-badge crm-metric-badge--down">{c.declineBadge}</span>
                        <div className="crm-user-metric-cell__title">{c.declineTitle}</div>
                      </div>
                    </td>
                    <td>
                      <div className="crm-user-metric-cell">
                        <span
                          className={
                            c.commissionUp
                              ? "crm-metric-badge crm-metric-badge--up"
                              : "crm-metric-badge crm-metric-badge--down"
                          }
                        >
                          {c.commissionBadge}
                        </span>
                        <div className="crm-user-metric-cell__title">{c.commissionTitle}</div>
                      </div>
                    </td>
                    <td>
                      <div className="crm-user-metric-cell">
                        <span
                          className={
                            c.largestUp
                              ? "crm-metric-badge crm-metric-badge--up"
                              : "crm-metric-badge crm-metric-badge--down"
                          }
                        >
                          {c.largestBadge}
                        </span>
                        <div className="crm-user-metric-cell__title">{c.largestTitle}</div>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    );
  };

  return (
    <Layout style={{ height: "100%", minHeight: 0, flex: 1 }}>
      <Sider
        width={52}
        style={{
          background: "#262626",
          overflow: "hidden",
        }}
        theme="dark"
      >
        <div
          style={{
            height: 48,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#fff",
            fontWeight: 700,
            fontSize: 11,
          }}
        >
          OF
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={menuSelected}
          onClick={onNarrowMenuClick}
          items={narrowItems}
          className="crm-narrow-menu"
          style={{ border: "none", background: "transparent" }}
        />
      </Sider>

      <Sider
        width={216}
        style={{
          background: "#fa541c",
        }}
      >
        <div
          style={{
            padding: "16px 12px",
            color: "#fff",
            fontWeight: 600,
            fontSize: 13,
            borderBottom: "1px solid rgba(255,255,255,0.2)",
          }}
        >
          Client status
        </div>
        <Menu
          mode="inline"
          selectable={false}
          items={orangeMenuItems}
          style={{
            background: "transparent",
            color: "#fff",
            border: "none",
          }}
          className="crm-orange-menu"
        />
      </Sider>

      <Layout style={{ flex: 1, minWidth: 0, minHeight: 0, display: "flex", flexDirection: "column" }}>
        <Header
          style={{
            background: "#fff",
            padding: "0 20px",
            display: "flex",
            alignItems: "center",
            gap: 16,
            height: 56,
            lineHeight: "56px",
            borderBottom: "1px solid #f0f0f0",
          }}
        >
          <Button type="text" icon={<MenuOutlined />} />
          <Text type="secondary" style={{ whiteSpace: "nowrap" }}>
            Europe/Moscow (+3:00)
          </Text>
          <Input
            placeholder="Search"
            prefix={<SearchOutlined style={{ color: "#bfbfbf" }} />}
            style={{ maxWidth: 280, marginLeft: "auto" }}
            allowClear
          />
          <Space size="middle">
            <Button type="text" icon={<PhoneOutlined />} />
            <Badge count={0} size="small">
              <Button type="text" icon={<BellOutlined />} />
            </Badge>
            <Button type="text" icon={<FileTextOutlined />} />
            <Avatar style={{ backgroundColor: "#87d068" }}>AA</Avatar>
            <Button type="primary" icon={<CheckOutlined />} style={{ background: "#52c41a", borderColor: "#52c41a" }}>
              Success
            </Button>
          </Space>
        </Header>

        <Content
          style={{
            padding: 16,
            overflow: "hidden",
            flex: 1,
            minHeight: 0,
            display: "flex",
            flexDirection: "column",
          }}
        >
          {renderContent()}
        </Content>
      </Layout>
    </Layout>
  );
}
