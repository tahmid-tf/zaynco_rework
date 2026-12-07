import { useState, useEffect, useRef } from 'react';
import {
  Layers,
  Save,
  ArrowLeft,
  Eye,
  Plus,
  Trash2,
  GripVertical,
  Upload,
  ImageIcon,
  Library,
} from 'lucide-react';
import { useParams, useNavigate } from 'react-router';
import {
  AdminPage,
  AdminPageHeader,
  AdminCard,
  AdminCardHeader,
  PrimaryBtn,
  GhostBtn,
  DangerIconBtn,
  Toast,
  Field,
  Toggle,
  C,
  authHeader,
  jsonHeader,
  inputCls,
  inputStyle,
  inputFocus,
  inputBlur,
  preview,
} from './_adminUI';
import { MediaLibraryPicker } from './AdminMedia';
import { SeoTab } from './SeoTab';
import { Repeater } from './editorParts';

const CATEGORIES = ['Development', 'Marketing', 'Design', 'Technology'];
const ALL_SLUGS = [
  'web-development',
  'mobile-apps',
  'digital-marketing',
  'ux-design',
  'iot-solutions',
  'branding',
  'dpp',
  'offshore-staff-augmentation',
  'staff-augmentation',
];

// ── Small inline helpers ──────────────────────────────────────────────────────

function TI({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <input
      type="text"
      value={value || ''}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className={inputCls}
      style={inputStyle}
      onFocus={inputFocus}
      onBlur={inputBlur}
    />
  );
}

function TA({
  value,
  onChange,
  placeholder,
  rows = 3,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  rows?: number;
}) {
  return (
    <textarea
      value={value || ''}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      rows={rows}
      className={`${inputCls} resize-y`}
      style={{ ...inputStyle, minHeight: `${rows * 28}px` }}
      onFocus={inputFocus}
      onBlur={inputBlur}
    />
  );
}

// Editable string-list (features, technologies, outcomes)
function StringListEditor({
  items,
  onChange,
  placeholder,
}: {
  items: string[];
  onChange: (v: string[]) => void;
  placeholder?: string;
}) {
  const arr = Array.isArray(items) ? items : [];
  const update = (i: number, v: string) => onChange(arr.map((x, idx) => (idx === i ? v : x)));
  const add = () => onChange([...arr, '']);
  const remove = (i: number) => onChange(arr.filter((_, idx) => idx !== i));

  return (
    <div className="space-y-2">
      {arr.map((item, i) => (
        <div key={i} className="flex items-center gap-2">
          <GripVertical size={13} style={{ color: C.textMuted, flexShrink: 0 }} />
          <input
            type="text"
            value={item}
            onChange={(e) => update(i, e.target.value)}
            placeholder={placeholder || 'Item…'}
            className="flex-1 px-3 py-2 rounded-xl text-sm text-[#0b1a33] focus:outline-none transition-all"
            style={{ background: 'rgba(26,60,120,0.064)', border: `1px solid ${C.border}` }}
            onFocus={(e) => (e.target.style.borderColor = 'rgba(26,86,192,0.5)')}
            onBlur={(e) => (e.target.style.borderColor = C.border)}
          />
          <DangerIconBtn icon={Trash2} onClick={() => remove(i)} />
        </div>
      ))}
      <button
        onClick={add}
        className="flex items-center gap-2 text-xs font-medium px-3 py-2 rounded-lg transition-all hover:text-[#0b1a33]"
        style={{
          background: 'rgba(26,60,120,0.064)',
          border: `1px solid ${C.border}`,
          color: C.textMuted,
        }}
      >
        <Plus size={12} /> Add item
      </button>
    </div>
  );
}

interface TechListItem {
  name: string;
  logo: string | null;
}

