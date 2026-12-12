import { useState, useEffect } from 'react';
import { Newspaper, Plus, Edit, Trash2, Eye, RefreshCw } from 'lucide-react';
import { useNavigate } from 'react-router';
import {
  AdminPage,
  AdminPageHeader,
  AdminTable,
  AdminTr,
  AdminTd,
  SkeletonRows,
  EmptyState,
  PrimaryBtn,
  DangerIconBtn,
  IconBtn,
  StatusBadge,
  C,
  authHeader,
  useAdminDialog,
  AdminDialog,
  preview,
  onPreviewError,
} from './_adminUI';

const CATEGORY_COLORS: Record<string, string> = {
  Technology: C.blue,
  Design: '#be123c',
  Strategy: '#047857',
};
const CATEGORIES = ['Technology', 'Design', 'Strategy'];

const MONTH_ORDER: Record<string, number> = {
  January: 1,
  February: 2,
  March: 3,
  April: 4,
  May: 5,
  June: 6,
  July: 7,
  August: 8,
  September: 9,
  October: 10,
  November: 11,
  December: 12,
};

const getYear = (dateStr: string) => {
  if (!dateStr) return '';
  const parts = dateStr.trim().split(' ');
  return parts[parts.length - 1] || '';
};

const getMonth = (dateStr: string) => {
  if (!dateStr) return '';
  return dateStr.trim().split(' ')[0] || '';
};

