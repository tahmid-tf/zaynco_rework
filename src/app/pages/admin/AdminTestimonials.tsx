import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  Eye,
  EyeOff,
  MessageSquareQuote,
  Plus,
  Quote,
  RefreshCw,
  Save,
  Search,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import {
  AdminDialog,
  AdminPage,
  AdminPageHeader,
  C,
  Field,
  GhostBtn,
  PrimaryBtn,
  Toast,
  authHeader,
  inputBlur,
  inputCls,
  inputFocus,
  inputStyle,
  jsonHeader,
  onPreviewError,
  preview,
  useAdminDialog,
} from './_adminUI';
import { RepeaterImageInput } from './editorParts';

/*
 * /bossman/testimonials: client quotes shown in the homepage "Client Feedback" carousel.
 * Layout: summary stats, search and filters, a compact list on the left, and an editor on
 * the right with a live preview of the homepage card.
 */

interface Testimonial {
  id: string;
  author: string;
  role: string;
  company: string;
  avatar: string;
  body: string;
  rating: number;
  accent: string;
  is_active: boolean;
  order_index: number;
}

type Filter = 'all' | 'visible' | 'hidden';

const NEW_ID = 'new';
const PREVIEW_KEY = 'bossman_testimonial_preview';
const IDEAL_LENGTH = 280;

const BLANK: Omit<Testimonial, 'id'> = {
  author: '',
  role: '',
  company: '',
  avatar: '',
  body: '',
  rating: 5,
  accent: '#1a56c0',
  is_active: true,
  order_index: 0,
};

const EDITABLE = Object.keys(BLANK) as (keyof typeof BLANK)[];
const sameContent = (a: Testimonial, b: Testimonial) => EDITABLE.every((k) => a[k] === b[k]);

const byline = (t: Pick<Testimonial, 'role' | 'company'>) =>
  [t.role, t.company].filter(Boolean).join(' · ');

function Stars({ value, size = 12 }: { value: number; size?: number }) {
  return (
    <span className="inline-flex gap-0.5" aria-label={`${value} out of 5 stars`} role="img">
      {[1, 2, 3, 4, 5].map((s) => (
        <Star
          key={s}
          size={size}
          fill={value >= s ? C.amber : 'transparent'}
          style={{ color: value >= s ? C.amber : '#c3cddb' }}
          aria-hidden="true"
        />
      ))}
    </span>
  );
}

function StarPicker({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="flex items-center gap-1" role="radiogroup" aria-label="Rating">
      {[1, 2, 3, 4, 5].map((s) => (
        <button
          key={s}
          type="button"
          role="radio"
          aria-checked={value === s}
          aria-label={`${s} star${s > 1 ? 's' : ''}`}
          onClick={() => onChange(s)}
          onMouseEnter={() => setHover(s)}
          onMouseLeave={() => setHover(0)}
          className="p-0.5 rounded transition-transform hover:scale-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#1a56c0]"
        >
          <Star
            size={20}
            fill={(hover || value) >= s ? C.amber : 'transparent'}
            style={{ color: (hover || value) >= s ? C.amber : '#c3cddb' }}
          />
        </button>
      ))}
      <span className="ml-2 text-xs" style={{ color: C.textMuted }}>
        {value}/5
      </span>
    </div>
  );
}

function Avatar({ t, size = 40 }: { t: Pick<Testimonial, 'avatar' | 'author'>; size?: number }) {
  const [broken, setBroken] = useState(false);
  useEffect(() => setBroken(false), [t.avatar]);
  const src = preview(t.avatar);
  if (src && !broken) {
    return (
      <img
        src={src}
        alt=""
        width={size}
        height={size}
        className="rounded-full object-cover flex-shrink-0"
        style={{ width: size, height: size, border: `1px solid ${C.border}` }}
        onError={(e) => {
          onPreviewError(e);
          if (e.currentTarget.style.visibility === 'hidden') setBroken(true);
        }}
      />
    );
  }
  return (
    <span
      className="rounded-full flex-shrink-0 flex items-center justify-center font-semibold"
      style={{
        width: size,
        height: size,
        fontSize: size * 0.38,
        background: '#eef3fb',
        color: C.blue,
        border: `1px solid ${C.border}`,
      }}
      aria-hidden="true"
    >
      {t.author?.trim()?.[0]?.toUpperCase() || '?'}
    </span>
  );
}

