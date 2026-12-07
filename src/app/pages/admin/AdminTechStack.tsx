import { useState, useEffect } from 'react';
import {
  Cpu,
  Plus,
  Save,
  Trash2,
  ChevronUp,
  ChevronDown,
  Eye,
  EyeOff,
  Image as ImageIcon,
} from 'lucide-react';
import {
  AdminPage,
  AdminPageHeader,
  AdminCard,
  AdminCardHeader,
  PrimaryBtn,
  DangerIconBtn,
  IconBtn,
  Toast,
  EmptyState,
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

interface TechItem {
  id: string;
  name: string;
  color: string;
  logo: string | null;
  categories: string;
  order_index: number;
  is_active: number;
}

// Safe unique id — crypto.randomUUID only exists in secure contexts (https/localhost).
const uid = () =>
  typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : `id-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

export function AdminTechStack() {
  const [items, setItems] = useState<TechItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [pickerFor, setPickerFor] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [categoriesList, setCategoriesList] = useState<any[]>([]);

  useEffect(() => {
    fetch('/api/categories/public/tech_stacks')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setCategoriesList(data);
      })
      .catch(console.error);
    fetchItems();
  }, []);

  const fetchItems = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/bossman/tech-stack', { headers: authHeader() });
      if (res.ok) setItems(await res.json());
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const sorted = [...items].sort((a, b) => a.order_index - b.order_index);

  const reindex = (arr: TechItem[]) => arr.map((it, i) => ({ ...it, order_index: i }));

  const update = (id: string, patch: Partial<TechItem>) =>
    setItems((prev) => reindex(prev.map((it) => (it.id === id ? { ...it, ...patch } : it))));

  const handleAdd = () =>
    setItems((prev) =>
      reindex([
        ...prev,
        {
          id: uid(),
          name: 'New Tech',
          color: '#1a56c0',
          logo: null,
          categories: '',
          order_index: prev.length,
          is_active: 1,
        },
      ]),
    );

  const move = (id: string, dir: -1 | 1) => {
    const idx = sorted.findIndex((it) => it.id === id);
    const j = idx + dir;
    if (j < 0 || j >= sorted.length) return;
    const next = sorted.slice();
    [next[idx], next[j]] = [next[j], next[idx]];
    setItems(reindex(next));
  };

  const handleRemove = async (id: string) => {
    await fetch(`/api/bossman/tech-stack/${id}`, { method: 'DELETE', headers: authHeader() }).catch(
      console.error,
    );
    setItems((prev) => reindex(prev.filter((it) => it.id !== id)));
  };

  const handleSave = async () => {
    setSaving(true);
    setMsg(null);
    try {
      let failed = 0;
      for (const it of items) {
        const res = await fetch('/api/bossman/tech-stack', {
          method: 'POST',
          headers: jsonHeader(),
          body: JSON.stringify(it),
        });
        if (!res.ok) failed++;
      }
      if (failed) setMsg({ type: 'error', text: `${failed} item(s) failed to save.` });
      else setMsg({ type: 'success', text: 'Tech stack saved!' });
      setTimeout(() => setMsg(null), 3000);
    } catch {
      setMsg({ type: 'error', text: 'Failed to save.' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminPage>
      <AdminPageHeader
        icon={Cpu}
        title="Tech Stack"
        subtitle={`${items.filter((i) => i.is_active).length} active · ${items.length} total · shown on homepage`}
        accent={C.blue}
        actions={
          <div className="flex items-center gap-2">
            <PrimaryBtn icon={Plus} onClick={handleAdd}>
              Add
            </PrimaryBtn>
            <PrimaryBtn icon={Save} onClick={handleSave} disabled={saving}>
              {saving ? 'Saving...' : 'Save All'}
            </PrimaryBtn>
          </div>
        }
      />

      {msg && <Toast msg={msg} />}

      <AdminCard noPad>
        <AdminCardHeader
          icon={Cpu}
          title="Technologies"
          accent={C.purple}
          actions={
            <span
              className="text-[0.68rem] font-mono px-2 py-1 rounded"
              style={{ background: 'rgba(26,60,120,0.08)', color: C.textMuted }}
            >
              {items.length}
            </span>
          }
        />

        {loading ? (
          <div className="p-5 space-y-3">
            {[...Array(6)].map((_, i) => (
              <div
                key={i}
                className="h-14 rounded-xl animate-pulse"
                style={{ background: 'rgba(26,60,120,0.064)' }}
              />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="py-16">
            <EmptyState
              icon={Cpu}
              title="No tech items"
              subtitle="Add technologies to display on the homepage"
            />
          </div>
        ) : (
          <div className="p-3 space-y-2">
            <div className="grid grid-cols-[24px_48px_1fr_110px_1.2fr_84px_80px] gap-2 px-3 pb-1">
              {['', 'Logo', 'Name', 'Color', 'Categories', 'Visible', ''].map((h, i) => (
                <span
                  key={i}
                  className="text-[0.65rem] uppercase tracking-wider"
                  style={{ color: C.textMuted }}
                >
                  {h}
                </span>
              ))}
            </div>

            {sorted.map((it) => (
              <div
                key={it.id}
                className="grid grid-cols-[24px_48px_1fr_110px_1.2fr_84px_80px] gap-2 items-center px-3 py-2 rounded-xl"
                style={{ background: 'rgba(26,60,120,0.032)', border: `1px solid ${C.border}` }}
              >
                {/* reorder */}
                <div className="flex flex-col">
                  <button
                    onClick={() => move(it.id, -1)}
                    className="text-[#6b7a90] hover:text-[#0b1a33]"
                    title="Move up"
                  >
                    <ChevronUp size={13} />
                  </button>
                  <button
                    onClick={() => move(it.id, 1)}
                    className="text-[#6b7a90] hover:text-[#0b1a33]"
                    title="Move down"
                  >
                    <ChevronDown size={13} />
                  </button>
                </div>

                {/* logo */}
                <button
                  onClick={() => setPickerFor(it.id)}
                  className="w-11 h-11 rounded-lg flex items-center justify-center overflow-hidden transition-all hover:opacity-80"
                  style={{ background: 'rgba(26,60,120,0.064)', border: `1px solid ${C.border}` }}
                  title="Pick logo"
                >
                  {preview(it.logo) ? (
                    <img
                      src={preview(it.logo)!}
                      alt=""
                      className="w-full h-full object-contain"
                      onError={(e) => ((e.target as HTMLImageElement).style.opacity = '0')}
                    />
                  ) : (
                    <ImageIcon size={14} style={{ color: C.textMuted }} />
                  )}
                </button>

                {/* name */}
                <input
                  type="text"
                  value={it.name}
                  onChange={(e) => update(it.id, { name: e.target.value })}
                  className="w-full px-3 py-1.5 rounded-lg text-sm text-[#0b1a33]"
                  style={{ background: 'rgba(26,60,120,0.064)', border: `1px solid ${C.border}` }}
                  onFocus={inputFocus}
                  onBlur={inputBlur}
                />

                {/* color */}
                <input
                  type="color"
                  value={/^#[0-9a-fA-F]{6}$/.test(it.color) ? it.color : '#2776ea'}
                  onChange={(e) => update(it.id, { color: e.target.value })}
                  className="w-full h-9 rounded-lg cursor-pointer"
                  style={{ background: 'transparent', border: `1px solid ${C.border}`, padding: 2 }}
                />

                {/* categories */}
                <div className="flex flex-col gap-1.5 w-full">
                  <select
                    value=""
                    onChange={(e) => {
                      if (!e.target.value) return;
                      const current = it.categories
                        ? it.categories
                            .split(',')
                            .map((c) => c.trim())
                            .filter(Boolean)
                        : [];
                      if (!current.includes(e.target.value)) {
                        update(it.id, { categories: [...current, e.target.value].join(', ') });
                      }
                      e.target.value = '';
                    }}
                    className="w-full bg-[#f5f8fc] text-xs text-[#0b1a33] border border-[#1a3c78]/[0.08] rounded-lg px-2 py-1.5 focus:outline-none cursor-pointer"
                  >
                    <option value="">+ Add category...</option>
                    {categoriesList.map((c) => (
                      <option key={c.id} value={c.slug}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                  <div className="flex flex-wrap gap-1">
                    {(it.categories || '')
                      .split(',')
                      .map((c) => c.trim())
                      .filter(Boolean)
                      .map((c) => {
                        const catObj = categoriesList.find((cat) => cat.slug === c);
                        const name = catObj ? catObj.name : c;
                        return (
                          <span
                            key={c}
                            role="button"
                            tabIndex={0}
                            aria-label={`Remove category ${name}`}
                            onClick={() => {
                              const current = it.categories
                                .split(',')
                                .map((x) => x.trim())
                                .filter(Boolean);
                              update(it.id, {
                                categories: current.filter((x) => x !== c).join(', '),
                              });
                            }}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                const current = it.categories
                                  .split(',')
                                  .map((x) => x.trim())
                                  .filter(Boolean);
                                update(it.id, {
                                  categories: current.filter((x) => x !== c).join(', '),
                                });
                              }
                            }}
                            className="px-1.5 py-0.5 rounded bg-[#1a56c0]/15 text-[#1a56c0] hover:bg-red-500/10 hover:text-red-600 cursor-pointer text-[9px] font-medium transition-colors"
                            title="Click to remove"
                          >
                            {name} ×
                          </span>
                        );
                      })}
                  </div>
                </div>

                {/* visibility */}
                <button
                  onClick={() => update(it.id, { is_active: it.is_active ? 0 : 1 })}
                  className="flex items-center justify-center gap-1 px-2 py-1.5 rounded-lg text-xs font-medium"
                  style={
                    it.is_active
                      ? {
                          background: 'rgba(16,185,129,0.12)',
                          border: '1px solid rgba(16,185,129,0.25)',
                          color: C.green,
                        }
                      : {
                          background: 'rgba(26,60,120,0.064)',
                          border: `1px solid ${C.border}`,
                          color: C.textMuted,
                        }
                  }
                >
                  {it.is_active ? <Eye size={11} /> : <EyeOff size={11} />}
                </button>

                {/* delete */}
                <div className="flex justify-end">
                  <DangerIconBtn icon={Trash2} onClick={() => handleRemove(it.id)} />
                </div>
              </div>
            ))}
          </div>
        )}
      </AdminCard>

      <div
        className="px-5 py-4 rounded-xl text-xs flex items-center gap-2"
        style={{
          background: 'rgba(26,86,192,0.06)',
          border: `1px solid rgba(26,86,192,0.15)`,
          color: C.textMuted,
        }}
      >
        <Cpu size={12} style={{ color: C.blue, flexShrink: 0 }} />
        Changes save on <strong style={{ color: C.blue }}>&nbsp;Save All</strong>. Use ↑/↓ to set
        display order. Categories = comma-separated IDs (frontend, backend, mobile, database,
        analytics, ai).
      </div>

      {pickerFor && (
        <MediaLibraryPicker
          onClose={() => setPickerFor(null)}
          onSelect={(_url, item) => {
            update(pickerFor, { logo: item?.url || _url });
            setPickerFor(null);
          }}
        />
      )}
    </AdminPage>
  );
}
