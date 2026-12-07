import { useState, useEffect } from 'react';
import {
  Quote,
  Plus,
  Trash2,
  Save,
  Star,
  Eye,
  EyeOff,
  ChevronDown,
  ChevronUp,
  ArrowUp,
  ArrowDown,
} from 'lucide-react';
import {
  AdminPage,
  AdminPageHeader,
  AdminCard,
  C,
  authHeader,
  jsonHeader,
  PrimaryBtn,
  GhostBtn,
  DangerIconBtn,
  IconBtn,
  Toast,
  inputCls,
  inputStyle,
  inputFocus,
  inputBlur,
  Field,
} from './_adminUI';
import { RepeaterImageInput } from './editorParts';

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

const ACCENTS = [
  '#1a56c0',
  '#7e22ce',
  '#047857',
  '#b45309',
  '#be123c',
  '#06B6D4',
  '#6d28d9',
  '#be185d',
];

function StarRating({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((s) => (
        <button
          key={s}
          type="button"
          onClick={() => onChange(s)}
          onMouseEnter={() => setHover(s)}
          onMouseLeave={() => setHover(0)}
          className="p-0.5 transition-transform hover:scale-110"
        >
          <Star
            size={16}
            fill={(hover || value) >= s ? C.amber : 'transparent'}
            style={{ color: (hover || value) >= s ? C.amber : C.textMuted }}
          />
        </button>
      ))}
    </div>
  );
}

