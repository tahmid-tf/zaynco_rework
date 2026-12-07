import { useState, useEffect } from 'react';
import { Briefcase, Save, ArrowLeft, Image as ImageIcon, Upload, X } from 'lucide-react';
import { useParams, useNavigate } from 'react-router';
import {
  AdminPage,
  AdminPageHeader,
  PrimaryBtn,
  GhostBtn,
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
import { Section, TextArea, StringListRepeater } from './editorParts';
import { MediaLibraryPicker } from './AdminMedia';
import { SeoTab } from './SeoTab';

const EMPTY = {
  slug: '',
  title: '',
  client: '',
  category: 'Web',
  tagline: '',
  image: '',
  accent: '#1a56c0',
  metrics_json: [] as string[],
  challenge: '',
  solution: '',
  outcomes_json: [] as string[],
  tech_used_json: [] as string[],
  order_index: 0,
  is_active: true,
};

const uid = () =>
  typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : `id-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

export function AdminWorkEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isNew = id === 'new';
  const [w, setW] = useState<any>(EMPTY);
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [picker, setPicker] = useState(false);
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [categoriesList, setCategoriesList] = useState<string[]>(['Web', 'Mobile', 'IoT', 'UI/UX']);

  useEffect(() => {
    fetch('/api/categories/public/works')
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
    fetch(`/api/bossman/works/${id}`, { headers: authHeader() })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d) setW(d);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id, isNew]);

  const set = (k: string, v: any) => setW((p: any) => ({ ...p, [k]: v }));

  const handleSave = async () => {
    if (!w.title || !w.slug) {
      setMsg({ type: 'error', text: 'Title and slug are required.' });
      return;
    }
    setSaving(true);
    setMsg(null);
    try {
      const method = isNew ? 'POST' : 'PUT';
      const url = isNew ? '/api/bossman/works' : `/api/bossman/works/${id}`;
      const res = await fetch(url, { method, headers: jsonHeader(), body: JSON.stringify(w) });
      if (!res.ok) throw new Error('save failed');
      const data = (await res.json()) as { id?: string };
      setMsg({ type: 'success', text: 'Work saved!' });
      setTimeout(() => setMsg(null), 3000);
      if (isNew && data.id) navigate(`/bossman/works/${data.id}`, { replace: true });
    } catch {
      setMsg({ type: 'error', text: 'Failed to save.' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <AdminPage>
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div
              key={i}
              className="h-24 rounded-2xl animate-pulse"
              style={{ background: C.surface }}
            />
          ))}
        </div>
      </AdminPage>
    );
  }

  return (
    <AdminPage>
      <AdminPageHeader
        icon={Briefcase}
        title={isNew ? 'New Work' : `Edit: ${w.title}`}
        subtitle={isNew ? 'Create a new case study' : `/${w.slug} · ${w.category}`}
        accent={C.purple}
        actions={
          <div className="flex items-center gap-2">
            <GhostBtn icon={ArrowLeft} onClick={() => navigate('/bossman/works')}>
              Back
            </GhostBtn>
            <PrimaryBtn icon={Save} onClick={handleSave} disabled={saving}>
              {saving ? 'Saving…' : 'Save'}
            </PrimaryBtn>
          </div>
        }
      />

      {msg && <Toast msg={msg} />}

      <div className="space-y-4">
        <Section title="Basics" icon={Briefcase}>
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field label="Title">
                <input
                  type="text"
                  value={w.title}
                  onChange={(e) => set('title', e.target.value)}
                  className={inputCls}
                  style={inputStyle}
                  onFocus={inputFocus}
                  onBlur={inputBlur}
                  placeholder="Claris Financial Analytics Platform"
                />
              </Field>
              <Field label="Slug" hint="URL path on /works (e.g. claris)">
                <input
                  type="text"
                  value={w.slug}
                  onChange={(e) =>
                    set('slug', e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'))
                  }
                  className={`${inputCls} font-mono`}
                  style={inputStyle}
                  onFocus={inputFocus}
                  onBlur={inputBlur}
                  placeholder="claris"
                />
              </Field>
              <Field label="Client">
                <input
                  type="text"
                  value={w.client}
                  onChange={(e) => set('client', e.target.value)}
                  className={inputCls}
                  style={inputStyle}
                  onFocus={inputFocus}
                  onBlur={inputBlur}
                  placeholder="Claris Inc, USA"
                />
              </Field>
              <Field label="Category">
                <select
                  value={w.category}
                  onChange={(e) => set('category', e.target.value)}
                  className={inputCls}
                  style={inputStyle}
                >
                  {categoriesList.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Accent Colour">
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={/^#[0-9a-fA-F]{6}$/.test(w.accent) ? w.accent : '#2776ea'}
                    onChange={(e) => set('accent', e.target.value)}
                    className="w-9 h-9 rounded-lg cursor-pointer"
                    style={{
                      background: 'transparent',
                      border: `1px solid ${C.border}`,
                      padding: 2,
                    }}
                  />
                  <input
                    type="text"
                    value={w.accent || ''}
                    onChange={(e) => set('accent', e.target.value)}
                    className={`${inputCls} font-mono text-xs`}
                    style={inputStyle}
                    onFocus={inputFocus}
                    onBlur={inputBlur}
                    placeholder="#2776ea"
                  />
                </div>
              </Field>
              <Field label="Order">
                <input
                  type="number"
                  value={w.order_index ?? 0}
                  onChange={(e) => set('order_index', Number(e.target.value))}
                  className={inputCls}
                  style={inputStyle}
                  onFocus={inputFocus}
                  onBlur={inputBlur}
                />
              </Field>
            </div>

            <Field label="Cover Image">
              <div className="flex items-center gap-3">
                <div
                  className="w-20 h-12 rounded-lg overflow-hidden flex-shrink-0 flex items-center justify-center"
                  style={{ background: 'rgba(26,60,120,0.064)', border: `1px solid ${C.border}` }}
                >
                  {preview(w.image) ? (
                    <img
                      src={preview(w.image)}
                      alt=""
                      className="w-full h-full object-cover"
                      onError={(e) => ((e.target as HTMLImageElement).style.opacity = '0')}
                    />
                  ) : (
                    <ImageIcon size={15} style={{ color: C.textMuted }} />
                  )}
                </div>
                <input
                  type="text"
                  value={w.image || ''}
                  onChange={(e) => set('image', e.target.value)}
                  className={`${inputCls} font-mono text-xs`}
                  style={inputStyle}
                  onFocus={inputFocus}
                  onBlur={inputBlur}
                  placeholder="/uploads/… or https://…"
                />
                <button
                  type="button"
                  onClick={() => setPicker(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap"
                  style={{
                    background: 'rgba(26,86,192,0.15)',
                    border: '1px solid rgba(26,86,192,0.3)',
                    color: C.blue,
                  }}
                >
                  <Upload size={12} /> Pick
                </button>
                {w.image && (
                  <button
                    type="button"
                    onClick={() => set('image', '')}
                    className="p-1.5 rounded-lg hover:bg-[#1a3c78]/[0.14]"
                    style={{ color: C.textMuted }}
                  >
                    <X size={12} />
                  </button>
                )}
              </div>
            </Field>

            <Toggle
              checked={w.is_active !== false && w.is_active !== 0}
              onChange={(v) => set('is_active', v)}
              label="Published — visible on /works"
            />
          </div>
        </Section>

        <Section title="Content" icon={Briefcase} defaultOpen={false}>
          <div className="space-y-4">
            <Field label="Tagline" hint="One-line summary shown on cards">
              <TextArea value={w.tagline} onChange={(v) => set('tagline', v)} rows={2} />
            </Field>
            <Field label="Challenge">
              <TextArea value={w.challenge} onChange={(v) => set('challenge', v)} rows={3} />
            </Field>
            <Field label="Solution">
              <TextArea value={w.solution} onChange={(v) => set('solution', v)} rows={3} />
            </Field>
          </div>
        </Section>

        <Section title="Metrics" icon={Briefcase} defaultOpen={false}>
          <Field label="Key Metrics" hint="e.g. +45% conversion">
            <StringListRepeater
              items={Array.isArray(w.metrics_json) ? w.metrics_json : []}
              onChange={(v) => set('metrics_json', v)}
              placeholder="+45% conversion"
              addLabel="Add metric"
            />
          </Field>
        </Section>

        <Section title="Outcomes" icon={Briefcase} defaultOpen={false}>
          <Field label="Outcomes / Results">
            <StringListRepeater
              items={Array.isArray(w.outcomes_json) ? w.outcomes_json : []}
              onChange={(v) => set('outcomes_json', v)}
              placeholder="Decreased average mobile page load time…"
              addLabel="Add outcome"
            />
          </Field>
        </Section>

        <Section title="Tech Used" icon={Briefcase} defaultOpen={false}>
          <Field label="Technologies">
            <StringListRepeater
              items={Array.isArray(w.tech_used_json) ? w.tech_used_json : []}
              onChange={(v) => set('tech_used_json', v)}
              placeholder="React"
              addLabel="Add tech"
            />
          </Field>
        </Section>

        <SeoTab
          data={w}
          onChange={(k, v) => set(k, v)}
          slug={w.slug ? `works/${w.slug}` : 'works'}
        />
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <GhostBtn onClick={() => navigate('/bossman/works')}>Cancel</GhostBtn>
        <PrimaryBtn icon={Save} onClick={handleSave} disabled={saving}>
          {saving ? 'Saving…' : 'Save'}
        </PrimaryBtn>
      </div>

      {picker && (
        <MediaLibraryPicker
          onClose={() => setPicker(false)}
          onSelect={(_url, item) => {
            set('image', item?.url || _url);
            setPicker(false);
          }}
        />
      )}
    </AdminPage>
  );
}
