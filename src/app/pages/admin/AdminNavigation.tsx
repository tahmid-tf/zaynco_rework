import { useState, useEffect } from 'react';
import {
  Navigation2,
  Plus,
  Save,
  Trash2,
  GripVertical,
  Eye,
  EyeOff,
  PanelLeft,
  Columns,
} from 'lucide-react';
import {
  AdminPage,
  AdminPageHeader,
  AdminCard,
  AdminCardHeader,
  PrimaryBtn,
  GhostBtn,
  DangerIconBtn,
  Toast,
  EmptyState,
  C,
  authHeader,
  jsonHeader,
} from './_adminUI';

type Location = 'header' | 'footer';
type FooterSection = 'services' | 'company' | null;

interface NavLink {
  id: string;
  label: string;
  url: string;
  order_index: number;
  parent_id: string | null;
  is_active: number;
  location: Location;
  footer_section: FooterSection;
}

interface GroupDef {
  key: string;
  title: string;
  subtitle: string;
  icon: any;
  accent: string;
  location: Location;
  footer_section: FooterSection;
}

const GROUPS: GroupDef[] = [
  {
    key: 'header',
    title: 'Header Navigation',
    subtitle: 'Top menu — drag to reorder',
    icon: Navigation2,
    accent: C.purple,
    location: 'header',
    footer_section: null,
  },
  {
    key: 'services',
    title: 'Footer · Services Column',
    subtitle: 'Links under the Services heading',
    icon: Columns,
    accent: C.blue,
    location: 'footer',
    footer_section: 'services',
  },
  {
    key: 'company',
    title: 'Footer · Company Column',
    subtitle: 'Links under the Company heading',
    icon: PanelLeft,
    accent: C.green,
    location: 'footer',
    footer_section: 'company',
  },
];