function TestimonialRow({
  t,
  index,
  total,
  onSave,
  onDelete,
  onToggle,
  onMove,
}: {
  t: Testimonial;
  index: number;
  total: number;
  onSave: (data: Testimonial) => Promise<void>;
  onDelete: () => void;
  onToggle: () => void;
  onMove: (dir: -1 | 1) => void;
}) {
  const [open, setOpen] = useState(t.id === 'new');
  const [form, setForm] = useState<Testimonial>(t);
  const [saving, setSaving] = useState(false);
  const set = (k: keyof Testimonial, v: any) => setForm((f) => ({ ...f, [k]: v }));

  const save = async () => {
    setSaving(true);
    await onSave(form);
    setSaving(false);
    setOpen(false);
  };

  return (
    <div
      className="rounded-xl overflow-hidden"
      style={{ background: 'rgba(26,60,120,0.04)', border: `1px solid ${C.border}` }}
    >
      {/* Row header */}
      <div
        role="button"
        tabIndex={0}
        aria-expanded={open}
        className="flex items-center gap-3 px-4 py-3 cursor-pointer hover:bg-[#1a3c78]/[0.045] transition-colors select-none"
        onClick={() => setOpen((o) => !o)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setOpen((o) => !o);
          }
        }}
      >
        {/* Avatar / Initial */}
        {t.avatar ? (
          <img
            src={t.avatar.startsWith('/') ? `${window.location.origin}${t.avatar}` : t.avatar}
            alt=""
            className="w-8 h-8 rounded-full object-cover flex-shrink-0"
            onError={(e) => {
              (e.target as HTMLImageElement).style.opacity = '0';
            }}
          />
        ) : (
          <div
            className="w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center text-sm font-bold"
            style={{ background: `${t.accent}22`, color: t.accent }}
          >
            {t.author?.[0]?.toUpperCase() || '?'}
          </div>
        )}

        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-[#0b1a33]">
            {t.author || <em style={{ color: C.textMuted, fontStyle: 'italic' }}>Unnamed</em>}
          </p>
          <p className="text-xs" style={{ color: C.textMuted }}>
            {[t.role, t.company].filter(Boolean).join(' @ ')}
          </p>
        </div>

        {/* Stars */}
        <div className="hidden sm:flex gap-0.5">
          {[1, 2, 3, 4, 5].map((s) => (
            <Star
              key={s}
              size={11}
              fill={t.rating >= s ? C.amber : 'transparent'}
              style={{ color: t.rating >= s ? C.amber : C.textMuted }}
            />
          ))}
        </div>

        {/* Status pill */}
        <span
          className="text-[0.6rem] font-bold px-2 py-0.5 rounded-full hidden sm:inline-flex"
          style={{
            background: t.is_active ? 'rgba(16,185,129,0.15)' : 'rgba(26,60,120,0.08)',
            color: t.is_active ? C.green : C.textMuted,
          }}
        >
          {t.is_active ? 'Active' : 'Hidden'}
        </span>

        {/* Controls */}
        {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- propagation guard only; real buttons inside handle all interaction */}
        <div
          className="flex items-center gap-0.5 flex-shrink-0"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            title="Move up"
            disabled={index === 0}
            onClick={() => onMove(-1)}
            className="w-8 h-8 flex items-center justify-center rounded-lg transition-all disabled:opacity-30"
            style={{ color: C.textMuted }}
          >
            <ArrowUp size={13} />
          </button>
          <button
            type="button"
            title="Move down"
            disabled={index === total - 1}
            onClick={() => onMove(1)}
            className="w-8 h-8 flex items-center justify-center rounded-lg transition-all disabled:opacity-30"
            style={{ color: C.textMuted }}
          >
            <ArrowDown size={13} />
          </button>
          <IconBtn
            icon={t.is_active ? EyeOff : Eye}
            title={t.is_active ? 'Hide' : 'Show'}
            onClick={onToggle}
            accent={C.textMuted}
          />
          <DangerIconBtn icon={Trash2} onClick={onDelete} />
        </div>

        <ChevronDown
          size={14}
          style={{
            color: C.textMuted,
            transform: open ? 'rotate(180deg)' : '',
            transition: 'transform 0.2s',
            flexShrink: 0,
          }}
        />
      </div>

      {/* Expanded editor */}
      {open && (
        <div className="px-4 pb-4 pt-1 space-y-4 border-t" style={{ borderColor: C.border }}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3">
            <Field label="Author Name">
              <input
                type="text"
                value={form.author}
                onChange={(e) => set('author', e.target.value)}
                placeholder="Tommy Lu"
                className={inputCls}
                style={inputStyle}
                onFocus={inputFocus}
                onBlur={inputBlur}
              />
            </Field>
            <Field label="Role / Title">
              <input
                type="text"
                value={form.role}
                onChange={(e) => set('role', e.target.value)}
                placeholder="Founder & CEO"
                className={inputCls}
                style={inputStyle}
                onFocus={inputFocus}
                onBlur={inputBlur}
              />
            </Field>
            <Field label="Company">
              <input
                type="text"
                value={form.company}
                onChange={(e) => set('company', e.target.value)}
                placeholder="GoodGenes"
                className={inputCls}
                style={inputStyle}
                onFocus={inputFocus}
                onBlur={inputBlur}
              />
            </Field>
            <Field label="Accent Colour">
              <div className="flex items-center gap-2 flex-wrap">
                <input
                  type="color"
                  value={form.accent}
                  onChange={(e) => set('accent', e.target.value)}
                  className="w-10 h-9 rounded-lg cursor-pointer border-0 p-0.5"
                  style={{ background: 'rgba(26,60,120,0.064)', border: 'none' }}
                />
                {ACCENTS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => set('accent', c)}
                    className="w-5 h-5 rounded-full border-2 transition-all hover:scale-110"
                    style={{
                      background: c,
                      borderColor: form.accent === c ? 'white' : 'transparent',
                    }}
                  />
                ))}
              </div>
            </Field>
          </div>

          <Field label="Avatar Photo">
            <RepeaterImageInput value={form.avatar} onChange={(v) => set('avatar', v)} />
          </Field>

          <Field label="Testimonial Body">
            <textarea
              value={form.body}
              onChange={(e) => set('body', e.target.value)}
              rows={4}
              placeholder="Write what the client said…"
              className={`${inputCls} resize-y`}
              style={{ ...inputStyle, minHeight: 100 }}
              onFocus={inputFocus}
              onBlur={inputBlur}
            />
          </Field>

          <div className="flex items-center gap-6 flex-wrap">
            <Field label="Rating">
              <StarRating value={form.rating} onChange={(v) => set('rating', v)} />
            </Field>
            <Field label="Visibility">
              <button
                type="button"
                onClick={() => set('is_active', !form.is_active)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
                style={{
                  background: form.is_active ? 'rgba(16,185,129,0.15)' : 'rgba(26,60,120,0.08)',
                  color: form.is_active ? C.green : C.textMuted,
                  border: `1px solid ${form.is_active ? C.green + '60' : C.border}`,
                }}
              >
                {form.is_active ? <Eye size={12} /> : <EyeOff size={12} />}
                {form.is_active ? 'Visible on site' : 'Hidden'}
              </button>
            </Field>
          </div>

          <div className="flex gap-2 pt-2">
            <PrimaryBtn icon={Save} onClick={save} disabled={saving}>
              {saving ? 'Saving…' : 'Save'}
            </PrimaryBtn>
            <GhostBtn
              onClick={() => {
                setForm(t);
                setOpen(false);
              }}
            >
              Cancel
            </GhostBtn>
          </div>
        </div>
      )}
    </div>
  );
}