function TechStackListEditor({
  items,
  onChange,
  placeholder,
}: {
  items: Array<string | TechListItem>;
  onChange: (v: Array<TechListItem>) => void;
  placeholder?: string;
}) {
  const [pickerIndex, setPickerIndex] = useState<number | null>(null);

  const arr: TechListItem[] = (Array.isArray(items) ? items : []).map((item: any) => {
    if (typeof item === 'string') {
      return { name: item, logo: null };
    }
    return { name: item?.name || '', logo: item?.logo || null };
  });

  const update = (i: number, patch: Partial<TechListItem>) => {
    onChange(arr.map((x, idx) => (idx === i ? { ...x, ...patch } : x)));
  };

  const add = () => onChange([...arr, { name: '', logo: null }]);
  const remove = (i: number) => onChange(arr.filter((_, idx) => idx !== i));

  return (
    <div className="space-y-3">
      {arr.map((item, i) => (
        <div key={i} className="flex items-center gap-2">
          <GripVertical size={13} style={{ color: C.textMuted, flexShrink: 0 }} />

          <button
            type="button"
            onClick={() => setPickerIndex(i)}
            className="w-10 h-10 rounded-lg flex items-center justify-center overflow-hidden transition-all hover:opacity-80 flex-shrink-0"
            style={{ background: 'rgba(26,60,120,0.064)', border: `1px solid ${C.border}` }}
            title="Pick Logo"
          >
            {item.logo ? (
              <img
                src={item.logo}
                alt=""
                className="w-full h-full object-contain"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.opacity = '0';
                }}
              />
            ) : (
              <ImageIcon size={14} style={{ color: C.textMuted }} />
            )}
          </button>

          <input
            type="text"
            value={item.name}
            onChange={(e) => update(i, { name: e.target.value })}
            placeholder={placeholder || 'Technology Name…'}
            className="flex-1 px-3 py-2 rounded-xl text-sm text-[#0b1a33] focus:outline-none transition-all"
            style={{ background: 'rgba(26,60,120,0.064)', border: `1px solid ${C.border}` }}
            onFocus={(e) => (e.target.style.borderColor = 'rgba(26,86,192,0.5)')}
            onBlur={(e) => (e.target.style.borderColor = C.border)}
          />

          <DangerIconBtn icon={Trash2} onClick={() => remove(i)} />
        </div>
      ))}

      <button
        type="button"
        onClick={add}
        className="flex items-center gap-2 text-xs font-medium px-3 py-2 rounded-lg transition-all hover:text-[#0b1a33]"
        style={{
          background: 'rgba(26,60,120,0.064)',
          border: `1px solid ${C.border}`,
          color: C.textMuted,
        }}
      >
        <Plus size={12} /> Add Technology
      </button>

      {pickerIndex !== null && (
        <MediaLibraryPicker
          onClose={() => setPickerIndex(null)}
          onSelect={(url, item) => {
            const relUrl = url.replace(window.location.origin, '');
            update(pickerIndex, { logo: item?.url || relUrl || url });
            setPickerIndex(null);
          }}
        />
      )}
    </div>
  );
}

// Process steps editor: { title, desc }[]
function ProcessEditor({
  steps,
  onChange,
}: {
  steps: Array<{ title: string; desc: string }>;
  onChange: (v: any[]) => void;
}) {
  const arr = Array.isArray(steps) ? steps : [];
  const update = (i: number, k: string, v: string) =>
    onChange(arr.map((s, idx) => (idx === i ? { ...s, [k]: v } : s)));
  const add = () => onChange([...arr, { title: '', desc: '' }]);
  const remove = (i: number) => onChange(arr.filter((_, idx) => idx !== i));

  return (
    <div className="space-y-3">
      {arr.map((step, i) => (
        <div
          key={i}
          className="rounded-xl p-4"
          style={{ background: 'rgba(26,60,120,0.04)', border: `1px solid ${C.border}` }}
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <div
                className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold font-mono"
                style={{ background: 'rgba(26,86,192,0.15)', color: C.blue }}
              >
                {String(i + 1).padStart(2, '0')}
              </div>
              <span className="text-xs" style={{ color: C.textMuted }}>
                Step {i + 1}
              </span>
            </div>
            <DangerIconBtn icon={Trash2} onClick={() => remove(i)} />
          </div>
          <div className="space-y-2">
            <input
              type="text"
              value={step.title}
              onChange={(e) => update(i, 'title', e.target.value)}
              placeholder="Step title (e.g. Discovery)"
              className="w-full px-3 py-2 rounded-xl text-sm text-[#0b1a33] focus:outline-none transition-all font-semibold"
              style={{ background: 'rgba(26,60,120,0.064)', border: `1px solid ${C.border}` }}
              onFocus={(e) => (e.target.style.borderColor = 'rgba(26,86,192,0.5)')}
              onBlur={(e) => (e.target.style.borderColor = C.border)}
            />
            <textarea
              value={step.desc}
              onChange={(e) => update(i, 'desc', e.target.value)}
              placeholder="Step description…"
              rows={2}
              className="w-full px-3 py-2 rounded-xl text-sm focus:outline-none transition-all resize-y"
              style={{
                background: 'rgba(26,60,120,0.064)',
                border: `1px solid ${C.border}`,
                color: C.textSoft,
              }}
              onFocus={(e) => (e.target.style.borderColor = 'rgba(26,86,192,0.5)')}
              onBlur={(e) => (e.target.style.borderColor = C.border)}
            />
          </div>
        </div>
      ))}
      <button
        onClick={add}
        className="flex items-center gap-2 text-xs font-medium px-3 py-2 rounded-lg transition-all hover:text-[#0b1a33]"
        style={{
          background: 'rgba(26,60,120,0.064)',
          border: `1px solid ${C.border}`,
          color: C.textMuted,
        }}
      >
        <Plus size={12} /> Add Step
      </button>
    </div>
  );
}