/* The same card the homepage carousel shows, so edits can be checked before saving. */
function CardPreview({ t }: { t: Testimonial }) {
  return (
    <div
      className="rounded-lg p-5 flex flex-col justify-between gap-5"
      style={{
        background: '#fff',
        border: `1px solid ${C.border}`,
        boxShadow: '0 18px 36px -28px rgba(11,26,51,0.35)',
      }}
    >
      <div>
        {t.rating > 0 && (
          <div className="mb-3">
            <Stars value={t.rating} size={14} />
          </div>
        )}
        <p className="text-[0.92rem] leading-relaxed text-[#0b1a33] break-words">
          {t.body ? (
            `“${t.body}”`
          ) : (
            <span style={{ color: C.textMuted }}>The client’s words appear here.</span>
          )}
        </p>
      </div>
      <div className="flex items-center gap-3 pt-4" style={{ borderTop: `1px solid ${C.border}` }}>
        <Avatar t={t} />
        <div className="min-w-0">
          <p className="text-sm font-semibold text-[#0b1a33] truncate">
            {t.author || 'Client name'}
          </p>
          <p className="text-xs truncate" style={{ color: C.textMuted }}>
            {byline(t) || 'Role · Company'}
          </p>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div
      className="rounded-xl px-4 py-3.5"
      style={{ background: C.surface, border: `1px solid ${C.border}` }}
    >
      <p
        className="text-[0.68rem] font-semibold uppercase tracking-[0.12em]"
        style={{ color: C.textMuted }}
      >
        {label}
      </p>
      <p className="mt-1 text-2xl font-semibold text-[#0b1a33]">{value}</p>
      {hint && (
        <p className="text-[0.7rem]" style={{ color: C.textMuted }}>
          {hint}
        </p>
      )}
    </div>
  );
}