export function AdminTestimonials() {
  const [items, setItems] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const showMsg = (type: 'success' | 'error', text: string) => {
    setMsg({ type, text });
    setTimeout(() => setMsg(null), 3000);
  };

  const load = async () => {
    setLoading(true);
    try {
      const r = await fetch('/api/bossman/testimonials', { headers: authHeader() });
      if (r.ok) setItems(await r.json());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const save = async (t: Testimonial) => {
    const isNew = !t.id || t.id === 'new';
    const url = isNew ? '/api/bossman/testimonials' : `/api/bossman/testimonials/${t.id}`;
    const method = isNew ? 'POST' : 'PUT';
    const r = await fetch(url, { method, headers: jsonHeader(), body: JSON.stringify(t) });
    if (r.ok) {
      showMsg('success', 'Testimonial saved');
      load();
    } else showMsg('error', 'Save failed');
  };

  const del = async (id: string) => {
    if (!confirm('Delete this testimonial?')) return;
    const r = await fetch(`/api/bossman/testimonials/${id}`, {
      method: 'DELETE',
      headers: authHeader(),
    });
    if (r.ok) {
      showMsg('success', 'Deleted');
      load();
    } else showMsg('error', 'Delete failed');
  };

  const toggle = async (t: Testimonial) => {
    await fetch(`/api/bossman/testimonials/${t.id}`, {
      method: 'PUT',
      headers: jsonHeader(),
      body: JSON.stringify({ ...t, is_active: !t.is_active }),
    });
    load();
  };

  const move = async (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= items.length) return;
    const next = [...items];
    [next[i], next[j]] = [next[j], next[i]];
    const updates = [
      { ...next[i], order_index: i },
      { ...next[j], order_index: j },
    ];
    await Promise.all(
      updates.map((u) =>
        fetch(`/api/bossman/testimonials/${u.id}`, {
          method: 'PUT',
          headers: jsonHeader(),
          body: JSON.stringify(u),
        }),
      ),
    );
    load();
  };

  const addNew = () => {
    const maxOrder = items.reduce((m, t) => Math.max(m, t.order_index), -1);
    const tempItem: Testimonial = { id: 'new', ...BLANK, order_index: maxOrder + 1 };
    setItems((prev) => [tempItem, ...prev]);
  };

  return (
    <AdminPage>
      <AdminPageHeader
        icon={Quote}
        title="Testimonials"
        subtitle={`${items.filter((t) => t.is_active).length} active · ${items.length} total · displayed on homepage`}
        accent={C.purple}
        actions={
          <PrimaryBtn icon={Plus} onClick={addNew}>
            Add Testimonial
          </PrimaryBtn>
        }
      />

      {loading ? (
        <AdminCard>
          <div className="space-y-3">
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className="h-14 rounded-xl animate-pulse"
                style={{ background: 'rgba(26,60,120,0.064)' }}
              />
            ))}
          </div>
        </AdminCard>
      ) : items.length === 0 ? (
        <AdminCard>
          <div className="text-center py-12 space-y-4">
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto"
              style={{ background: `${C.purple}18`, border: `1px solid ${C.purple}28` }}
            >
              <Quote size={22} style={{ color: C.purple }} />
            </div>
            <p className="font-medium text-sm text-[#0b1a33]">No testimonials yet</p>
            <p className="text-xs" style={{ color: C.textMuted }}>
              Add your first client testimonial to display on the homepage.
            </p>
            <PrimaryBtn icon={Plus} onClick={addNew}>
              Add Testimonial
            </PrimaryBtn>
          </div>
        </AdminCard>
      ) : (
        <AdminCard>
          <div className="space-y-2">
            {items.map((t, i) => (
              <TestimonialRow
                key={t.id}
                t={t}
                index={i}
                total={items.length}
                onSave={save}
                onDelete={() => del(t.id)}
                onToggle={() => toggle(t)}
                onMove={(dir) => move(i, dir)}
              />
            ))}
          </div>
        </AdminCard>
      )}

      {msg && <Toast msg={msg} />}
    </AdminPage>
  );
}