export function AdminNavigation() {
  const [links, setLinks] = useState<NavLink[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dragId, setDragId] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    fetchLinks();
  }, []);

  const fetchLinks = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/bossman/navigation', { headers: authHeader() });
      if (res.ok) {
        const data = (await res.json()) as any[];
        setLinks(
          data.map((l) => ({
            id: l.id,
            label: l.label,
            url: l.url,
            order_index: l.order_index ?? 0,
            parent_id: l.parent_id ?? null,
            is_active: l.is_active ? 1 : 0,
            location: (l.location as Location) || 'header',
            footer_section: (l.footer_section as FooterSection) ?? null,
          })),
        );
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const groupLinks = (g: GroupDef) =>
    links
      .filter(
        (l) =>
          l.location === g.location && (l.footer_section ?? null) === (g.footer_section ?? null),
      )
      .sort((a, b) => a.order_index - b.order_index);

  const handleAdd = (g: GroupDef) => {
    const sameGroup = groupLinks(g);
    setLinks((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        label: g.footer_section === 'services' ? 'New Service' : 'New Link',
        url: '/',
        order_index: sameGroup.length,
        parent_id: null,
        is_active: 1,
        location: g.location,
        footer_section: g.footer_section,
      },
    ]);
  };

  const handleRemove = async (id: string) => {
    // Only the server can delete persisted rows; new (unsaved) ones just drop from state.
    await fetch(`/api/bossman/navigation/${id}`, { method: 'DELETE', headers: authHeader() }).catch(
      console.error,
    );
    setLinks((prev) => prev.filter((l) => l.id !== id));
  };

  const update = (id: string, field: keyof NavLink, value: any) =>
    setLinks((prev) => prev.map((l) => (l.id === id ? { ...l, [field]: value } : l)));

  // Reorder within a group via native HTML5 drag-and-drop
  const handleDrop = (g: GroupDef, targetId: string) => {
    if (!dragId || dragId === targetId) {
      setDragId(null);
      return;
    }
    const ids = groupLinks(g).map((l) => l.id);
    const from = ids.indexOf(dragId);
    const to = ids.indexOf(targetId);
    setDragId(null);
    if (from < 0 || to < 0) return;
    ids.splice(from, 1);
    ids.splice(to, 0, dragId);
    setLinks((prev) => {
      const next = [...prev];
      ids.forEach((id, i) => {
        const idx = next.findIndex((l) => l.id === id);
        if (idx >= 0) next[idx] = { ...next[idx], order_index: i };
      });
      return next;
    });
  };

  const handleSave = async () => {
    setSaving(true);
    setMsg(null);
    try {
      for (const link of links) {
        await fetch('/api/bossman/navigation', {
          method: 'POST',
          headers: jsonHeader(),
          body: JSON.stringify(link),
        });
      }
      setMsg({ type: 'success', text: 'Navigation saved successfully!' });
      setTimeout(() => setMsg(null), 3000);
    } catch {
      setMsg({ type: 'error', text: 'Failed to save navigation.' });
    } finally {
      setSaving(false);
    }
  };

  const renderRow = (link: NavLink, g: GroupDef, draggable: boolean) => (
    <div
      key={link.id}
      draggable={draggable}
      onDragStart={() => draggable && setDragId(link.id)}
      onDragOver={(e) => draggable && e.preventDefault()}
      onDrop={() => draggable && handleDrop(g, link.id)}
      onDragEnd={() => setDragId(null)}
      className="group grid grid-cols-[32px_1fr_1fr_84px_40px] gap-3 items-center px-3 py-2.5 rounded-xl transition-all"
      style={{
        background: dragId === link.id ? 'rgba(39,118,234,0.08)' : 'rgba(255,255,255,0.02)',
        border: `1px solid ${dragId === link.id ? 'rgba(39,118,234,0.5)' : C.border}`,
        opacity: dragId === link.id ? 0.6 : 1,
        cursor: draggable ? 'grab' : 'default',
      }}
    >
      <GripVertical
        size={14}
        style={{
          color: draggable ? C.textMuted : 'transparent',
          cursor: draggable ? 'grab' : 'default',
        }}
        aria-hidden={!draggable}
      />

      <input
        type="text"
        value={link.label}
        onChange={(e) => update(link.id, 'label', e.target.value)}
        className="w-full px-3 py-1.5 rounded-lg text-sm text-white focus:outline-none transition-all"
        style={{ background: 'rgba(255,255,255,0.04)', border: `1px solid ${C.border}` }}
        onFocus={(e) => (e.target.style.borderColor = 'rgba(39,118,234,0.5)')}
        onBlur={(e) => (e.target.style.borderColor = C.border)}
        placeholder="Label"
      />

      <input
        type="text"
        value={link.url}
        onChange={(e) => update(link.id, 'url', e.target.value)}
        className="w-full px-3 py-1.5 rounded-lg text-sm font-mono focus:outline-none transition-all"
        style={{
          background: 'rgba(255,255,255,0.04)',
          border: `1px solid ${C.border}`,
          color: C.textSoft,
        }}
        onFocus={(e) => (e.target.style.borderColor = 'rgba(39,118,234,0.5)')}
        onBlur={(e) => (e.target.style.borderColor = C.border)}
        placeholder="/path"
      />

      <button
        onClick={() => update(link.id, 'is_active', link.is_active === 1 ? 0 : 1)}
        className="flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-xs font-medium transition-all"
        style={
          link.is_active === 1
            ? {
                background: 'rgba(16,185,129,0.12)',
                border: '1px solid rgba(16,185,129,0.25)',
                color: C.green,
              }
            : {
                background: 'rgba(255,255,255,0.04)',
                border: `1px solid ${C.border}`,
                color: C.textMuted,
              }
        }
      >
        {link.is_active === 1 ? <Eye size={11} /> : <EyeOff size={11} />}
        {link.is_active === 1 ? 'Visible' : 'Hidden'}
      </button>

      <DangerIconBtn icon={Trash2} onClick={() => handleRemove(link.id)} />
    </div>
  );

  const renderGroup = (g: GroupDef) => {
    const items = groupLinks(g);
    const draggable = g.location === 'header'; // drag-to-reorder applies to header
    return (
      <AdminCard key={g.key} noPad>
        <AdminCardHeader
          icon={g.icon}
          title={g.title}
          accent={g.accent}
          actions={
            <div className="flex items-center gap-2">
              <span
                className="text-[0.68rem] font-mono px-2 py-1 rounded"
                style={{ background: 'rgba(255,255,255,0.05)', color: C.textMuted }}
              >
                {items.length} link{items.length === 1 ? '' : 's'}
              </span>
              <button
                onClick={() => handleAdd(g)}
                className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold transition-all"
                style={{
                  background: `${g.accent}1f`,
                  border: `1px solid ${g.accent}55`,
                  color: g.accent,
                }}
              >
                <Plus size={12} /> Add
              </button>
            </div>
          }
        />

        {loading ? (
          <div className="p-5 space-y-3">
            {[...Array(3)].map((_, i) => (
              <div
                key={i}
                className="h-14 rounded-xl animate-pulse"
                style={{ background: 'rgba(255,255,255,0.04)' }}
              />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="py-10">
            <EmptyState
              icon={g.icon}
              title={`No ${g.footer_section ? g.footer_section : 'header'} links yet`}
              subtitle="Add links to display them here"
            />
          </div>
        ) : (
          <div className="p-3 space-y-2">
            {g.location === 'header' && (
              <div className="grid grid-cols-[32px_1fr_1fr_84px_40px] gap-3 px-3 pb-1">
                {['', 'Label', 'URL / Path', 'Visibility', ''].map((h, i) => (
                  <span
                    key={i}
                    className="text-[0.65rem] uppercase tracking-wider"
                    style={{ color: C.textMuted }}
                  >
                    {h}
                  </span>
                ))}
              </div>
            )}
            {items.map((link) => renderRow(link, g, draggable))}
          </div>
        )}
      </AdminCard>
    );
  };

  return (
    <AdminPage>
      <AdminPageHeader
        icon={Navigation2}
        title="Navigation Menu"
        subtitle={`${links.filter((l) => l.is_active).length} active · ${links.length} total`}
        accent={C.purple}
        actions={
          <PrimaryBtn icon={Save} onClick={handleSave} disabled={saving}>
            {saving ? 'Saving...' : 'Save All'}
          </PrimaryBtn>
        }
      />

      {msg && <Toast msg={msg} />}

      <div className="space-y-4">{GROUPS.map(renderGroup)}</div>

      <div
        className="px-5 py-4 rounded-xl text-xs flex items-center gap-2"
        style={{
          background: 'rgba(39,118,234,0.06)',
          border: `1px solid rgba(39,118,234,0.15)`,
          color: C.textMuted,
        }}
      >
        <Navigation2 size={12} style={{ color: C.blue, flexShrink: 0 }} />
        Changes save on <strong style={{ color: C.blue }}>&nbsp;Save All</strong>. In the Header
        group, drag the grip handle to reorder — sequence reflects in the site header.
      </div>
    </AdminPage>
  );
}
