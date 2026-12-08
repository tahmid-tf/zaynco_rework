import { useState, useEffect } from 'react';
import {
  Award,
  Plus,
  Save,
  Trash2,
  ChevronUp,
  ChevronDown,
  Image as ImageIcon,
} from 'lucide-react';
import {
  AdminPage,
  AdminPageHeader,
  AdminCard,
  PrimaryBtn,
  DangerIconBtn,
  IconBtn,
  Toast,
  EmptyState,
  authHeader,
  jsonHeader,
  inputCls,
  inputStyle,
  inputFocus,
  inputBlur,
  preview,
  onPreviewError,
} from './_adminUI';
import { MediaLibraryPicker } from './AdminMedia';

interface ClientItem {
  name: string;
  logo: string;
  desc?: string;
  url?: string;
}

export function AdminClients() {
  const [items, setItems] = useState<ClientItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [pickerIndex, setPickerIndex] = useState<number | null>(null);
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    fetchClients();
  }, []);

  const fetchClients = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/bossman/clients', { headers: authHeader() });
      if (res.ok) {
        const data = await res.json();
        setItems(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = () => {
    setItems((prev) => [
      ...prev,
      {
        name: 'New Client',
        logo: '',
        desc: 'Enterprise Client',
        url: '',
      },
    ]);
  };

  const handleUpdate = (idx: number, patch: Partial<ClientItem>) => {
    setItems((prev) => prev.map((item, i) => (i === idx ? { ...item, ...patch } : item)));
  };

  const handleRemove = (idx: number) => {
    setItems((prev) => prev.filter((_, i) => i !== idx));
  };

  const move = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    const temp = next[idx];
    next[idx] = next[target];
    next[target] = temp;
    setItems(next);
  };

  const handleSave = async () => {
    setSaving(true);
    setMsg(null);
    try {
      const res = await fetch('/api/bossman/clients', {
        method: 'PUT',
        headers: jsonHeader(),
        body: JSON.stringify({ items }),
      });
      if (res.ok) {
        setMsg({ type: 'success', text: 'Valued Clients updated successfully!' });
      } else {
        setMsg({ type: 'error', text: 'Failed to update clients' });
      }
    } catch (err) {
      console.error(err);
      setMsg({ type: 'error', text: 'Network error saving clients' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminPage>
      <Toast msg={msg} />

      <AdminPageHeader
        icon={Award}
        title="Our Valued Clients"
        subtitle="Manage client logos displayed in the 'Our Valued Clients' marquee across the website."
        actions={
          <div className="flex items-center gap-3">
            <button
              onClick={handleAdd}
              className="px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all text-[#0b1a33]"
              style={{ background: 'rgba(26,60,120,0.096)', border: '1px solid rgba(26,60,120,0.16)' }}
            >
              <Plus size={14} /> Add Client
            </button>
            <PrimaryBtn onClick={handleSave} disabled={saving}>
              <Save size={14} /> {saving ? 'Saving...' : 'Save Changes'}
            </PrimaryBtn>
          </div>
        }
      />

      {loading ? (
        <div className="py-20 text-center text-xs text-[#4b5a71]">Loading clients...</div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={Award}
          title="No Clients Added"
          subtitle="Add client logos to display your track record of success."
        />
      ) : (
        <div className="space-y-4">
          {items.map((item, idx) => (
            <AdminCard key={idx} className="p-4 sm:p-5">
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                {/* Logo Preview & Picker */}
                <div
                  onClick={() => setPickerIndex(idx)}
                  className="w-20 h-16 rounded-xl border border-[#1a3c78]/[0.14] flex items-center justify-center bg-[#f5f8fc] overflow-hidden cursor-pointer group relative flex-shrink-0"
                >
                  {item.logo ? (
                    <img
                      src={preview(item.logo)}
                      onError={onPreviewError}
                      alt={item.name}
                      className="w-full h-full object-contain p-2 group-hover:scale-105 transition-transform"
                    />
                  ) : (
                    <div className="text-center">
                      <ImageIcon size={20} className="mx-auto text-[#6b7a90] group-hover:text-[#0b1a33] transition-colors" />
                      <span className="text-[0.65rem] text-[#6b7a90] block mt-1">Choose</span>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-white/85 opacity-0 group-hover:opacity-100 flex items-center justify-center text-[0.65rem] text-[#0b1a33] font-medium transition-opacity">
                    Change
                  </div>
                </div>

                {/* Form fields */}
                <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-3 w-full">
                  <div>
                    <label className="text-[0.68rem] font-mono text-[#4b5a71] uppercase block mb-1">
                      Client Name
                    </label>
                    <input
                      type="text"
                      value={item.name || ''}
                      onChange={(e) => handleUpdate(idx, { name: e.target.value })}
                      placeholder="e.g. Apex Global Corp"
                      className={inputCls}
                      style={inputStyle}
                      onFocus={inputFocus}
                      onBlur={inputBlur}
                    />
                  </div>

                  <div>
                    <label className="text-[0.68rem] font-mono text-[#4b5a71] uppercase block mb-1">
                      Industry / Subtitle
                    </label>
                    <input
                      type="text"
                      value={item.desc || ''}
                      onChange={(e) => handleUpdate(idx, { desc: e.target.value })}
                      placeholder="e.g. FinTech Platform"
                      className={inputCls}
                      style={inputStyle}
                      onFocus={inputFocus}
                      onBlur={inputBlur}
                    />
                  </div>

                  <div>
                    <label className="text-[0.68rem] font-mono text-[#4b5a71] uppercase block mb-1">
                      Logo URL or Upload
                    </label>
                    <input
                      type="text"
                      value={item.logo || ''}
                      onChange={(e) => handleUpdate(idx, { logo: e.target.value })}
                      placeholder="/uploads/... or https://..."
                      className={inputCls}
                      style={inputStyle}
                      onFocus={inputFocus}
                      onBlur={inputBlur}
                    />
                  </div>
                </div>

                {/* Controls */}
                <div className="flex items-center gap-1 self-end sm:self-center flex-shrink-0">
                  <IconBtn icon={ChevronUp} onClick={() => move(idx, -1)} title="Move Up" />
                  <IconBtn icon={ChevronDown} onClick={() => move(idx, 1)} title="Move Down" />
                  <DangerIconBtn icon={Trash2} onClick={() => handleRemove(idx)} title="Delete Client" />
                </div>
              </div>
            </AdminCard>
          ))}
        </div>
      )}

      {/* Media Picker Modal */}
      {pickerIndex !== null && (
        <MediaLibraryPicker
          onSelect={(media: any) => {
            const selectedUrl = typeof media === 'string' ? media : media?.url || '';
            handleUpdate(pickerIndex, { logo: selectedUrl });
            setPickerIndex(null);
          }}
          onClose={() => setPickerIndex(null)}
        />
      )}
    </AdminPage>
  );
}