// Related services multi-select
function RelatedSelector({
  value,
  onChange,
}: {
  value: string[];
  onChange: (v: string[]) => void;
}) {
  const arr = Array.isArray(value) ? value : [];
  const toggle = (slug: string) =>
    onChange(arr.includes(slug) ? arr.filter((s) => s !== slug) : [...arr, slug]);

  const LABELS: Record<string, string> = {
    'web-development': 'Web Dev',
    'mobile-apps': 'Mobile Apps',
    'digital-marketing': 'Digital Marketing',
    'ux-design': 'UX Design',
    'iot-solutions': 'IoT Solutions',
    branding: 'Branding',
    dpp: 'DPP',
    'offshore-staff-augmentation': 'Offshore Staff Aug',
    'staff-augmentation': 'Staff Aug',
  };

  return (
    <div className="flex flex-wrap gap-2">
      {ALL_SLUGS.map((slug) => {
        const active = arr.includes(slug);
        return (
          <button
            key={slug}
            onClick={() => toggle(slug)}
            className="text-xs font-medium px-3 py-1.5 rounded-lg transition-all"
            style={
              active
                ? {
                    background: 'rgba(26,86,192,0.2)',
                    border: '1px solid rgba(26,86,192,0.45)',
                    color: C.blue,
                  }
                : {
                    background: 'rgba(26,60,120,0.064)',
                    border: `1px solid ${C.border}`,
                    color: C.textMuted,
                  }
            }
          >
            {active ? '✓ ' : ''}
            {LABELS[slug] || slug}
          </button>
        );
      })}
    </div>
  );
}

// ── Main editor ───────────────────────────────────────────────────────────────

const EMPTY_SERVICE = {
  id: '',
  slug: '',
  title: '',
  tagline: '',
  short_desc: '',
  accent: '#6d28d9',
  hero_img: '',
  category: 'Development',
  features_json: [],
  technologies_json: [],
  process_json: [],
  outcomes_json: [],
  related_slugs_json: [],
  faqs_json: [],
  order_index: 0,
  is_active: true,
};

