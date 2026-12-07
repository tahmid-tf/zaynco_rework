import { useState, useEffect, useRef } from 'react';
import {
  BarChart2,
  Eye,
  Users,
  TrendingUp,
  Globe,
  Link2,
  ArrowRight,
  RefreshCw,
  MousePointerClick,
  Target,
  TrendingDown,
  Activity,
  Zap,
  ExternalLink,
  Trash2,
} from 'lucide-react';
import { AdminPage, AdminPageHeader, AdminCard, AdminCardHeader, C, authHeader } from './_adminUI';

const DAY_OPTIONS = [
  { label: '7d', value: 7 },
  { label: '30d', value: 30 },
  { label: '90d', value: 90 },
];

// ─── Bar chart ────────────────────────────────────────────────────────────────
function BarChart({ data }: { data: { date: string; views: number }[] }) {
  const [tooltip, setTooltip] = useState<{ x: number; y: number; d: (typeof data)[0] } | null>(
    null,
  );
  const svgRef = useRef<SVGSVGElement>(null);

  if (!data.length)
    return (
      <div
        className="flex flex-col items-center justify-center h-44 gap-2"
        style={{ color: C.textMuted }}
      >
        <Activity size={28} style={{ opacity: 0.3 }} />
        <p className="text-sm">No page views tracked yet</p>
        <p className="text-xs opacity-60">
          Views are recorded automatically when visitors browse the site
        </p>
      </div>
    );

  const W = 800,
    H = 160,
    PAD_L = 40,
    PAD_B = 28,
    PAD_T = 16,
    PAD_R = 12;
  const maxV = Math.max(...data.map((d) => d.views), 1);
  const barW = Math.max(4, ((W - PAD_L - PAD_R) / data.length) * 0.65);
  const gap = (W - PAD_L - PAD_R) / data.length;

  const TICKS = 4;
  const yTicks = Array.from({ length: TICKS + 1 }, (_, i) =>
    Math.round((maxV / TICKS) * (TICKS - i)),
  );

  const formatDate = (d: string) => {
    try {
      const dt = new Date(d);
      return `${dt.getMonth() + 1}/${dt.getDate()}`;
    } catch {
      return d;
    }
  };

  // Show fewer x-labels on crowded charts
  const labelEvery = data.length <= 14 ? 1 : data.length <= 31 ? 3 : 7;

  return (
    <div className="relative">
      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        className="w-full"
        style={{ height: 160, userSelect: 'none' }}
        onMouseLeave={() => setTooltip(null)}
      >
        <defs>
          <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1a56c0" />
            <stop offset="100%" stopColor="#0a3f8f" />
          </linearGradient>
          <linearGradient id="barGradHover" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4A9DFF" />
            <stop offset="100%" stopColor="#1a56c0" />
          </linearGradient>
        </defs>

        {/* Y-axis gridlines + labels */}
        {yTicks.map((v) => {
          const y = PAD_T + ((maxV - v) / maxV) * (H - PAD_T - PAD_B);
          return (
            <g key={v}>
              <line
                x1={PAD_L}
                y1={y}
                x2={W - PAD_R}
                y2={y}
                stroke="rgba(26,60,120,0.08)"
                strokeWidth="1"
              />
              <text x={PAD_L - 6} y={y + 4} textAnchor="end" fontSize="9" fill={C.textMuted}>
                {v}
              </text>
            </g>
          );
        })}

        {/* Bars */}
        {data.map((d, i) => {
          const bh = Math.max(2, (d.views / maxV) * (H - PAD_T - PAD_B));
          const bx = PAD_L + i * gap + (gap - barW) / 2;
          const by = H - PAD_B - bh;
          const isHover = tooltip?.d === d;
          return (
            <g key={d.date}>
              <rect
                x={bx}
                y={by}
                width={barW}
                height={bh}
                rx="3"
                ry="3"
                fill={isHover ? 'url(#barGradHover)' : 'url(#barGrad)'}
                opacity={isHover ? 1 : 0.8}
                style={{ cursor: 'pointer', transition: 'opacity 0.1s' }}
                onMouseEnter={(e) => {
                  const rect = svgRef.current?.getBoundingClientRect();
                  if (!rect) return;
                  const svgX = ((bx + barW / 2) / W) * rect.width;
                  setTooltip({ x: svgX, y: by * (rect.height / H), d });
                }}
              />
              {/* X-axis label */}
              {i % labelEvery === 0 && (
                <text
                  x={bx + barW / 2}
                  y={H - 6}
                  textAnchor="middle"
                  fontSize="8.5"
                  fill={C.textMuted}
                >
                  {formatDate(d.date)}
                </text>
              )}
            </g>
          );
        })}
      </svg>

      {/* Tooltip */}
      {tooltip && (
        <div
          className="absolute pointer-events-none z-20 px-3 py-2 rounded-xl text-xs shadow-xl"
          style={{
            left: Math.min(tooltip.x, 700),
            top: Math.max(0, tooltip.y - 4),
            transform: 'translate(-50%, -100%)',
            background: '#ffffff',
            border: `1px solid ${C.border2}`,
            color: C.textMain,
            whiteSpace: 'nowrap',
          }}
        >
          <p className="font-semibold">{tooltip.d.date}</p>
          <p style={{ color: C.blue }}>{tooltip.d.views.toLocaleString()} views</p>
        </div>
      )}
    </div>
  );
}