export function AdminArticles() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCat, setSelectedCat] = useState('');
  const [selectedYear, setSelectedYear] = useState('');
  const [selectedMonth, setSelectedMonth] = useState('');

  const navigate = useNavigate();
  const { dialog, showConfirm } = useAdminDialog();

  const getSeoScore = (item: any) => {
    let pts = 0;
    if (item.seo_title) pts += 20;
    if (item.seo_desc) pts += 20;
    if (item.canonical_url) pts += 20;
    if (item.og_title && item.og_desc) pts += 20;
    if (item.og_image) pts += 10;
    if (item.focus_keyword) pts += 10;
    return pts;
  };

  useEffect(() => {
    fetchArticles();
  }, []);

  const fetchArticles = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/bossman/articles', { headers: authHeader() });
      if (res.ok) {
        const data = await res.json();
        setItems(Array.isArray(data) ? data : []);
      } else {
        setItems([]);
      }
    } catch (err) {
      console.error(err);
      setItems([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string, title: string) => {
    const confirmed = await showConfirm(
      'Delete Article',
      `Are you sure you want to permanently delete article "${title}"? This action cannot be undone.`,
      C.red,
      'Delete',
    );
    if (!confirmed) return;
    try {
      await fetch(`/api/bossman/articles/${id}`, { method: 'DELETE', headers: authHeader() });
      setItems((prev) => (Array.isArray(prev) ? prev.filter((a) => a.id !== id) : []));
    } catch (err) {
      console.error(err);
    }
  };

  const safeItems = Array.isArray(items) ? items : [];
  const active = safeItems.filter((a) => a.is_active).length;

  // Extract unique filter options
  const categories = Array.from(
    new Set(safeItems.map((i) => i.category).filter(Boolean)),
  ) as string[];

  const years = Array.from(
    new Set(
      items
        .map((i) => {
          const y = getYear(i.date);
          return /^\d{4}$/.test(y) ? y : null;
        })
        .filter(Boolean),
    ),
  ) as string[];
  years.sort().reverse();

  const months = Array.from(
    new Set(
      items
        .map((i) => {
          const m = getMonth(i.date);
          return m ? m : null;
        })
        .filter(Boolean),
    ),
  ) as string[];
  months.sort((a, b) => (MONTH_ORDER[a] || 99) - (MONTH_ORDER[b] || 99));

  // Filter items
  const filteredItems = items.filter((item) => {
    const matchesSearch =
      !search ||
      item.title.toLowerCase().includes(search.toLowerCase()) ||
      (item.excerpt && item.excerpt.toLowerCase().includes(search.toLowerCase()));
    const matchesCat = !selectedCat || item.category === selectedCat;
    const matchesYear = !selectedYear || getYear(item.date) === selectedYear;
    const matchesMonth = !selectedMonth || getMonth(item.date) === selectedMonth;
    return matchesSearch && matchesCat && matchesYear && matchesMonth;
  });

  return (
    <>
      <AdminPage>
        <AdminPageHeader
          icon={Newspaper}
          title="Articles"
          subtitle={`${active} active · ${items.length} total · shown on /articles`}
          accent={C.blue}
          actions={
            <div className="flex items-center gap-2">
              <button
                onClick={fetchArticles}
                className="w-9 h-9 flex items-center justify-center rounded-xl text-[#4b5a71] hover:text-[#0b1a33] hover:bg-[#1a3c78]/[0.1] transition-all"
                style={{ border: `1px solid rgba(26,60,120,0.16)` }}
              >
                <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
              </button>
              <PrimaryBtn icon={Plus} onClick={() => navigate('/bossman/articles/new')}>
                New Article
              </PrimaryBtn>
            </div>
          }
        />

        {/* Filters Toolbar */}
        <div
          className="flex flex-col md:flex-row gap-3 p-4 rounded-2xl mb-6"
          style={{ background: C.surface, border: `1px solid ${C.border}` }}
        >
          <div className="flex-1 relative">
            <input
              type="text"
              placeholder="Search by title or excerpt..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-white border border-[#dfe6ef] hover:border-[#a9c0e4] rounded-xl text-sm text-[#0b1a33] placeholder-[#9aa7ba] focus:outline-none focus:border-[#1a56c0] focus:ring-2 focus:ring-[#1a56c0]/15 transition-colors"
            />
            <span className="absolute left-3 top-2.5 text-[#0b1a33]/30">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {/* Category Filter */}
            <select
              value={selectedCat}
              onChange={(e) => setSelectedCat(e.target.value)}
              className="px-3 py-2 bg-white border border-[#dfe6ef] hover:border-[#a9c0e4] rounded-xl text-xs text-[#0b1a33] focus:outline-none focus:border-[#1a56c0] focus:ring-2 focus:ring-[#1a56c0]/15 transition-colors cursor-pointer"
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            {/* Year Filter */}
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="px-3 py-2 bg-white border border-[#dfe6ef] hover:border-[#a9c0e4] rounded-xl text-xs text-[#0b1a33] focus:outline-none focus:border-[#1a56c0] focus:ring-2 focus:ring-[#1a56c0]/15 transition-colors cursor-pointer"
            >
              <option value="">All Years</option>
              {years.map((yr) => (
                <option key={yr} value={yr}>
                  {yr}
                </option>
              ))}
            </select>

            {/* Month Filter */}
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="px-3 py-2 bg-white border border-[#dfe6ef] hover:border-[#a9c0e4] rounded-xl text-xs text-[#0b1a33] focus:outline-none focus:border-[#1a56c0] focus:ring-2 focus:ring-[#1a56c0]/15 transition-colors cursor-pointer"
            >
              <option value="">All Months</option>
              {months.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>
        </div>

        <AdminTable
          headers={['Article', 'Category', 'Author', 'SEO', 'Status', 'Actions']}
          colCount={6}
          empty={
            !loading && filteredItems.length === 0 ? (
              <EmptyState
                icon={Newspaper}
                title="No matching articles found"
                subtitle="Try adjusting your filters"
              />
            ) : undefined
          }
        >
          {loading ? (
            <SkeletonRows rows={6} cols={6} />
          ) : (
            filteredItems.map((a) => {
              const catColor = CATEGORY_COLORS[a.category] || C.blue;
              return (
                <AdminTr key={a.id} onClick={() => navigate(`/bossman/articles/${a.id}`)}>
                  <AdminTd>
                    <div className="flex items-center gap-3">
                      <div
                        className="w-10 h-10 rounded-xl overflow-hidden flex-shrink-0 flex items-center justify-center"
                        style={{ background: `${a.accent}20`, border: `1px solid ${a.accent}40` }}
                      >
                        {preview(a.image) ? (
                          <img
                            src={preview(a.image)}
                            onError={onPreviewError}
                            alt=""
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <Newspaper size={15} style={{ color: a.accent }} />
                        )}
                      </div>
                      <div className="min-w-[200px]">
                        <p
                          className="font-semibold text-[#0b1a33] text-sm leading-snug line-clamp-2"
                          title={a.title}
                        >
                          {a.title}
                        </p>
                        <p
                          className="text-xs mt-0.5 truncate max-w-[210px] min-[1440px]:max-w-[260px]"
                          style={{ color: C.textMuted }}
                        >
                          {a.excerpt}
                        </p>
                      </div>
                    </div>
                  </AdminTd>
                  <AdminTd>
                    <span
                      className="inline-block whitespace-nowrap text-xs font-medium px-2.5 py-1 rounded-lg"
                      style={{
                        background: `${catColor}15`,
                        border: `1px solid ${catColor}30`,
                        color: catColor,
                      }}
                    >
                      {a.category}
                    </span>
                  </AdminTd>
                  <AdminTd>
                    <div className="flex items-center gap-2">
                      {preview(a.author_img) && (
                        <img
                          src={preview(a.author_img)}
                          onError={onPreviewError}
                          alt=""
                          className="hidden min-[1440px]:block w-6 h-6 rounded-full object-cover flex-shrink-0"
                        />
                      )}
                      <span
                        className="text-xs truncate max-w-[130px]"
                        style={{ color: C.textSoft }}
                        title={a.author_name}
                      >
                        {a.author_name}
                      </span>
                    </div>
                  </AdminTd>
                  <AdminTd>
                    {(() => {
                      const scoreVal = getSeoScore(a);
                      const color = scoreVal >= 80 ? C.green : scoreVal >= 40 ? C.amber : C.red;
                      const label =
                        scoreVal === 100
                          ? 'Perfect'
                          : scoreVal >= 80
                            ? 'Good'
                            : scoreVal >= 40
                              ? 'Needs Fix'
                              : 'Poor';
                      return (
                        <div className="flex items-center gap-1.5 whitespace-nowrap" title={label}>
                          <span
                            className="w-2 h-2 rounded-full flex-shrink-0"
                            style={{ background: color }}
                          />
                          <span className="text-xs font-semibold" style={{ color }}>
                            {scoreVal}%<span className="hidden min-[1440px]:inline"> {label}</span>
                          </span>
                        </div>
                      );
                    })()}
                  </AdminTd>
                  <AdminTd>
                    <StatusBadge status={a.is_active ? 'published' : 'draft'} />
                  </AdminTd>
                  <AdminTd right>
                    <div className="flex items-center justify-end gap-0.5">
                      <IconBtn
                        icon={Edit}
                        onClick={() => navigate(`/bossman/articles/${a.id}`)}
                        title="Edit"
                        accent={C.blue}
                      />
                      <IconBtn
                        icon={Eye}
                        onClick={() => window.open(`/articles/${a.slug}`, '_blank')}
                        title="View live"
                        accent={C.green}
                      />
                      <DangerIconBtn icon={Trash2} onClick={() => handleDelete(a.id, a.title)} />
                    </div>
                  </AdminTd>
                </AdminTr>
              );
            })
          )}
        </AdminTable>
      </AdminPage>
      {dialog && <AdminDialog state={dialog} />}
    </>
  );
}