export function AdminServiceEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isNew = id === 'new';

  const [svc, setSvc] = useState<any>(EMPTY_SERVICE);
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<
    'basics' | 'content' | 'process' | 'faqs' | 'meta' | 'seo'
  >('basics');
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [categoriesList, setCategoriesList] = useState<string[]>([
    'Development',
    'Marketing',
    'Design',
    'Technology',
  ]);

  useEffect(() => {
    fetch('/api/categories/public/services')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data) && data.length) {
          setCategoriesList(data.map((c: any) => c.name));
        }
      })
      .catch(console.error);
  }, []);

  useEffect(() => {
    if (isNew) return;
    fetch(`/api/bossman/services/${id}`, { headers: authHeader() })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d) setSvc(d);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id, isNew]);

  const set = (k: string, v: any) => setSvc((s: any) => ({ ...s, [k]: v }));
  const [showPicker, setShowPicker] = useState(false);
  const heroImgInputRef = useRef<HTMLInputElement>(null);

  const handleHeroImgUpload = async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    try {
      const res = await fetch('/api/bossman/media', {
        method: 'POST',
        headers: { Authorization: `Bearer ${localStorage.getItem('bossman_token')}` },
        body: formData,
      });
      if (res.ok) {
        const data = (await res.json()) as any;
        // Use relative path for hero_img so it works in production too
        const relUrl = data.url?.startsWith('http')
          ? data.url
          : `${window.location.origin}${data.url}`;
        set('hero_img', data.url || relUrl);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSave = async () => {
    if (!svc.title || !svc.slug) {
      setMsg({ type: 'error', text: 'Title and Slug are required.' });
      return;
    }
    setSaving(true);
    setMsg(null);
    try {
      const url = isNew ? '/api/bossman/services' : `/api/bossman/services/${id}`;
      const method = isNew ? 'POST' : 'PUT';
      const res = await fetch(url, { method, headers: jsonHeader(), body: JSON.stringify(svc) });
      if (!res.ok) throw new Error('Save failed');
      const data: any = await res.json();
      setMsg({ type: 'success', text: 'Service saved successfully!' });
      setTimeout(() => setMsg(null), 3000);
      if (isNew && data.id) navigate(`/bossman/services/${data.id}`, { replace: true });
    } catch {
      setMsg({ type: 'error', text: 'Failed to save. Please try again.' });
    } finally {
      setSaving(false);
    }
  };

  const tabs = [
    { id: 'basics', label: '⚙️ Basics' },
    { id: 'content', label: '📝 Features & Tech' },
    { id: 'process', label: '🔄 Process & Outcomes' },
    { id: 'faqs', label: '❓ FAQs' },
    { id: 'meta', label: '🔗 Meta & Related' },
    { id: 'seo', label: '🔍 SEO' },
  ] as const;

  if (loading)
    return (
      <AdminPage>
        <div className="space-y-4">
          {[...Array(4)].map((_, i) => (
            <div
              key={i}
              className="h-20 rounded-2xl animate-pulse"
              style={{ background: C.surface }}
            />
          ))}
        </div>
      </AdminPage>
    );

  return (
    <>
      <AdminPage>
        <AdminPageHeader
          icon={Layers}
          title={isNew ? 'New Service' : `Editing: ${svc.title}`}
          subtitle={isNew ? 'Create a new service' : `/${svc.slug} · ${svc.category}`}
          accent={svc.accent || '#A855F7'}
          actions={
            <div className="flex items-center gap-2">
              <GhostBtn icon={ArrowLeft} onClick={() => navigate('/bossman/services')}>
                Back
              </GhostBtn>
              {!isNew && (
                <GhostBtn icon={Eye} onClick={() => window.open(`/services/${svc.slug}`, '_blank')}>
                  Live Preview
                </GhostBtn>
              )}
              <PrimaryBtn icon={Save} onClick={handleSave} disabled={saving}>
                {saving ? 'Saving…' : 'Save Service'}
              </PrimaryBtn>
            </div>
          }
        />

        {msg && <Toast msg={msg} />}

        {/* Tabs */}
        <div
          className="flex gap-1 p-1 rounded-xl"
          style={{ background: C.surface, border: `1px solid ${C.border}` }}
        >
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className="flex-1 py-2 rounded-lg text-xs font-medium transition-all duration-200"
              style={
                activeTab === tab.id
                  ? {
                      background: 'linear-gradient(120deg, #0a3f8f 0%, #1a56c0 55%, #1f68dc 100%)',
                      color: 'white',
                      boxShadow: '0 0 16px rgba(26,86,192,0.3)',
                    }
                  : { color: C.textMuted }
              }
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* ── Tab: Basics ────────────────────────────────────────────────────── */}
        {activeTab === 'basics' && (
          <div className="space-y-4">
            <AdminCard noPad>
              <AdminCardHeader icon={Layers} title="Service Identity" accent={C.blue} />
              <div className="p-5 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Field label="Service Title">
                    <TI
                      value={svc.title}
                      onChange={(v) => set('title', v)}
                      placeholder="Web Development"
                    />
                  </Field>
                  <Field
                    label="Slug (URL path)"
                    hint="e.g. web-development → /services/web-development"
                  >
                    <div className="relative">
                      <span
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-mono"
                        style={{ color: C.textMuted }}
                      >
                        /services/
                      </span>
                      <input
                        type="text"
                        value={svc.slug || ''}
                        onChange={(e) => set('slug', e.target.value)}
                        className={`${inputCls} pl-[5.5rem] font-mono`}
                        style={inputStyle}
                        onFocus={inputFocus}
                        onBlur={inputBlur}
                        placeholder="web-development"
                      />
                    </div>
                  </Field>
                </div>

                <Field
                  label="Tagline"
                  hint="Short one-line subtitle shown in accent colour on cards and detail pages"
                >
                  <TI
                    value={svc.tagline}
                    onChange={(v) => set('tagline', v)}
                    placeholder="We build fast, secure web applications."
                  />
                </Field>

                <Field
                  label="Short Description"
                  hint="Paragraph shown on service cards and the detail page hero"
                >
                  <TA
                    value={svc.short_desc}
                    onChange={(v) => set('short_desc', v)}
                    placeholder="Detailed description of the service…"
                    rows={4}
                  />
                </Field>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Field label="Category">
                    <select
                      value={svc.category}
                      onChange={(e) => set('category', e.target.value)}
                      className={inputCls}
                      style={{ ...inputStyle, cursor: 'pointer' }}
                    >
                      {categoriesList.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </Field>
                  <Field
                    label="Accent Colour"
                    hint="Drives all tints, glows and borders on the frontend"
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="color"
                        value={svc.accent || '#8B5CF6'}
                        onChange={(e) => set('accent', e.target.value)}
                        className="w-12 h-10 rounded-xl cursor-pointer border-0 p-0.5"
                        style={{
                          background: 'rgba(26,60,120,0.096)',
                          border: `1px solid ${C.border}`,
                        }}
                      />
                      <input
                        type="text"
                        value={svc.accent || ''}
                        onChange={(e) => set('accent', e.target.value)}
                        className={`flex-1 ${inputCls} font-mono`}
                        style={inputStyle}
                        onFocus={inputFocus}
                        onBlur={inputBlur}
                        placeholder="#8B5CF6"
                      />
                    </div>
                  </Field>
                  <Field label="Order Index" hint="Lower = appears first in list">
                    <input
                      type="number"
                      value={svc.order_index}
                      onChange={(e) => set('order_index', parseInt(e.target.value) || 0)}
                      className={inputCls}
                      style={inputStyle}
                      onFocus={inputFocus}
                      onBlur={inputBlur}
                      min="0"
                    />
                  </Field>
                </div>

                <Field
                  label="Hero Image"
                  hint="Shown as the background on the service detail page hero section"
                >
                  <input
                    ref={heroImgInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files?.[0]) handleHeroImgUpload(e.target.files[0]);
                    }}
                  />

                  {/* Current image preview */}
                  {svc.hero_img && (
                    <div
                      className="relative mb-3 rounded-xl overflow-hidden"
                      style={{ border: `1px solid ${C.border}`, height: 140 }}
                    >
                      <img
                        src={preview(svc.hero_img)}
                        alt="Hero preview"
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = 'none';
                        }}
                      />
                      <div
                        className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 transition-all"
                        style={{ background: 'rgba(0,0,0,0.5)' }}
                      >
                        <button
                          onClick={() => set('hero_img', '')}
                          className="px-3 py-1.5 rounded-lg text-xs font-medium text-[#0b1a33]"
                          style={{ background: 'rgba(244,63,94,0.7)' }}
                        >
                          ✕ Remove
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Action buttons */}
                  <div className="flex items-center gap-2 mb-2">
                    <button
                      type="button"
                      onClick={() => heroImgInputRef.current?.click()}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all"
                      style={{
                        background: 'rgba(26,86,192,0.12)',
                        border: '1px solid rgba(26,86,192,0.3)',
                        color: C.blue,
                      }}
                    >
                      <Upload size={12} /> Upload Image
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowPicker(true)}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all"
                      style={{
                        background: 'rgba(168,85,247,0.12)',
                        border: '1px solid rgba(168,85,247,0.3)',
                        color: C.purple,
                      }}
                    >
                      <Library size={12} /> Media Library
                    </button>
                  </div>

                  {/* Manual URL input */}
                  <div className="flex items-center gap-2">
                    <ImageIcon size={13} style={{ color: C.textMuted, flexShrink: 0 }} />
                    <TI
                      value={svc.hero_img}
                      onChange={(v) => set('hero_img', v)}
                      placeholder="/img/services/web-dev.webp or full URL"
                    />
                  </div>
                  <p className="text-[0.65rem] mt-1.5" style={{ color: C.textMuted }}>
                    Tip: Upload new images via "Upload Image" (auto-converts to WebP) or pick from
                    the existing media library.
                  </p>
                </Field>

                <Toggle
                  checked={svc.is_active === true || svc.is_active === 1}
                  onChange={(v) => set('is_active', v)}
                  label="Active — visible on the website"
                />
              </div>
            </AdminCard>

            {/* Live accent preview */}
            <div
              className="rounded-2xl p-5 flex items-center gap-4"
              style={{ background: `${svc.accent}10`, border: `1px solid ${svc.accent}30` }}
            >
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ background: `${svc.accent}20` }}
              >
                <div
                  className="w-4 h-4 rounded-full"
                  style={{ background: svc.accent, boxShadow: `0 0 10px ${svc.accent}` }}
                />
              </div>
              <div>
                <p className="text-xs font-mono" style={{ color: svc.accent }}>
                  {svc.slug || 'service-slug'}
                </p>
                <p className="font-semibold text-[#0b1a33]">{svc.title || 'Service Title'}</p>
                <p className="text-xs mt-0.5" style={{ color: C.textMuted }}>
                  {svc.tagline || 'Tagline appears here…'}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ── Tab: Features & Tech ───────────────────────────────────────────── */}
        {activeTab === 'content' && (
          <div className="space-y-4">
            <AdminCard noPad>
              <AdminCardHeader
                icon={Layers}
                title="Service Features"
                accent={C.green}
                actions={
                  <span
                    className="text-[0.68rem] font-mono px-2 py-1 rounded"
                    style={{ background: 'rgba(26,60,120,0.08)', color: C.textMuted }}
                  >
                    shown as ✓ checkmarks on detail page
                  </span>
                }
              />
              <div className="p-5">
                <StringListEditor
                  items={Array.isArray(svc.features_json) ? svc.features_json : []}
                  onChange={(v) => set('features_json', v)}
                  placeholder="e.g. Custom Laravel web applications"
                />
              </div>
            </AdminCard>

            <AdminCard noPad>
              <AdminCardHeader
                icon={Layers}
                title="Technology Stack"
                accent={C.blue}
                actions={
                  <span
                    className="text-[0.68rem] font-mono px-2 py-1 rounded"
                    style={{ background: 'rgba(26,60,120,0.08)', color: C.textMuted }}
                  >
                    shown as tilt cards on detail page
                  </span>
                }
              />
              <div className="p-5">
                <TechStackListEditor
                  items={Array.isArray(svc.technologies_json) ? svc.technologies_json : []}
                  onChange={(v) => set('technologies_json', v)}
                  placeholder="e.g. React, Node.js, PostgreSQL"
                />
              </div>
            </AdminCard>
          </div>
        )}

        {/* ── Tab: Process & Outcomes ───────────────────────────────────────── */}
        {activeTab === 'process' && (
          <div className="space-y-4">
            <AdminCard noPad>
              <AdminCardHeader
                icon={Layers}
                title="Process Steps"
                accent={C.amber}
                actions={
                  <span
                    className="text-[0.68rem] font-mono px-2 py-1 rounded"
                    style={{ background: 'rgba(26,60,120,0.08)', color: C.textMuted }}
                  >
                    shown as numbered steps on detail page
                  </span>
                }
              />
              <div className="p-5">
                <ProcessEditor
                  steps={Array.isArray(svc.process_json) ? svc.process_json : []}
                  onChange={(v) => set('process_json', v)}
                />
              </div>
            </AdminCard>

            <AdminCard noPad>
              <AdminCardHeader
                icon={Layers}
                title="Key Outcomes"
                accent={C.green}
                actions={
                  <span
                    className="text-[0.68rem] font-mono px-2 py-1 rounded"
                    style={{ background: 'rgba(26,60,120,0.08)', color: C.textMuted }}
                  >
                    shown as glowing dots in hero right column
                  </span>
                }
              />
              <div className="p-5">
                <StringListEditor
                  items={Array.isArray(svc.outcomes_json) ? svc.outcomes_json : []}
                  onChange={(v) => set('outcomes_json', v)}
                  placeholder="e.g. Stable, documented codebase"
                />
                <p className="text-xs mt-3" style={{ color: C.textMuted }}>
                  Tip: 3 outcomes works best — they appear as glowing bullet points beside the hero
                  heading.
                </p>
              </div>
            </AdminCard>
          </div>
        )}

        {/* ── Tab: FAQs ─────────────────────────────────────────────────────── */}
        {activeTab === 'faqs' && (
          <AdminCard noPad>
            <AdminCardHeader
              icon={Layers}
              title="Frequently Asked Questions (FAQ)"
              accent={C.blue}
              actions={
                <span
                  className="text-[0.68rem] font-mono px-2 py-1 rounded"
                  style={{ background: 'rgba(26,60,120,0.08)', color: C.textMuted }}
                >
                  Manage FAQs for this service (5 FAQs will be displayed)
                </span>
              }
            />
            <div className="p-5">
              <Repeater
                items={Array.isArray(svc.faqs_json) ? svc.faqs_json : []}
                onChange={(v) => set('faqs_json', v)}
                itemNoun="FAQ"
                newItem={() => ({ question: '', answer: '' })}
                addLabel="Add FAQ"
                fields={[
                  {
                    key: 'question',
                    label: 'Question',
                    type: 'text',
                    placeholder: 'e.g. How long does this process take?',
                  },
                  {
                    key: 'answer',
                    label: 'Answer',
                    type: 'textarea',
                    placeholder: 'e.g. Typically it takes 4-6 weeks depending on requirements...',
                  },
                ]}
              />
            </div>
          </AdminCard>
        )}

        {/* ── Tab: Meta & Related ────────────────────────────────────────────── */}
        {activeTab === 'meta' && (
          <AdminCard noPad>
            <AdminCardHeader
              icon={Layers}
              title="Related Services"
              accent={C.purple}
              actions={
                <span
                  className="text-[0.68rem] font-mono px-2 py-1 rounded"
                  style={{ background: 'rgba(26,60,120,0.08)', color: C.textMuted }}
                >
                  shown at the bottom of the service detail page
                </span>
              }
            />
            <div className="p-5 space-y-4">
              <p className="text-sm" style={{ color: C.textMuted }}>
                Select up to 3 related services. These appear in the "Related Services" section at
                the bottom of this service's page.
              </p>
              <RelatedSelector
                value={Array.isArray(svc.related_slugs_json) ? svc.related_slugs_json : []}
                onChange={(v) => set('related_slugs_json', v)}
              />
              {Array.isArray(svc.related_slugs_json) && svc.related_slugs_json.length > 3 && (
                <p className="text-xs" style={{ color: C.amber }}>
                  ⚠ Only 3 related services are shown on the frontend. Please deselect some.
                </p>
              )}
            </div>
          </AdminCard>
        )}

        {activeTab === 'seo' && (
          <SeoTab data={svc} onChange={(k, v) => set(k, v)} slug={`services/${svc.slug}`} />
        )}

        <div className="flex justify-end gap-2 pt-2">
          <GhostBtn onClick={() => navigate('/bossman/services')}>Cancel</GhostBtn>
          <PrimaryBtn icon={Save} onClick={handleSave} disabled={saving}>
            {saving ? 'Saving…' : 'Save Service'}
          </PrimaryBtn>
        </div>
      </AdminPage>

      {/* Media library picker modal */}
      {showPicker && (
        <MediaLibraryPicker
          onClose={() => setShowPicker(false)}
          onSelect={(url, _item) => {
            // Normalise to relative path if coming from same host
            const relUrl = url
              .replace(window.location.origin, '')
              .replace(window.location.origin, '');
            set('hero_img', relUrl || url);
            setShowPicker(false);
          }}
        />
      )}
    </>
  );
}