// ─── Ring gauge (conversion funnel style) ─────────────────────────────────────
function RingGauge({
  value,
  max,
  label,
  color,
}: {
  value: number;
  max: number;
  label: string;
  color: string;
}) {
  const pct = max ? Math.min(1, value / max) : 0;
  const R = 28,
    CX = 36,
    CY = 36,
    CIRC = 2 * Math.PI * R;
  const dash = pct * CIRC;
  return (
    <div className="flex flex-col items-center gap-1">
      <svg width="72" height="72">
        <circle cx={CX} cy={CY} r={R} fill="none" stroke="rgba(26,60,120,0.08)" strokeWidth="6" />
        <circle
          cx={CX}
          cy={CY}
          r={R}
          fill="none"
          stroke={color}
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={`${dash} ${CIRC}`}
          strokeDashoffset={CIRC / 4}
          style={{ transition: 'stroke-dasharray 0.6s ease' }}
        />
        <text x={CX} y={CY + 4} textAnchor="middle" fontSize="11" fontWeight="700" fill={color}>
          {max ? `${(pct * 100).toFixed(0)}%` : '—'}
        </text>
      </svg>
      <p className="text-[0.65rem] text-center" style={{ color: C.textMuted }}>
        {label}
      </p>
    </div>
  );
}

// ─── Delta badge ──────────────────────────────────────────────────────────────
function DeltaBadge({ value }: { value: number | null }) {
  if (value === null) return null;
  const up = value >= 0;
  return (
    <span
      className="inline-flex items-center gap-0.5 text-[0.6rem] font-bold px-1.5 py-0.5 rounded-full"
      style={{
        background: up ? 'rgba(16,185,129,0.15)' : 'rgba(244,63,94,0.15)',
        color: up ? C.green : C.red,
      }}
    >
      {up ? '▲' : '▼'} {Math.abs(value)}%
    </span>
  );
}

// ─── Stat card ────────────────────────────────────────────────────────────────
function StatCard({
  label,
  value,
  icon: Icon,
  color,
  sub,
  delta,
}: {
  label: string;
  value: string;
  icon: React.ElementType;
  color: string;
  sub: string;
  delta?: number | null;
}) {
  return (
    <div
      className="p-5 rounded-2xl flex flex-col gap-2"
      style={{ background: C.surface, border: `1px solid ${C.border}` }}
    >
      <div className="flex items-center justify-between">
        <div
          className="w-8 h-8 rounded-xl flex items-center justify-center"
          style={{ background: `${color}18`, border: `1px solid ${color}28` }}
        >
          <Icon size={14} style={{ color }} />
        </div>
        {delta !== undefined && <DeltaBadge value={delta ?? null} />}
      </div>
      <div>
        <p className="text-2xl font-bold tracking-tight" style={{ color }}>
          {value}
        </p>
        <p className="text-[0.68rem] mt-0.5" style={{ color: C.textMuted }}>
          {label}
        </p>
      </div>
      <p className="text-[0.62rem]" style={{ color: C.textMuted }}>
        {sub}
      </p>
    </div>
  );
}

