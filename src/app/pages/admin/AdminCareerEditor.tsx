import { useState, useEffect } from 'react';
import { Users, Save, ArrowLeft } from 'lucide-react';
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
} from './_adminUI';
import { Section, TextArea, StringListRepeater } from './editorParts';
import { SeoTab } from './SeoTab';

const EMPTY = {
  slug: '',
  title: '',
  department: '',
  location: '',
  salary: '',
  summary: '',
  responsibilities_json: [] as string[],
  requirements_json: [] as string[],
  accent: '#1a56c0',
  order_index: 0,
  is_active: true,
};

export function AdminCareerEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isNew = id === 'new';
  const [j, setJ] = useState<any>(EMPTY);
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<'content' | 'seo'>('content');
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    if (isNew) return;
    fetch(`/api/bossman/jobs/${id}`, { headers: authHeader() })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d) setJ(d);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id, isNew]);

  const set = (k: string, v: any) => setJ((p: any) => ({ ...p, [k]: v }));

  const handleSave = async () => {
    if (!j.title || !j.slug) {
      setMsg({ type: 'error', text: 'Title and slug are required.' });
      return;
    }
    setSaving(true);
    setMsg(null);
    try {
      const method = isNew ? 'POST' : 'PUT';
      const url = isNew ? '/api/bossman/jobs' : `/api/bossman/jobs/${id}`;
      const res = await fetch(url, { method, headers: jsonHeader(), body: JSON.stringify(j) });
      if (!res.ok) throw new Error('save failed');
      const data = (await res.json()) as { id?: string };
      setMsg({ type: 'success', text: 'Job saved!' });
      setTimeout(() => setMsg(null), 3000);
      if (isNew && data.id) navigate(`/bossman/career/${data.id}`, { replace: true });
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
        icon={Users}
        title={isNew ? 'New Job' : `Edit: ${j.title}`}
        subtitle={isNew ? 'Create a new job posting' : `/${j.slug} · ${j.department}`}
        accent="#047857"
        actions={
          <div className="flex items-center gap-2">
            <GhostBtn icon={ArrowLeft} onClick={() => navigate('/bossman/career')}>
              Back
            </GhostBtn>
            <PrimaryBtn icon={Save} onClick={handleSave} disabled={saving}>
              {saving ? 'Saving…' : 'Save'}
            </PrimaryBtn>
          </div>
        }
      />

      {msg && <Toast msg={msg} />}

      <div
        className="flex gap-1 p-1 rounded-xl"
        style={{ background: C.surface, border: `1px solid ${C.border}` }}
      >
        {(
          [
            { id: 'content', label: '✏️ Content' },
            { id: 'seo', label: '🔍 SEO' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className="flex-1 py-2 rounded-lg text-sm font-medium transition-all duration-200"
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

      {activeTab === 'content' && (
        <div className="space-y-4">
          <Section title="Basics" icon={Users}>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Field label="Title">
                  <input
                    type="text"
                    value={j.title}
                    onChange={(e) => set('title', e.target.value)}
                    className={inputCls}
                    style={inputStyle}
                    onFocus={inputFocus}
                    onBlur={inputBlur}
                    placeholder="Senior Full-Stack Engineer"
                  />
                </Field>
                <Field label="Slug" hint="URL identifier">
                  <input
                    type="text"
                    value={j.slug}
                    onChange={(e) =>
                      set('slug', e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'))
                    }
                    className={`${inputCls} font-mono`}
                    style={inputStyle}
                    onFocus={inputFocus}
                    onBlur={inputBlur}
                    placeholder="fs-engineer"
                  />
                </Field>
                <Field label="Department">
                  <input
                    type="text"
                    value={j.department}
                    onChange={(e) => set('department', e.target.value)}
                    className={inputCls}
                    style={inputStyle}
                    onFocus={inputFocus}
                    onBlur={inputBlur}
                    placeholder="Engineering"
                  />
                </Field>
                <Field label="Location">
                  <input
                    type="text"
                    value={j.location}
                    onChange={(e) => set('location', e.target.value)}
                    className={inputCls}
                    style={inputStyle}
                    onFocus={inputFocus}
                    onBlur={inputBlur}
                    placeholder="Dhaka Hub (Hybrid)"
                  />
                </Field>
                <Field label="Salary">
                  <input
                    type="text"
                    value={j.salary}
                    onChange={(e) => set('salary', e.target.value)}
                    className={inputCls}
                    style={inputStyle}
                    onFocus={inputFocus}
                    onBlur={inputBlur}
                    placeholder="BDT 150k - 250k / month"
                  />
                </Field>
                <Field label="Accent Colour">
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={/^#[0-9a-fA-F]{6}$/.test(j.accent) ? j.accent : '#2776ea'}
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
                      value={j.accent || ''}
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
                    value={j.order_index ?? 0}
                    onChange={(e) => set('order_index', Number(e.target.value))}
                    className={inputCls}
                    style={inputStyle}
                    onFocus={inputFocus}
                    onBlur={inputBlur}
                  />
                </Field>
              </div>
              <Field label="Summary" hint="Short role overview">
                <TextArea value={j.summary} onChange={(v) => set('summary', v)} rows={3} />
              </Field>
              <Toggle
                checked={j.is_active !== false && j.is_active !== 0}
                onChange={(v) => set('is_active', v)}
                label="Published — visible on /career"
              />
            </div>
          </Section>

          <Section title="Details" icon={Users} defaultOpen={false}>
            <div className="space-y-4">
              <Field label="Responsibilities">
                <StringListRepeater
                  items={Array.isArray(j.responsibilities_json) ? j.responsibilities_json : []}
                  onChange={(v) => set('responsibilities_json', v)}
                  placeholder="Responsibility…"
                  addLabel="Add responsibility"
                />
              </Field>
              <Field label="Requirements">
                <StringListRepeater
                  items={Array.isArray(j.requirements_json) ? j.requirements_json : []}
                  onChange={(v) => set('requirements_json', v)}
                  placeholder="Requirement…"
                  addLabel="Add requirement"
                />
              </Field>
            </div>
          </Section>
        </div>
      )}

      {activeTab === 'seo' && (
        <SeoTab data={j} onChange={(k, v) => set(k, v)} slug={`career/${j.slug}`} />
      )}

      <div className="flex justify-end gap-2 pt-2">
        <GhostBtn onClick={() => navigate('/bossman/career')}>Cancel</GhostBtn>
        <PrimaryBtn icon={Save} onClick={handleSave} disabled={saving}>
          {saving ? 'Saving…' : 'Save'}
        </PrimaryBtn>
      </div>
    </AdminPage>
  );
}
