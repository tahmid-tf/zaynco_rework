import { useState, useEffect } from 'react';
import { Newspaper, Save, ArrowLeft, Image as ImageIcon, Upload, X } from 'lucide-react';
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
import { Section, TextArea, StringListRepeater, RichText } from './editorParts';
import { MediaLibraryPicker } from './AdminMedia';
import { SeoTab } from './SeoTab';

const EMPTY = {
  slug: '',
  title: '',
  category: 'Technology',
  excerpt: '',
  content_json: [] as string[],
  date: '',
  read_time: '',
  author_name: 'Staff Correspondent',
  author_role: 'Technical Writer',
  author_img: '',
  image: '',
  accent: '#1a56c0',
  order_index: 0,
  is_active: true,
  show_toc: true,
};

export function AdminArticleEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isNew = id === 'new';
  const [a, setA] = useState<any>(EMPTY);
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<'content' | 'seo'>('content');
  const [pickerFor, setPickerFor] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [categoriesList, setCategoriesList] = useState<string[]>([
    'Technology',
    'Design',
    'Strategy',
  ]);

  useEffect(() => {
    fetch('/api/categories/public/articles')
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
    fetch(`/api/bossman/articles/${id}`, { headers: authHeader() })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d) setA(d);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id, isNew]);

  const set = (k: string, v: any) => setA((p: any) => ({ ...p, [k]: v }));

  const handleSave = async () => {
    if (!a.title || !a.slug) {
      setMsg({ type: 'error', text: 'Title and slug are required.' });
      return;
    }
    setSaving(true);
    setMsg(null);
    try {
      const method = isNew ? 'POST' : 'PUT';
      const url = isNew ? '/api/bossman/articles' : `/api/bossman/articles/${id}`;
      const res = await fetch(url, { method, headers: jsonHeader(), body: JSON.stringify(a) });
      if (!res.ok) throw new Error('save failed');
      const data = (await res.json()) as { id?: string };
      setMsg({ type: 'success', text: 'Article saved!' });
      setTimeout(() => setMsg(null), 3000);
      if (isNew && data.id) navigate(`/bossman/articles/${data.id}`, { replace: true });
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

  const imageField = (label: string, key: string, w: number, h: number) => (
    <Field label={label}>
      <div className="flex items-center gap-3">
        <div
          className="rounded-lg overflow-hidden flex-shrink-0 flex items-center justify-center"
          style={{
            width: w,
            height: h,
            background: 'rgba(26,60,120,0.064)',
            border: `1px solid ${C.border}`,
          }}
        >
          {preview(a[key]) ? (
            <img
              src={preview(a[key])}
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
          value={a[key] || ''}
          onChange={(e) => set(key, e.target.value)}
          className={`${inputCls} font-mono text-xs`}
          style={inputStyle}
          onFocus={inputFocus}
          onBlur={inputBlur}
          placeholder="/uploads/… or https://…"
        />
        <button
          type="button"
          onClick={() => setPickerFor(key)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap"
          style={{
            background: 'rgba(26,86,192,0.15)',
            border: '1px solid rgba(26,86,192,0.3)',
            color: C.blue,
          }}
        >
          <Upload size={12} /> Pick
        </button>
        {a[key] && (
          <button
            type="button"
            onClick={() => set(key, '')}
            className="p-1.5 rounded-lg hover:bg-[#1a3c78]/[0.14]"
            style={{ color: C.textMuted }}
          >
            <X size={12} />
          </button>
        )}
      </div>
    </Field>
  );

  return (
    <AdminPage>
      <AdminPageHeader
        icon={Newspaper}
        title={isNew ? 'New Article' : `Edit: ${a.title}`}
        subtitle={isNew ? 'Create a new article' : `/${a.slug} · ${a.category}`}
        accent={C.blue}
        actions={
          <div className="flex items-center gap-2">
            <GhostBtn icon={ArrowLeft} onClick={() => navigate('/bossman/articles')}>
              Back
            </GhostBtn>
            <PrimaryBtn icon={Save} onClick={handleSave} disabled={saving}>
              {saving ? 'Saving…' : 'Save'}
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
          <Section title="Basics" icon={Newspaper}>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Field label="Title">
                  <input
                    type="text"
                    value={a.title}
                    onChange={(e) => set('title', e.target.value)}
                    className={inputCls}
                    style={inputStyle}
                    onFocus={inputFocus}
                    onBlur={inputBlur}
                    placeholder="Article title"
                  />
                </Field>
                <Field label="Slug" hint="URL identifier">
                  <input
                    type="text"
                    value={a.slug}
                    onChange={(e) =>
                      set('slug', e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'))
                    }
                    className={`${inputCls} font-mono`}
                    style={inputStyle}
                    onFocus={inputFocus}
                    onBlur={inputBlur}
                    placeholder="my-article"
                  />
                </Field>
                <Field label="Category">
                  <select
                    value={a.category}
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
                      value={/^#[0-9a-fA-F]{6}$/.test(a.accent) ? a.accent : '#2776ea'}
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
                      value={a.accent || ''}
                      onChange={(e) => set('accent', e.target.value)}
                      className={`${inputCls} font-mono text-xs`}
                      style={inputStyle}
                      onFocus={inputFocus}
                      onBlur={inputBlur}
                      placeholder="#2776ea"
                    />
                  </div>
                </Field>
                <Field label="Date" hint="e.g. July 2, 2026">
                  <input
                    type="text"
                    value={a.date}
                    onChange={(e) => set('date', e.target.value)}
                    className={inputCls}
                    style={inputStyle}
                    onFocus={inputFocus}
                    onBlur={inputBlur}
                  />
                </Field>
                <Field label="Read Time" hint="e.g. 5 min read">
                  <input
                    type="text"
                    value={a.read_time}
                    onChange={(e) => set('read_time', e.target.value)}
                    className={inputCls}
                    style={inputStyle}
                    onFocus={inputFocus}
                    onBlur={inputBlur}
                  />
                </Field>
                <Field label="Order">
                  <input
                    type="number"
                    value={a.order_index ?? 0}
                    onChange={(e) => set('order_index', Number(e.target.value))}
                    className={inputCls}
                    style={inputStyle}
                    onFocus={inputFocus}
                    onBlur={inputBlur}
                  />
                </Field>
              </div>
              {imageField('Cover Image', 'image', 96, 60)}
              <div className="flex flex-col md:flex-row gap-4 pt-2">
                <Toggle
                  checked={a.is_active !== false && a.is_active !== 0}
                  onChange={(v) => set('is_active', v)}
                  label="Published — visible on /articles"
                />
                <Toggle
                  checked={a.show_toc !== false && a.show_toc !== 0}
                  onChange={(v) => set('show_toc', v)}
                  label="Show Table of Contents on the side"
                />
              </div>
            </div>
          </Section>

          <Section title="Author" icon={Newspaper} defaultOpen={false}>
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Field label="Author Name">
                  <input
                    type="text"
                    value={a.author_name}
                    onChange={(e) => set('author_name', e.target.value)}
                    className={inputCls}
                    style={inputStyle}
                    onFocus={inputFocus}
                    onBlur={inputBlur}
                    placeholder="Jane Doe"
                  />
                </Field>
                <Field label="Author Role">
                  <input
                    type="text"
                    value={a.author_role}
                    onChange={(e) => set('author_role', e.target.value)}
                    className={inputCls}
                    style={inputStyle}
                    onFocus={inputFocus}
                    onBlur={inputBlur}
                    placeholder="Head of Technology"
                  />
                </Field>
              </div>
              {imageField('Author Avatar', 'author_img', 48, 48)}
            </div>
          </Section>

          <Section title="Content" icon={Newspaper} defaultOpen={true}>
            <div className="space-y-4">
              <Field label="Excerpt" hint="Short summary shown on cards">
                <TextArea value={a.excerpt} onChange={(v) => set('excerpt', v)} rows={2} />
              </Field>
              <Field label="Body" hint="Supports headings, lists, bold text, links, and alignments">
                {(() => {
                  const getRichTextValue = () => {
                    const content = (() => {
                      if (Array.isArray(a.content_json)) return a.content_json;
                      if (typeof a.content_json === 'string') {
                        try {
                          const parsed = JSON.parse(a.content_json);
                          if (Array.isArray(parsed)) return parsed;
                        } catch {}
                      }
                      return [];
                    })();

                    if (content.length === 0) return '';
                    if (
                      content.length === 1 &&
                      (content[0].startsWith('<') ||
                        content[0].includes('</') ||
                        content[0].includes('<p>'))
                    ) {
                      return content[0];
                    }
                    return content.map((para: string) => `<p>${para}</p>`).join('');
                  };

                  return (
                    <RichText
                      value={getRichTextValue()}
                      onChange={(html) => set('content_json', [html])}
                      placeholder="Start writing your article content here..."
                    />
                  );
                })()}
              </Field>
            </div>
          </Section>
        </div>
      )}

      {activeTab === 'seo' && (
        <SeoTab data={a} onChange={(k, v) => set(k, v)} slug={`articles/${a.slug}`} />
      )}

      <div className="flex justify-end gap-2 pt-2">
        <GhostBtn onClick={() => navigate('/bossman/articles')}>Cancel</GhostBtn>
        <PrimaryBtn icon={Save} onClick={handleSave} disabled={saving}>
          {saving ? 'Saving…' : 'Save'}
        </PrimaryBtn>
      </div>

      {pickerFor && (
        <MediaLibraryPicker
          onClose={() => setPickerFor(null)}
          onSelect={(_url, item) => {
            set(pickerFor, item?.url || _url);
            setPickerFor(null);
          }}
        />
      )}
    </AdminPage>
  );
}
