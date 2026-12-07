import { useState, useEffect, useCallback } from 'react';
import { FileText, Save, ArrowLeft, Eye, Globe } from 'lucide-react';
import { useParams, useNavigate } from 'react-router';
import {
  AdminPage,
  AdminPageHeader,
  AdminCard,
  AdminCardHeader,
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
import { TextInput, TextArea } from './editorParts';

import { HomeEditor } from './editors/HomeEditor';
import { AboutEditor } from './editors/AboutEditor';
import { ServicesEditor } from './editors/ServicesEditor';
import { ProductsEditor } from './editors/ProductsEditor';
import { ContactEditor } from './editors/ContactEditor';
import { CareerEditor } from './editors/CareerEditor';
import { WorksEditor } from './editors/WorksEditor';
import { ArticlesEditor } from './editors/ArticlesEditor';
import { ProfileEditor } from './editors/ProfileEditor';
import { OnboardingEditor } from './editors/OnboardingEditor';
import { LegalEditor } from './editors/LegalEditor';
import { GenericEditor } from './editors/GenericEditor';
import { SeoTab } from './SeoTab';

export function AdminPageEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [page, setPage] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<'content' | 'seo'>('content');
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    fetch(`/api/bossman/pages/${id}`, { headers: authHeader() })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d && typeof d.content_json === 'string') {
          try {
            d.content_json = JSON.parse(d.content_json);
          } catch (e) {
            console.error('Failed to parse content_json in AdminPageEditor:', e);
          }
        }
        setPage(d);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  const handleSave = async () => {
    setSaving(true);
    setMsg(null);
    try {
      const res = await fetch(`/api/bossman/pages/${id}`, {
        method: 'PUT',
        headers: jsonHeader(),
        body: JSON.stringify(page),
      });
      if (!res.ok) throw new Error('Save failed');
      setMsg({ type: 'success', text: 'Page saved successfully!' });
      setTimeout(() => setMsg(null), 3000);
    } catch {
      setMsg({ type: 'error', text: 'Failed to save. Please try again.' });
    } finally {
      setSaving(false);
    }
  };

  const setContent = useCallback((v: any) => setPage((p: any) => ({ ...p, content_json: v })), []);
  const setMeta = (k: string, v: any) => setPage((p: any) => ({ ...p, [k]: v }));

  if (loading || !page) {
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

  // Pick the right content editor based on slug
  const slug = page.slug || '';
  const content = page.content_json || {};
  const contentEditor = (() => {
    switch (slug) {
      case 'home':
        return <HomeEditor content={content} onChange={setContent} />;
      case 'about':
        return <AboutEditor content={content} onChange={setContent} />;
      case 'services':
        return <ServicesEditor content={content} onChange={setContent} />;
      case 'products':
        return <ProductsEditor content={content} onChange={setContent} />;
      case 'contact':
        return <ContactEditor content={content} onChange={setContent} />;
      case 'career':
        return <CareerEditor content={content} onChange={setContent} />;
      case 'works':
        return <WorksEditor content={content} onChange={setContent} />;
      case 'articles':
        return <ArticlesEditor content={content} onChange={setContent} />;
      case 'profile':
        return <ProfileEditor content={content} onChange={setContent} />;
      case 'brief':
        return <OnboardingEditor content={content} onChange={setContent} />;
      case 'privacy':
      case 'terms':
        return <LegalEditor content={content} onChange={setContent} />;
      default:
        return <GenericEditor content={content} onChange={setContent} />;
    }
  })();

  const tabs = [
    { id: 'content', label: '✏️ Page Content' },
    { id: 'seo', label: '🔍 SEO & Settings' },
  ] as const;

  return (
    <AdminPage>
      <AdminPageHeader
        icon={FileText}
        title={`Editing: ${page.title}`}
        subtitle={`/${page.slug} · ${page.is_published ? 'Published' : 'Draft'}`}
        accent={C.purple}
        actions={
          <div className="flex items-center gap-2">
            <GhostBtn icon={ArrowLeft} onClick={() => navigate('/bossman/pages')}>
              Back
            </GhostBtn>
            {page.is_published && (
              <GhostBtn icon={Eye} onClick={() => window.open(`/${page.slug}`, '_blank')}>
                Preview
              </GhostBtn>
            )}
            <PrimaryBtn icon={Save} onClick={handleSave} disabled={saving}>
              {saving ? 'Saving…' : 'Save Page'}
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

      {/* Content Tab */}
      {activeTab === 'content' && <div className="space-y-4">{contentEditor}</div>}

      {/* SEO Tab */}
      {activeTab === 'seo' && (
        <div className="space-y-4">
          <SeoTab data={page} onChange={(k, v) => setMeta(k, v)} slug={page.slug} />
          <div
            className="p-5 rounded-2xl"
            style={{ background: C.surface, border: `1px solid ${C.border}` }}
          >
            <p className="text-sm font-medium mb-3" style={{ color: C.textSoft }}>
              Page Settings
            </p>
            <Toggle
              checked={page.is_published === 1 || page.is_published === true}
              onChange={(v) => setMeta('is_published', v ? 1 : 0)}
              label="Published — visible to the public"
            />
          </div>
        </div>
      )}

      <div className="flex justify-end gap-2 pt-2">
        <GhostBtn onClick={() => navigate('/bossman/pages')}>Cancel</GhostBtn>
        <PrimaryBtn icon={Save} onClick={handleSave} disabled={saving}>
          {saving ? 'Saving…' : 'Save Page'}
        </PrimaryBtn>
      </div>
    </AdminPage>
  );
}