function RowIconBtn({
  icon: Icon,
  label,
  onClick,
  disabled,
  danger,
}: {
  icon: React.ElementType;
  label: string;
  onClick: () => void;
  disabled?: boolean;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      disabled={disabled}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors disabled:opacity-30 disabled:pointer-events-none ${
        danger
          ? 'text-[#6b7a90] hover:text-[#be123c] hover:bg-[#be123c]/[0.08]'
          : 'text-[#6b7a90] hover:text-[#1a56c0] hover:bg-[#1a56c0]/[0.08]'
      }`}
    >
      <Icon size={14} />
    </button>
  );
}

function TextInput({
  value,
  onChange,
  placeholder,
  id,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  id?: string;
}) {
  return (
    <input
      id={id}
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className={inputCls}
      style={inputStyle}
      onFocus={inputFocus}
      onBlur={inputBlur}
    />
  );
}

export function AdminTestimonials() {
  const [items, setItems] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [form, setForm] = useState<Testimonial | null>(null);
  const [saving, setSaving] = useState(false);
  const editorRef = useRef<HTMLDivElement>(null);
  // The preview can be folded away to give the form more room; the choice is remembered.
  const [showPreview, setShowPreview] = useState(
    () => localStorage.getItem(PREVIEW_KEY) !== 'hidden',
  );
  const togglePreview = () =>
    setShowPreview((v) => {
      localStorage.setItem(PREVIEW_KEY, v ? 'hidden' : 'shown');
      return !v;
    });
  const { dialog, showConfirm } = useAdminDialog();

  const showMsg = (type: 'success' | 'error', text: string) => {
    setMsg({ type, text });
    window.setTimeout(() => setMsg(null), 3000);
  };

  const load = async () => {
    setLoading(true);
    try {
      const r = await fetch('/api/bossman/testimonials', { headers: authHeader() });
      if (r.ok) {
        const data: Testimonial[] = await r.json();
        setItems([...data].sort((a, b) => (a.order_index ?? 0) - (b.order_index ?? 0)));
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  // Fit the editor into the visible space below its top edge, so Save never sits off-screen.
  // Its top moves while the page scrolls (until it sticks), so recompute on scroll and resize.
  const editorOpen = !!form;
  useEffect(() => {
    const el = editorRef.current;
    if (!el) return;
    const wide = window.matchMedia('(min-width: 1280px)');
    const scroller = el.closest('main') ?? window;
    let frame = 0;
    const fit = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        if (!wide.matches) {
          el.style.maxHeight = '';
          return;
        }
        const top = Math.max(el.getBoundingClientRect().top, 0);
        el.style.maxHeight = `${Math.max(window.innerHeight - top - 16, 320)}px`;
      });
    };
    fit();
    scroller.addEventListener('scroll', fit, { passive: true });
    window.addEventListener('resize', fit);
    wide.addEventListener('change', fit);
    return () => {
      cancelAnimationFrame(frame);
      scroller.removeEventListener('scroll', fit);
      window.removeEventListener('resize', fit);
      wide.removeEventListener('change', fit);
    };
  }, [editorOpen, loading]);

  const original = selectedId === NEW_ID ? null : (items.find((t) => t.id === selectedId) ?? null);
  const dirty =
    !!form &&
    (selectedId === NEW_ID
      ? !!(form.author || form.body || form.role || form.company || form.avatar)
      : !!original && !sameContent(form, original));

  const confirmDiscard = async () =>
    !dirty ||
    showConfirm(
      'Discard changes?',
      'You have unsaved edits to this testimonial. Leave without saving?',
      C.amber,
      'Discard',
    );

  const scrollToEditor = () => {
    if (window.matchMedia('(max-width: 1279px)').matches) {
      window.setTimeout(
        () => editorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }),
        50,
      );
    }
  };

  const select = async (t: Testimonial) => {
    if (t.id === selectedId) return;
    if (!(await confirmDiscard())) return;
    setSelectedId(t.id);
    setForm({ ...t });
    scrollToEditor();
  };

  const addNew = async () => {
    if (!(await confirmDiscard())) return;
    const maxOrder = items.reduce((m, t) => Math.max(m, t.order_index ?? 0), -1);
    setSelectedId(NEW_ID);
    setForm({ id: NEW_ID, ...BLANK, order_index: maxOrder + 1 });
    scrollToEditor();
  };

  const closeEditor = async () => {
    if (!(await confirmDiscard())) return;
    setSelectedId(null);
    setForm(null);
  };

  const set = <K extends keyof Testimonial>(k: K, v: Testimonial[K]) =>
    setForm((f) => (f ? { ...f, [k]: v } : f));

  const save = async () => {
    if (!form) return;
    if (!form.author.trim() || !form.body.trim()) {
      showMsg('error', 'Add the client’s name and their words before saving');
      return;
    }
    setSaving(true);
    const isNew = form.id === NEW_ID;
    const { id, ...rest } = form;
    const r = await fetch(isNew ? '/api/bossman/testimonials' : `/api/bossman/testimonials/${id}`, {
      method: isNew ? 'POST' : 'PUT',
      headers: jsonHeader(),
      body: JSON.stringify(isNew ? rest : form),
    }).catch(() => null);
    setSaving(false);
    if (!r?.ok) {
      showMsg('error', 'Save failed');
      return;
    }
    showMsg('success', isNew ? 'Testimonial added' : 'Testimonial saved');
    const saved = await r.json().catch(() => null);
    await load();
    if (isNew && saved?.id) {
      setSelectedId(String(saved.id));
      setForm({ ...form, id: String(saved.id) });
    } else if (isNew) {
      setSelectedId(null);
      setForm(null);
    } else {
      setForm({ ...form });
    }
  };

  const remove = async (t: Testimonial) => {
    const ok = await showConfirm(
      'Delete testimonial',
      `Delete the testimonial from ${t.author || 'this client'}? It will be removed from the homepage. This can’t be undone.`,
      C.red,
      'Delete',
    );
    if (!ok) return;
    const r = await fetch(`/api/bossman/testimonials/${t.id}`, {
      method: 'DELETE',
      headers: authHeader(),
    }).catch(() => null);
    if (!r?.ok) {
      showMsg('error', 'Delete failed');
      return;
    }
    showMsg('success', 'Testimonial deleted');
    if (selectedId === t.id) {
      setSelectedId(null);
      setForm(null);
    }
    load();
  };

  const toggle = async (t: Testimonial) => {
    const next = { ...t, is_active: !t.is_active };
    setItems((prev) => prev.map((i) => (i.id === t.id ? next : i)));
    if (selectedId === t.id) setForm((f) => (f ? { ...f, is_active: next.is_active } : f));
    const r = await fetch(`/api/bossman/testimonials/${t.id}`, {
      method: 'PUT',
      headers: jsonHeader(),
      body: JSON.stringify(next),
    }).catch(() => null);
    if (!r?.ok) {
      showMsg('error', 'Could not change visibility');
      load();
    } else {
      showMsg('success', next.is_active ? 'Now shown on the homepage' : 'Hidden from the homepage');
    }
  };

  const move = async (index: number, dir: -1 | 1) => {
    const j = index + dir;
    if (j < 0 || j >= items.length) return;
    const next = [...items];
    [next[index], next[j]] = [next[j], next[index]];
    const reindexed = next.map((t, i) => ({ ...t, order_index: i }));
    setItems(reindexed);
    // Keep the open editor's position in step, so a later save doesn't undo the move.
    setForm((f) => {
      const moved = f && reindexed.find((t) => t.id === f.id);
      return f && moved ? { ...f, order_index: moved.order_index } : f;
    });
    await Promise.all(
      [reindexed[index], reindexed[j]].map((u) =>
        fetch(`/api/bossman/testimonials/${u.id}`, {
          method: 'PUT',
          headers: jsonHeader(),
          body: JSON.stringify(u),
        }),
      ),
    ).catch(() => showMsg('error', 'Could not reorder'));
  };

  const visibleCount = items.filter((t) => t.is_active).length;
  const hiddenCount = items.length - visibleCount;
  const avgRating = items.length
    ? (items.reduce((sum, t) => sum + (t.rating || 0), 0) / items.length).toFixed(1)
    : '—';

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((t) => {
      if (filter === 'visible' && !t.is_active) return false;
      if (filter === 'hidden' && t.is_active) return false;
      if (!q) return true;
      return [t.author, t.role, t.company, t.body].some((v) => v?.toLowerCase().includes(q));
    });
  }, [items, query, filter]);

  const canReorder = !query.trim() && filter === 'all';
  const FILTERS: { id: Filter; label: string; count: number }[] = [
    { id: 'all', label: 'All', count: items.length },
    { id: 'visible', label: 'On homepage', count: visibleCount },
    { id: 'hidden', label: 'Hidden', count: hiddenCount },
  ];

  const bodyLength = form?.body.length ?? 0;

  return (
    <AdminPage>
      <AdminPageHeader
        icon={Quote}
        title="Testimonials"
        subtitle="Client quotes shown in the homepage “Client Feedback” carousel"
        accent={C.purple}
        actions={
          <>
            <button
              type="button"
              onClick={load}
              title="Refresh"
              aria-label="Refresh testimonials"
              className="w-10 h-10 rounded-xl flex items-center justify-center text-[#4b5a71] hover:text-[#1a56c0] hover:bg-[#1a56c0]/[0.08] transition-colors"
              style={{ border: `1px solid ${C.border}`, background: '#fff' }}
            >
              <RefreshCw size={15} className={loading ? 'animate-spin' : undefined} />
            </button>
            <PrimaryBtn icon={Plus} onClick={addNew}>
              Add testimonial
            </PrimaryBtn>
          </>
        }
      />

      {/* Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard label="Total" value={String(items.length)} />
        <StatCard label="On homepage" value={String(visibleCount)} hint="Shown in the carousel" />
        <StatCard label="Hidden" value={String(hiddenCount)} hint="Saved, not shown" />
        <StatCard label="Average rating" value={avgRating} hint="Out of 5" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_400px] gap-5 items-start">
        {/* List */}
        <section
          className="rounded-2xl overflow-hidden"
          style={{ background: C.surface, border: `1px solid ${C.border}` }}
          aria-label="Testimonials"
        >
          <div
            className="flex flex-wrap items-center gap-3 p-4"
            style={{ borderBottom: `1px solid ${C.border}` }}
          >
            <div className="relative flex-1 min-w-[220px]">
              <Search
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2"
                style={{ color: C.textMuted }}
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by name, company or quote…"
                aria-label="Search testimonials"
                className="w-full pl-9 pr-3 py-2 rounded-xl text-sm text-[#0b1a33] placeholder-[#9aa7ba] bg-white border border-[#dfe6ef] hover:border-[#a9c0e4] focus:outline-none focus:border-[#1a56c0] focus:ring-2 focus:ring-[#1a56c0]/15 transition-colors"
              />
            </div>
            <div
              className="flex p-1 rounded-xl gap-1"
              style={{ background: C.bg, border: `1px solid ${C.border}` }}
              role="group"
              aria-label="Filter testimonials"
            >
              {FILTERS.map((f) => {
                const active = filter === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setFilter(f.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                      active ? 'text-white' : 'text-[#4b5a71] hover:text-[#0b1a33]'
                    }`}
                    style={
                      active
                        ? {
                            background:
                              'linear-gradient(120deg, #0a3f8f 0%, #1a56c0 55%, #1f68dc 100%)',
                          }
                        : undefined
                    }
                  >
                    {f.label}{' '}
                    <span className={active ? 'opacity-80' : 'opacity-60'}>{f.count}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {loading && !items.length ? (
            <div className="p-4 space-y-3">
              {[...Array(4)].map((_, i) => (
                <div
                  key={i}
                  className="h-20 rounded-xl animate-pulse"
                  style={{ background: C.bg }}
                />
              ))}
            </div>
          ) : !items.length ? (
            <div className="text-center px-6 py-14">
              <span
                className="w-12 h-12 rounded-full mx-auto flex items-center justify-center"
                style={{ background: '#eef3fb', color: C.blue }}
              >
                <MessageSquareQuote size={20} aria-hidden="true" />
              </span>
              <p className="mt-3 text-sm font-semibold text-[#0b1a33]">No testimonials yet</p>
              <p className="mt-1 text-xs" style={{ color: C.textMuted }}>
                Add your first client quote to show it on the homepage.
              </p>
              <div className="mt-4 inline-flex">
                <PrimaryBtn icon={Plus} onClick={addNew}>
                  Add testimonial
                </PrimaryBtn>
              </div>
            </div>
          ) : !filtered.length ? (
            <p className="px-6 py-12 text-center text-sm" style={{ color: C.textMuted }}>
              No testimonials match your search.
            </p>
          ) : (
            <>
              <ul role="list">
                {filtered.map((t) => {
                  const index = items.findIndex((i) => i.id === t.id);
                  const selected = selectedId === t.id;
                  return (
                    <li
                      key={t.id}
                      className="relative"
                      style={{ borderBottom: `1px solid ${C.border}` }}
                    >
                      {selected && (
                        <span
                          className="absolute left-0 top-0 bottom-0 w-[3px]"
                          style={{ background: C.blue }}
                          aria-hidden="true"
                        />
                      )}
                      <div
                        className={`flex gap-3 px-4 py-4 transition-colors ${
                          selected ? 'bg-[#1a56c0]/[0.045]' : 'hover:bg-[#f5f8fc]'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => select(t)}
                          aria-current={selected ? 'true' : undefined}
                          className="flex-1 min-w-0 flex gap-3 text-left rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1a56c0]"
                        >
                          <span
                            className="hidden sm:flex w-6 pt-2.5 justify-center text-xs font-semibold tabular-nums"
                            style={{ color: C.textMuted }}
                          >
                            {index + 1}
                          </span>
                          <Avatar t={t} />
                          <span className="flex-1 min-w-0">
                            <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                              <span className="text-sm font-semibold text-[#0b1a33] truncate">
                                {t.author || 'Unnamed'}
                              </span>
                              <span
                                className="text-[0.62rem] font-bold uppercase tracking-[0.08em] px-2 py-0.5 rounded-full"
                                style={
                                  t.is_active
                                    ? { background: '#ecfdf5', color: '#047857' }
                                    : { background: '#f1f4f8', color: C.textMuted }
                                }
                              >
                                {t.is_active ? 'Live' : 'Hidden'}
                              </span>
                            </span>
                            <span className="block text-xs truncate" style={{ color: C.textMuted }}>
                              {byline(t) || '—'}
                            </span>
                            <span className="mt-1.5 flex items-center gap-2">
                              <Stars value={t.rating} size={11} />
                            </span>
                            {t.body && (
                              <span className="mt-1.5 block text-[0.8rem] leading-snug text-[#4b5a71] line-clamp-2">
                                “{t.body}”
                              </span>
                            )}
                          </span>
                        </button>
                        <div className="flex flex-col sm:flex-row items-center gap-0.5 flex-shrink-0 self-start">
                          <RowIconBtn
                            icon={ArrowUp}
                            label="Move up"
                            onClick={() => move(index, -1)}
                            disabled={!canReorder || index === 0}
                          />
                          <RowIconBtn
                            icon={ArrowDown}
                            label="Move down"
                            onClick={() => move(index, 1)}
                            disabled={!canReorder || index === items.length - 1}
                          />
                          <RowIconBtn
                            icon={t.is_active ? EyeOff : Eye}
                            label={t.is_active ? 'Hide from homepage' : 'Show on homepage'}
                            onClick={() => toggle(t)}
                          />
                          <RowIconBtn
                            icon={Trash2}
                            label="Delete"
                            onClick={() => remove(t)}
                            danger
                          />
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
              <p className="px-4 py-3 text-[0.72rem]" style={{ color: C.textMuted }}>
                {canReorder
                  ? 'The homepage shows testimonials in this order. Use the arrows to reorder.'
                  : 'Clear the search and filter to reorder.'}
              </p>
            </>
          )}
        </section>

        {/* Editor */}
        <aside
          ref={editorRef}
          // On wide screens the editor is sized to the space left on screen (see the effect
          // above): its header and buttons stay put and only the form scrolls.
          className="xl:sticky xl:top-4 xl:flex xl:flex-col rounded-2xl overflow-hidden scroll-mt-4"
          style={{ background: C.surface, border: `1px solid ${C.border}` }}
          aria-label="Testimonial editor"
        >
          {!form ? (
            <div className="px-6 py-14 text-center">
              <span
                className="w-12 h-12 rounded-full mx-auto flex items-center justify-center"
                style={{ background: '#eef3fb', color: C.blue }}
              >
                <Quote size={20} aria-hidden="true" />
              </span>
              <p className="mt-3 text-sm font-semibold text-[#0b1a33]">Select a testimonial</p>
              <p className="mt-1 text-xs" style={{ color: C.textMuted }}>
                Choose one from the list to edit it, or add a new one.
              </p>
            </div>
          ) : (
            <>
              <div
                className="flex flex-shrink-0 items-center justify-between gap-3 px-5 py-4"
                style={{ borderBottom: `1px solid ${C.border}` }}
              >
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-[#0b1a33]">
                    {selectedId === NEW_ID ? 'New testimonial' : 'Edit testimonial'}
                  </h3>
                  <p className="text-[0.72rem]" style={{ color: dirty ? C.amber : C.textMuted }}>
                    {dirty ? 'Unsaved changes' : 'All changes saved'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={closeEditor}
                  aria-label="Close editor"
                  className="w-8 h-8 rounded-full flex items-center justify-center text-[#6b7a90] hover:text-[#0b1a33] hover:bg-[#1a3c78]/[0.08] transition-colors"
                >
                  <X size={16} />
                </button>
              </div>

              <div
                className="p-5 space-y-5 xl:flex-1 xl:min-h-0 xl:overflow-y-auto overscroll-contain"
                style={{ scrollbarWidth: 'thin' }}
              >
                <div>
                  <button
                    type="button"
                    onClick={togglePreview}
                    aria-expanded={showPreview}
                    className="mb-2 flex w-full items-center justify-between gap-2 text-[0.68rem] font-semibold uppercase tracking-[0.12em] rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#1a56c0]"
                    style={{ color: C.textMuted }}
                  >
                    Homepage preview
                    <span className="flex items-center gap-1 normal-case tracking-normal text-[0.72rem] font-medium text-[#1a56c0]">
                      {showPreview ? 'Hide' : 'Show'}
                      <ChevronDown
                        size={14}
                        aria-hidden="true"
                        className={`transition-transform ${showPreview ? 'rotate-180' : ''}`}
                      />
                    </span>
                  </button>
                  {showPreview && <CardPreview t={form} />}
                </div>

                <Field label="Client’s words">
                  <textarea
                    value={form.body}
                    onChange={(e) => set('body', e.target.value)}
                    rows={5}
                    placeholder="What the client said about working with Zaynco…"
                    className={`${inputCls} resize-y`}
                    style={{ ...inputStyle, minHeight: 120 }}
                    onFocus={inputFocus}
                    onBlur={inputBlur}
                  />
                  <p
                    className="mt-1.5 text-[0.68rem] flex justify-between gap-2"
                    style={{ color: bodyLength > IDEAL_LENGTH ? C.amber : C.textMuted }}
                  >
                    <span>
                      Short quotes read best; about {IDEAL_LENGTH} characters fits the card.
                    </span>
                    <span className="tabular-nums">{bodyLength}</span>
                  </p>
                </Field>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="sm:col-span-2">
                    <Field label="Client name">
                      <TextInput
                        value={form.author}
                        onChange={(v) => set('author', v)}
                        placeholder="Tommy Lu"
                      />
                    </Field>
                  </div>
                  <Field label="Role">
                    <TextInput
                      value={form.role}
                      onChange={(v) => set('role', v)}
                      placeholder="Founder & CEO"
                    />
                  </Field>
                  <Field label="Company">
                    <TextInput
                      value={form.company}
                      onChange={(v) => set('company', v)}
                      placeholder="GoodGenes"
                    />
                  </Field>
                </div>

                <Field
                  label="Photo"
                  hint="Optional. Without a photo the card shows the client’s initial."
                >
                  <RepeaterImageInput value={form.avatar} onChange={(v) => set('avatar', v)} />
                </Field>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Field label="Rating">
                    <StarPicker value={form.rating} onChange={(v) => set('rating', v)} />
                  </Field>
                  <Field label="Visibility">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={form.is_active}
                      onClick={() => set('is_active', !form.is_active)}
                      className="flex items-center gap-2.5 text-sm font-medium text-[#0b1a33]"
                    >
                      <span
                        className="relative w-10 h-6 rounded-full transition-colors"
                        style={{ background: form.is_active ? C.blue : '#c3cddb' }}
                      >
                        <span
                          className="absolute top-1 w-4 h-4 rounded-full bg-white shadow transition-all"
                          style={{ left: form.is_active ? 20 : 4 }}
                        />
                      </span>
                      {form.is_active ? 'On homepage' : 'Hidden'}
                    </button>
                  </Field>
                </div>
              </div>

              <div
                className="flex flex-shrink-0 flex-wrap items-center gap-2 px-5 py-4"
                style={{ borderTop: `1px solid ${C.border}`, background: C.bg }}
              >
                <PrimaryBtn icon={Save} onClick={save} disabled={saving || !dirty}>
                  {saving ? 'Saving…' : selectedId === NEW_ID ? 'Add testimonial' : 'Save changes'}
                </PrimaryBtn>
                <GhostBtn onClick={closeEditor}>Cancel</GhostBtn>
                {selectedId !== NEW_ID && original && (
                  <button
                    type="button"
                    onClick={() => remove(original)}
                    className="ml-auto flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-[#be123c] hover:bg-[#be123c]/[0.08] transition-colors"
                  >
                    <Trash2 size={14} aria-hidden="true" /> Delete
                  </button>
                )}
              </div>
            </>
          )}
        </aside>
      </div>

      {msg && <Toast msg={msg} />}
      {dialog && <AdminDialog state={dialog} />}
    </AdminPage>
  );
}
