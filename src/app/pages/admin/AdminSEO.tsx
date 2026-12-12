import { useState, useEffect } from 'react';
import {
  Search,
  AlertCircle,
  CheckCircle2,
  TrendingUp,
  FileText,
  Unlink,
  Image as ImageIcon,
  RefreshCw,
  Loader2,
  Edit,
  ChevronDown,
} from 'lucide-react';
import { useNavigate } from 'react-router';
import {
  AdminPage,
  AdminPageHeader,
  AdminCard,
  AdminCardHeader,
  AdminTable,
  AdminTr,
  AdminTd,
  SkeletonRows,
  EmptyState,
  C,
  authHeader,
} from './_adminUI';

export function AdminSEO() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // Link / image audit
  const [audit, setAudit] = useState<any>(null);
  const [auditLoading, setAuditLoading] = useState(false);
  const [auditRan, setAuditRan] = useState(false);

  const runAudit = () => {
    setAuditLoading(true);
    fetch('/api/bossman/analytics/link-audit', { headers: authHeader() })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => setAudit(d))
      .catch(console.error)
      .finally(() => {
        setAuditLoading(false);
        setAuditRan(true);
      });
  };

  useEffect(() => {
    setLoading(true);
    Promise.all([
      fetch('/api/bossman/pages', { headers: authHeader() }).then((r) => (r.ok ? r.json() : [])),
      fetch('/api/bossman/works', { headers: authHeader() }).then((r) => (r.ok ? r.json() : [])),
      fetch('/api/bossman/articles', { headers: authHeader() }).then((r) => (r.ok ? r.json() : [])),
      fetch('/api/bossman/services', { headers: authHeader() }).then((r) => (r.ok ? r.json() : [])),
    ] as any[])
      .then(([dbPages, dbWorks, dbArticles, dbServices]: any) => {
        const unified = [
          ...dbPages.map((p: any) => ({
            ...p,
            type: 'Page',
            editUrl: `/bossman/pages/edit/${p.id}`,
            displaySlug: p.slug === 'home' ? '/' : `/${p.slug}`,
          })),
          ...dbWorks.map((w: any) => ({
            ...w,
            type: 'Case Study',
            editUrl: `/bossman/works/${w.id}`,
            displaySlug: `/works/${w.slug}`,
          })),
          ...dbArticles.map((a: any) => ({
            ...a,
            type: 'Article',
            editUrl: `/bossman/articles/${a.id}`,
            displaySlug: `/articles/${a.slug}`,
          })),
          ...dbServices.map((s: any) => ({
            ...s,
            type: 'Service',
            editUrl: `/bossman/services/${s.id}`,
            displaySlug: `/services/${s.slug}`,
          })),
        ];
        setItems(unified);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const score = (page: any) => {
    let pts = 0;
    const issues: string[] = [];

    // 1. SEO Title (15pts)
    if (page.seo_title) {
      if (page.seo_title.length >= 30 && page.seo_title.length <= 60) pts += 15;
      else {
        pts += 8;
        issues.push(
          page.seo_title.length < 30 ? 'SEO Title too short (< 30)' : 'SEO Title too long (> 60)',
        );
      }
    } else {
      issues.push('Missing SEO Title');
    }

    // 2. SEO Description (15pts)
    if (page.seo_desc) {
      if (page.seo_desc.length >= 100 && page.seo_desc.length <= 160) pts += 15;
      else {
        pts += 8;
        issues.push(
          page.seo_desc.length < 100
            ? 'SEO Description too short (< 100)'
            : 'SEO Description too long (> 160)',
        );
      }
    } else {
      issues.push('Missing SEO Description');
    }

    // 3. URL Slug (10pts)
    if (page.slug) {
      if (/^[a-z0-9-]+$/.test(page.slug)) pts += 10;
      else {
        pts += 5;
        issues.push('Slug contains non-standard characters');
      }
    } else {
      issues.push('Missing Slug');
    }

    // 4. Canonical URL (10pts)
    if (page.canonical_url) pts += 10;
    else issues.push('Missing Canonical URL');

    // 5. OG Title (10pts)
    if (page.og_title) pts += 10;
    else issues.push('Missing Open Graph Title');

    // 6. OG Description (10pts)
    if (page.og_desc) pts += 10;
    else issues.push('Missing Open Graph Description');

    // 7. OG Image (10pts)
    if (page.og_image) pts += 10;
    else issues.push('Missing Open Graph Image');

    // 8. OG Image Alt (5pts)
    if (page.og_image_alt) pts += 5;
    else if (page.og_image) issues.push('Missing Alt Text for OG Image');

    // 9. Robots Meta (10pts)
    if (page.robots) pts += 10;
    else issues.push('Missing Robots Meta settings');

    // 10. Focus Keyword (5pts)
    if (page.focus_keyword) pts += 5;
    else issues.push('Missing Focus Keyword');

    return { score: pts, issues };
  };

  const avgScore =
    items.length > 0
      ? Math.round(items.reduce((a: number, p: any) => a + score(p).score, 0) / items.length)
      : 0;

  const missing = items.filter((p: any) => !p.seo_title || !p.seo_desc).length;
  const indexed = items.filter((p: any) => p.is_published || p.is_active !== false).length;

  const scoreColor = (s: number) => (s >= 85 ? C.green : s >= 50 ? C.amber : C.red);

  return (
    <AdminPage>
      <AdminPageHeader
        icon={Search}
        title="SEO Dashboard"
        subtitle="Monitor search engine optimization across all pages"
        accent={C.blue}
      />

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          {
            label: 'Published Pages',
            value: indexed,
            icon: FileText,
            color: C.blue,
            sub: 'Indexed by search engines',
          },
          {
            label: 'Missing Metadata',
            value: missing,
            icon: AlertCircle,
            color: missing > 0 ? C.red : C.green,
            sub: missing > 0 ? 'Needs attention' : 'All good!',
          },
          {
            label: 'Avg SEO Score',
            value: `${avgScore}%`,
            icon: TrendingUp,
            color: scoreColor(avgScore),
            sub: avgScore === 100 ? 'Perfect!' : 'Room to improve',
          },
          {
            label: 'Total Items',
            value: items.length,
            icon: Search,
            color: C.purple,
            sub: 'CMS elements audited',
          },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="p-4 rounded-2xl"
              style={{ background: C.surface, border: `1px solid ${C.border}` }}
            >
              <div className="flex items-start justify-between mb-3">
                <p className="text-xs" style={{ color: C.textMuted }}>
                  {stat.label}
                </p>
                <div
                  className="w-7 h-7 rounded-lg flex items-center justify-center"
                  style={{ background: `${stat.color}18` }}
                >
                  <Icon size={13} style={{ color: stat.color }} />
                </div>
              </div>
              <p className="text-2xl font-bold mb-0.5" style={{ color: stat.color }}>
                {stat.value}
              </p>
              <p className="text-[0.65rem]" style={{ color: C.textMuted }}>
                {stat.sub}
              </p>
            </div>
          );
        })}
      </div>

      {/* Score Legend */}
      <div className="flex flex-wrap gap-3">
        {[
          { color: C.green, label: '100% — Perfect SEO' },
          { color: C.amber, label: '50% — Needs improvement' },
          { color: C.red, label: '0% — Critical issues' },
        ].map((l) => (
          <div
            key={l.label}
            className="flex items-center gap-2 text-xs"
            style={{ color: C.textMuted }}
          >
            <span
              className="w-2.5 h-2.5 rounded-full flex-shrink-0"
              style={{ background: l.color }}
            />
            {l.label}
          </div>
        ))}
      </div>

      {/* Table */}
      <AdminTable
        headers={['Item', 'Type', 'SEO Title', 'SEO Description', 'Score', 'Issues', 'Action']}
        colCount={7}
        empty={
          !loading && items.length === 0 ? (
            <EmptyState
              icon={Search}
              title="No items found"
              subtitle="Audited items list is empty"
            />
          ) : undefined
        }
      >
        {loading ? (
          <SkeletonRows rows={6} cols={7} />
        ) : (
          items.map((page: any) => {
            const { score: s, issues } = score(page);
            const c = scoreColor(s);
            return (
              <AdminTr key={page.id}>
                <AdminTd>
                  <div>
                    <p className="font-medium text-[#0b1a33]">{page.title}</p>
                    <p className="text-xs font-mono mt-0.5" style={{ color: C.textMuted }}>
                      {page.displaySlug}
                    </p>
                  </div>
                </AdminTd>
                <AdminTd>
                  <span
                    className="inline-block whitespace-nowrap text-xs font-medium px-2 py-0.5 rounded-lg"
                    style={{
                      background:
                        page.type === 'Page'
                          ? `${C.blue}15`
                          : page.type === 'Service'
                            ? `${C.purple}15`
                            : page.type === 'Case Study'
                              ? `${C.amber}15`
                              : `${C.green}15`,
                      color:
                        page.type === 'Page'
                          ? C.blue
                          : page.type === 'Service'
                            ? C.purple
                            : page.type === 'Case Study'
                              ? C.amber
                              : C.green,
                      border: `1px solid ${page.type === 'Page' ? `${C.blue}30` : page.type === 'Service' ? `${C.purple}30` : page.type === 'Case Study' ? `${C.amber}30` : `${C.green}30`}`,
                    }}
                  >
                    {page.type}
                  </span>
                </AdminTd>
                <AdminTd>
                  {page.seo_title ? (
                    <div>
                      <p className="text-xs text-[#0b1a33] truncate max-w-[140px] 2xl:max-w-[220px]">
                        {page.seo_title}
                      </p>
                      <p
                        className="text-[0.65rem] mt-0.5"
                        style={{ color: page.seo_title.length >= 30 ? C.green : C.amber }}
                      >
                        {page.seo_title.length} / 60 chars
                      </p>
                    </div>
                  ) : (
                    <span className="flex items-center gap-1 text-xs" style={{ color: C.red }}>
                      <AlertCircle size={12} /> Missing
                    </span>
                  )}
                </AdminTd>
                <AdminTd>
                  {page.seo_desc ? (
                    <div>
                      <p
                        className="text-xs truncate max-w-[150px] 2xl:max-w-[260px]"
                        style={{ color: C.textSoft }}
                      >
                        {page.seo_desc}
                      </p>
                      <p
                        className="text-[0.65rem] mt-0.5"
                        style={{ color: page.seo_desc.length >= 100 ? C.green : C.amber }}
                      >
                        {page.seo_desc.length} / 160 chars
                      </p>
                    </div>
                  ) : (
                    <span className="flex items-center gap-1 text-xs" style={{ color: C.red }}>
                      <AlertCircle size={12} /> Missing
                    </span>
                  )}
                </AdminTd>
                <AdminTd>
                  <div className="flex items-center gap-2">
                    <div className="relative w-8 h-8">
                      <svg className="w-8 h-8 -rotate-90" viewBox="0 0 32 32">
                        <circle
                          cx="16"
                          cy="16"
                          r="12"
                          fill="none"
                          strokeWidth="3"
                          stroke="rgba(26,60,120,0.096)"
                        />
                        <circle
                          cx="16"
                          cy="16"
                          r="12"
                          fill="none"
                          strokeWidth="3"
                          stroke={c}
                          strokeDasharray={`${(s / 100) * 75.4} 75.4`}
                          strokeLinecap="round"
                        />
                      </svg>
                      <span
                        className="absolute inset-0 flex items-center justify-center text-[0.55rem] font-bold"
                        style={{ color: c }}
                      >
                        {s}
                      </span>
                    </div>
                  </div>
                </AdminTd>
                <AdminTd>
                  {issues.length === 0 ? (
                    <span className="flex items-center gap-1.5 text-xs" style={{ color: C.green }}>
                      <CheckCircle2 size={12} /> Good
                    </span>
                  ) : (
                    <details className="group">
                      <summary
                        className="inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap cursor-pointer list-none rounded [&::-webkit-details-marker]:hidden"
                        style={{ color: C.amber }}
                      >
                        <AlertCircle size={12} className="flex-shrink-0" />
                        {issues.length} {issues.length === 1 ? 'issue' : 'issues'}
                        <ChevronDown
                          size={12}
                          className="flex-shrink-0 transition-transform group-open:rotate-180 motion-reduce:transition-none"
                        />
                      </summary>
                      <ul className="mt-2 space-y-1 min-w-[150px]">
                        {issues.map((issue, i) => (
                          <li
                            key={i}
                            className="text-[0.7rem] leading-snug"
                            style={{ color: C.textSoft }}
                          >
                            {issue}
                          </li>
                        ))}
                      </ul>
                    </details>
                  )}
                </AdminTd>
                <AdminTd>
                  <button
                    onClick={() => navigate(page.editUrl)}
                    className="ml-auto flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all hover:bg-[#1a3c78]/[0.08] whitespace-nowrap"
                    style={{ border: `1px solid ${C.border}`, color: C.blue }}
                  >
                    <Edit size={11} /> Edit SEO
                  </button>
                </AdminTd>
              </AdminTr>
            );
          })
        )}
      </AdminTable>

      {/* Broken Link / Image Audit */}
      <AdminCard noPad>
        <AdminCardHeader
          icon={Unlink}
          title="Broken Link & Image Audit"
          accent={C.amber}
          actions={
            <button
              onClick={runAudit}
              disabled={auditLoading}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all disabled:opacity-50"
              style={{
                background: `${C.amber}22`,
                color: C.amber,
                border: `1px solid ${C.amber}44`,
              }}
            >
              {auditLoading ? (
                <Loader2 size={12} className="animate-spin" />
              ) : (
                <RefreshCw size={12} />
              )}
              {auditLoading ? 'Scanning…' : 'Run scan'}
            </button>
          }
        />
        <div className="p-5 space-y-4">
          {!auditRan ? (
            <p className="text-sm text-center py-6" style={{ color: C.textMuted }}>
              Click <strong>Run scan</strong> to check every stored image, internal link, redirect
              target, and runtime-reported resource for 404s or missing files.
            </p>
          ) : auditLoading ? (
            <div className="space-y-2">
              {[...Array(4)].map((_, i) => (
                <div
                  key={i}
                  className="h-8 rounded animate-pulse"
                  style={{ background: C.surface }}
                />
              ))}
            </div>
          ) : (
            <>
              {/* Summary */}
              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: 'Checked', value: audit?.total_checked ?? 0, color: C.textMuted },
                  {
                    label: 'Broken Images',
                    value: audit?.broken_images?.length ?? 0,
                    color: C.red,
                  },
                  { label: 'Broken Links', value: audit?.broken_links?.length ?? 0, color: C.red },
                ].map((s) => (
                  <div
                    key={s.label}
                    className="p-3 rounded-xl text-center"
                    style={{ background: C.surface, border: `1px solid ${C.border}` }}
                  >
                    <p className="text-xl font-bold" style={{ color: s.color }}>
                      {s.value}
                    </p>
                    <p className="text-[0.65rem]" style={{ color: C.textMuted }}>
                      {s.label}
                    </p>
                  </div>
                ))}
              </div>

              {/* Broken images */}
              <div>
                <p
                  className="flex items-center gap-1.5 text-xs font-semibold mb-2"
                  style={{ color: C.textSoft }}
                >
                  <ImageIcon size={13} /> Broken Images
                </p>
                {audit?.broken_images?.length ? (
                  <div className="space-y-1.5">
                    {audit.broken_images.map((b: any, i: number) => (
                      <div
                        key={i}
                        className="flex items-center gap-2 p-2 rounded-lg"
                        style={{ background: `${C.red}10`, border: `1px solid ${C.red}33` }}
                      >
                        <span
                          className="text-xs font-mono truncate flex-1"
                          style={{ color: C.textSoft }}
                        >
                          {b.url}
                        </span>
                        <span
                          className="text-[0.65rem] font-mono px-2 py-0.5 rounded-full"
                          style={{ background: `${C.amber}22`, color: C.amber }}
                        >
                          {b.source}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs flex items-center gap-1.5" style={{ color: C.green }}>
                    <CheckCircle2 size={12} /> All images resolve.
                  </p>
                )}
              </div>

              {/* Broken links */}
              <div>
                <p
                  className="flex items-center gap-1.5 text-xs font-semibold mb-2"
                  style={{ color: C.textSoft }}
                >
                  <Unlink size={13} /> Broken Links / Redirect Targets
                </p>
                {audit?.broken_links?.length ? (
                  <div className="space-y-1.5">
                    {audit.broken_links.map((b: any, i: number) => (
                      <div
                        key={i}
                        className="flex items-center gap-2 p-2 rounded-lg"
                        style={{ background: `${C.red}10`, border: `1px solid ${C.red}33` }}
                      >
                        <span
                          className="text-xs font-mono truncate flex-1"
                          style={{ color: C.textSoft }}
                        >
                          {b.url}
                        </span>
                        <span
                          className="text-[0.65rem] font-mono px-2 py-0.5 rounded-full"
                          style={{ background: `${C.amber}22`, color: C.amber }}
                        >
                          {b.source}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs flex items-center gap-1.5" style={{ color: C.green }}>
                    <CheckCircle2 size={12} /> All links resolve.
                  </p>
                )}
              </div>

              {/* Runtime-caught (live visitor reports) */}
              {audit?.runtime_hits?.length > 0 && (
                <div>
                  <p
                    className="flex items-center gap-1.5 text-xs font-semibold mb-2"
                    style={{ color: C.textSoft }}
                  >
                    <AlertCircle size={13} /> Caught Live by Visitors ({audit.runtime_hits.length})
                  </p>
                  <div className="space-y-1.5">
                    {audit.runtime_hits.map((r: any, i: number) => (
                      <div
                        key={i}
                        className="flex items-center gap-2 p-2 rounded-lg"
                        style={{ background: C.surface, border: `1px solid ${C.border}` }}
                      >
                        <span
                          className="text-[0.6rem] font-bold px-1.5 py-0.5 rounded uppercase"
                          style={{ background: `${C.purple}22`, color: C.purple }}
                        >
                          {r.kind}
                        </span>
                        <span
                          className="text-xs font-mono truncate flex-1"
                          style={{ color: C.textSoft }}
                        >
                          {r.url}
                        </span>
                        {r.found_on && (
                          <span className="text-[0.65rem] font-mono" style={{ color: C.textMuted }}>
                            on {r.found_on}
                          </span>
                        )}
                        <span className="text-[0.65rem] font-bold" style={{ color: C.red }}>
                          ×{r.hits}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </AdminCard>
    </AdminPage>
  );
}