// ─── Favicon helper ───────────────────────────────────────────────────────────
function RefFavicon({ domain }: { domain: string }) {
  const [ok, setOk] = useState(true);
  if (!ok || !domain) return <Globe size={12} style={{ color: C.textMuted }} />;
  return (
    <img
      src={`https://www.google.com/s2/favicons?sz=16&domain=${domain}`}
      alt=""
      width={12}
      height={12}
      className="rounded-sm flex-shrink-0"
      onError={() => setOk(false)}
    />
  );
}

function extractDomain(ref: string) {
  try {
    return new URL(ref).hostname.replace('www.', '');
  } catch {
    return ref;
  }
}

// ─── Main component ────────────────────────────────────────────────────────────
export function AdminAnalytics() {
  const [days, setDays] = useState(30);
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [clearing, setClearing] = useState(false);

  const load = () => {
    setLoading(true);
    fetch(`/api/bossman/analytics/admin?days=${days}`, { headers: authHeader() })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setData(d))
      .catch(console.error)
      .finally(() => setLoading(false));
  };

  const handleClearAnalytics = () => {
    if (
      !confirm(
        'Are you sure you want to clear all recorded analytics data? This will reset all page views to start tracking fresh data.',
      )
    ) {
      return;
    }
    setClearing(true);
    fetch('/api/bossman/analytics/admin', {
      method: 'DELETE',
      headers: authHeader(),
    })
      .then((r) => r.json())
      .then((d) => {
        if (d.ok) {
          load();
        } else {
          alert(d.error || 'Failed to clear analytics');
        }
      })
      .catch((err) => alert(err.message))
      .finally(() => setClearing(false));
  };

  useEffect(() => {
    load();
  }, [days]);

  const tv = data?.total_views ?? 0;
  const ts = data?.total_sessions ?? 0;
  const br = data?.bounce_rate ?? 0;
  const cr = data?.conversion_rate ?? 0;
  const conv = data?.conversions ?? 0;
  const pps = ts ? (tv / ts).toFixed(1) : '0';
  const daily: { date: string; views: number }[] = data?.daily ?? [];
  const topPages: { path: string; views: number }[] = data?.top_pages ?? [];
  const topRefs = (data?.top_referrers ?? []).filter((r: any) => r.referrer);

  // ── Skeleton helper ────────────────────────────────────────────────────────
  const Skeleton = ({ h = 'h-8', w = 'w-full' }: { h?: string; w?: string }) => (
    <div
      className={`${h} ${w} rounded-lg animate-pulse`}
      style={{ background: 'rgba(26,60,120,0.08)' }}
    />
  );

  const stats = [
    {
      label: 'Page Views',
      value: loading ? '—' : tv.toLocaleString(),
      icon: Eye,
      color: C.blue,
      sub: `Last ${days} days`,
    },
    {
      label: 'Unique Sessions',
      value: loading ? '—' : ts.toLocaleString(),
      icon: Users,
      color: C.purple,
      sub: 'Visitor sessions',
    },
    {
      label: 'Pages / Session',
      value: loading ? '—' : pps,
      icon: MousePointerClick,
      color: C.green,
      sub: 'Avg depth',
    },
    {
      label: 'Bounce Rate',
      value: loading ? '—' : `${br}%`,
      icon: TrendingDown,
      color: br > 70 ? C.red : br > 40 ? C.amber : C.green,
      sub: 'Single-view exits',
    },
    {
      label: 'Conversions',
      value: loading ? '—' : conv.toLocaleString(),
      icon: Target,
      color: C.green,
      sub: 'Inquiry submissions',
    },
    {
      label: 'Conv. Rate',
      value: loading ? '—' : `${cr}%`,
      icon: Zap,
      color: C.amber,
      sub: 'Sessions → inquiry',
    },
  ];

  return (
    <AdminPage>
      <AdminPageHeader
        icon={BarChart2}
        title="Analytics"
        subtitle={`Site performance & visitor insights · Last ${days} days`}
        accent={C.blue}
        actions={
          <div className="flex items-center gap-2">
            <button
              onClick={handleClearAnalytics}
              disabled={clearing}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all hover:bg-red-500/20"
              style={{
                background: 'rgba(239, 68, 68, 0.1)',
                border: '1px solid rgba(239, 68, 68, 0.3)',
                color: '#b91c1c',
              }}
              title="Clear all recorded page views"
            >
              <Trash2 size={13} />
              {clearing ? 'Clearing...' : 'Clear Data'}
            </button>
            <div
              className="flex gap-0.5 p-1 rounded-xl"
              style={{ background: C.surface, border: `1px solid ${C.border}` }}
            >
              {DAY_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setDays(opt.value)}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold transition-all"
                  style={
                    days === opt.value
                      ? { background: 'linear-gradient(120deg, #0a3f8f 0%, #1a56c0 55%, #1f68dc 100%)', color: '#fff' }
                      : { color: C.textMuted }
                  }
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <button
              onClick={load}
              className="w-8 h-8 flex items-center justify-center rounded-xl transition-all hover:bg-[#1a3c78]/[0.1]"
              style={{ background: C.surface, border: `1px solid ${C.border}`, color: C.textMuted }}
            >
              <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
            </button>
          </div>
        }
      />

      {/* ── KPI cards ─────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {stats.map((s) =>
          loading ? (
            <div
              key={s.label}
              className="p-5 rounded-2xl space-y-3"
              style={{ background: C.surface, border: `1px solid ${C.border}` }}
            >
              <Skeleton h="h-8" w="w-8" />
              <Skeleton h="h-7" w="w-3/4" />
              <Skeleton h="h-3" w="w-1/2" />
            </div>
          ) : (
            <StatCard key={s.label} {...s} />
          ),
        )}
      </div>

      {/* ── Bar chart ─────────────────────────────────────────────────────── */}
      <AdminCard noPad>
        <AdminCardHeader
          icon={TrendingUp}
          title="Daily Page Views"
          accent={C.blue}
          actions={
            !loading && daily.length > 0 ? (
              <span className="text-xs font-mono" style={{ color: C.textMuted }}>
                {daily.length} days of data
              </span>
            ) : undefined
          }
        />
        <div className="px-4 pb-4 pt-2">
          {loading ? (
            <div
              className="h-44 rounded-xl animate-pulse"
              style={{ background: 'rgba(26,60,120,0.064)' }}
            />
          ) : (
            <BarChart data={daily} />
          )}
        </div>
      </AdminCard>

      {/* ── Top pages + Top referrers ─────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Top Pages */}
        <AdminCard noPad>
          <AdminCardHeader
            icon={Eye}
            title="Top Pages"
            accent={C.purple}
            actions={
              topPages.length > 0 ? (
                <span className="text-xs" style={{ color: C.textMuted }}>
                  {topPages.length} pages
                </span>
              ) : undefined
            }
          />
          {loading ? (
            <div className="p-4 space-y-2">
              {[...Array(6)].map((_, i) => (
                <Skeleton key={i} />
              ))}
            </div>
          ) : !topPages.length ? (
            <p className="p-6 text-sm text-center" style={{ color: C.textMuted }}>
              No data yet
            </p>
          ) : (
            <div>
              {topPages.map((p, i) => {
                const maxV = topPages[0]?.views || 1;
                const pct = Math.round((p.views / tv) * 100);
                return (
                  <div
                    key={i}
                    className="px-4 py-3 flex items-center gap-3 transition-colors hover:bg-[#1a3c78]/[0.045]"
                    style={{
                      borderBottom: i < topPages.length - 1 ? `1px solid ${C.border}` : 'none',
                    }}
                  >
                    <span
                      className="w-5 h-5 flex items-center justify-center rounded-md text-[0.6rem] font-bold flex-shrink-0"
                      style={{
                        background: i < 3 ? `${C.blue}20` : 'rgba(26,60,120,0.08)',
                        color: i < 3 ? C.blue : C.textMuted,
                      }}
                    >
                      {i + 1}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-mono truncate" style={{ color: C.textSoft }}>
                        {p.path}
                      </p>
                      <div
                        className="mt-1.5 h-1 rounded-full overflow-hidden"
                        style={{ background: 'rgba(26,60,120,0.08)' }}
                      >
                        <div
                          className="h-full rounded-full transition-all"
                          style={{
                            width: `${(p.views / maxV) * 100}%`,
                            background: `linear-gradient(90deg,${C.blue},#2376ed)`,
                          }}
                        />
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-0.5 flex-shrink-0">
                      <span className="text-xs font-bold" style={{ color: C.blue }}>
                        {p.views.toLocaleString()}
                      </span>
                      <span className="text-[0.6rem]" style={{ color: C.textMuted }}>
                        {pct}%
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </AdminCard>

        {/* Top Referrers */}
        <AdminCard noPad>
          <AdminCardHeader
            icon={Link2}
            title="Traffic Sources"
            accent={C.green}
            actions={
              topRefs.length > 0 ? (
                <span className="text-xs" style={{ color: C.textMuted }}>
                  {topRefs.length} sources
                </span>
              ) : undefined
            }
          />
          {loading ? (
            <div className="p-4 space-y-2">
              {[...Array(6)].map((_, i) => (
                <Skeleton key={i} />
              ))}
            </div>
          ) : !topRefs.length ? (
            <div className="p-6 text-sm text-center space-y-1" style={{ color: C.textMuted }}>
              <Globe size={24} className="mx-auto mb-2 opacity-30" />
              <p>No referrer data yet</p>
              <p className="text-xs opacity-60">Direct traffic isn't attributed a source</p>
            </div>
          ) : (
            <div>
              {topRefs.map((r: any, i: number) => {
                const maxC = topRefs[0]?.count || 1;
                const domain = extractDomain(r.referrer);
                const pct = Math.round((r.count / maxC) * 100);
                return (
                  <div
                    key={i}
                    className="px-4 py-3 flex items-center gap-3 transition-colors hover:bg-[#1a3c78]/[0.045]"
                    style={{
                      borderBottom: i < topRefs.length - 1 ? `1px solid ${C.border}` : 'none',
                    }}
                  >
                    <div
                      className="w-5 h-5 flex items-center justify-center rounded-md flex-shrink-0"
                      style={{ background: 'rgba(16,185,129,0.1)' }}
                    >
                      <RefFavicon domain={domain} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <p className="text-xs truncate" style={{ color: C.textSoft }}>
                          {domain}
                        </p>
                        <a
                          href={r.referrer}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <ExternalLink size={9} style={{ color: C.textMuted }} />
                        </a>
                      </div>
                      <div
                        className="mt-1.5 h-1 rounded-full overflow-hidden"
                        style={{ background: 'rgba(26,60,120,0.08)' }}
                      >
                        <div
                          className="h-full rounded-full transition-all"
                          style={{
                            width: `${pct}%`,
                            background: `linear-gradient(90deg,${C.green},#059669)`,
                          }}
                        />
                      </div>
                    </div>
                    <span className="text-xs font-bold flex-shrink-0" style={{ color: C.green }}>
                      {r.count?.toLocaleString()}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </AdminCard>
      </div>

      {/* ── Conversion Funnel + Session Quality ───────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Conversion Funnel */}
        <AdminCard noPad>
          <AdminCardHeader icon={Target} title="Conversion Funnel" accent={C.amber} />
          <div className="p-5 space-y-3">
            {loading ? (
              <>
                {[...Array(3)].map((_, i) => (
                  <Skeleton key={i} h="h-12" />
                ))}
              </>
            ) : (
              (() => {
                const steps = [
                  { label: 'Page Views', value: tv, color: C.blue, pct: 100 },
                  {
                    label: 'Unique Sessions',
                    value: ts,
                    color: C.purple,
                    pct: tv ? +((ts / tv) * 100).toFixed(1) : 0,
                  },
                  {
                    label: 'Conversions (Inquiries)',
                    value: conv,
                    color: C.green,
                    pct: ts ? +((conv / ts) * 100).toFixed(2) : 0,
                  },
                ];
                return steps.map((s, i) => (
                  <div key={s.label}>
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                          style={{ background: s.color }}
                        />
                        <span className="text-xs" style={{ color: C.textSoft }}>
                          {s.label}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-[0.65rem]" style={{ color: C.textMuted }}>
                          {s.pct}%
                        </span>
                        <span className="text-sm font-bold" style={{ color: s.color }}>
                          {s.value.toLocaleString()}
                        </span>
                      </div>
                    </div>
                    <div
                      className="h-2 rounded-full overflow-hidden"
                      style={{ background: 'rgba(26,60,120,0.08)' }}
                    >
                      <div
                        className="h-full rounded-full transition-all duration-700"
                        style={{ width: `${s.pct}%`, background: s.color, opacity: 1 - i * 0.1 }}
                      />
                    </div>
                  </div>
                ));
              })()
            )}
          </div>
        </AdminCard>

        {/* Session Quality */}
        <AdminCard noPad>
          <AdminCardHeader icon={Activity} title="Session Quality" accent={C.purple} />
          <div className="p-5">
            {loading ? (
              <div className="flex gap-6 justify-center py-2">
                {[...Array(3)].map((_, i) => (
                  <Skeleton key={i} h="h-20" w="w-20" />
                ))}
              </div>
            ) : (
              <div className="flex items-center justify-around gap-4 py-2">
                <RingGauge value={ts} max={tv} label="Session Rate" color={C.purple} />
                <div className="flex flex-col items-center gap-1">
                  <div className="text-3xl font-bold" style={{ color: C.blue }}>
                    {pps}
                  </div>
                  <p className="text-[0.65rem] text-center" style={{ color: C.textMuted }}>
                    Pages / Session
                  </p>
                </div>
                <RingGauge value={conv} max={ts} label="Conv. Rate" color={C.green} />
              </div>
            )}
            <div
              className="mt-4 pt-4 grid grid-cols-3 gap-3"
              style={{ borderTop: `1px solid ${C.border}` }}
            >
              {[
                { label: 'Total Sessions', value: ts.toLocaleString(), color: C.purple },
                {
                  label: 'Bounce Rate',
                  value: `${br}%`,
                  color: br > 70 ? C.red : br > 40 ? C.amber : C.green,
                },
                { label: 'Total Views', value: tv.toLocaleString(), color: C.blue },
              ].map((m) => (
                <div key={m.label} className="text-center">
                  <p className="text-lg font-bold" style={{ color: m.color }}>
                    {loading ? '—' : m.value}
                  </p>
                  <p className="text-[0.6rem] mt-0.5" style={{ color: C.textMuted }}>
                    {m.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </AdminCard>
      </div>

      {/* ── Redirect Stats ────────────────────────────────────────────────── */}
      {data?.redirect_stats?.length > 0 && (
        <AdminCard noPad>
          <AdminCardHeader
            icon={ArrowRight}
            title="Top Redirect Hits"
            accent={C.amber}
            actions={
              <span className="text-xs" style={{ color: C.textMuted }}>
                {data.redirect_stats.length} rules
              </span>
            }
          />
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr style={{ borderBottom: `1px solid ${C.border}` }}>
                  {['From Path', 'To Path', 'Code', 'Hits'].map((h) => (
                    <th
                      key={h}
                      className="text-left px-5 py-3 text-[0.65rem] font-semibold uppercase tracking-wider"
                      style={{ color: C.textMuted }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.redirect_stats.map((r: any, i: number) => (
                  <tr
                    key={i}
                    className="transition-colors hover:bg-[#1a3c78]/[0.045]"
                    style={{
                      borderBottom:
                        i < data.redirect_stats.length - 1 ? `1px solid ${C.border}` : 'none',
                    }}
                  >
                    <td className="px-5 py-3 font-mono text-xs" style={{ color: C.textSoft }}>
                      {r.from_path}
                    </td>
                    <td className="px-5 py-3 font-mono text-xs" style={{ color: C.textMuted }}>
                      {r.to_path}
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className="px-2 py-0.5 rounded-full text-xs font-bold"
                        style={{
                          background: `${r.status_code === 301 ? C.amber : C.blue}20`,
                          color: r.status_code === 301 ? C.amber : C.blue,
                        }}
                      >
                        {r.status_code}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <span className="font-bold" style={{ color: C.amber }}>
                        {r.hits?.toLocaleString()}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </AdminCard>
      )}
    </AdminPage>
  );
}
