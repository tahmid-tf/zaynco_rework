import { useState, useEffect } from 'react';
import {
  Handshake,
  Plus,
  Save,
  Trash2,
  ChevronUp,
  ChevronDown,
  Image as ImageIcon,
  ExternalLink,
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
  C,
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

interface PartnerItem {
  name: string;
  logo: string;
  desc?: string;
  url?: string;
}

export function AdminPartners() {
  const [items, setItems] = useState<PartnerItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [pickerIndex, setPickerIndex] = useState<number | null>(null);
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    fetchPartners();
  }, []);

  const fetchPartners = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/bossman/partners', { headers: authHeader() });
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
        name: 'New Partner',
        logo: '',
        desc: 'Strategic Tech Partner',
        url: '',
      },
    ]);
  };

  const handleUpdate = (idx: number, patch: Partial<PartnerItem>) => {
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
      const res = await fetch('/api/bossman/partners', {
        method: 'PUT',
        headers: jsonHeader(),
        body: JSON.stringify({ items }),
      });
      if (res.ok) {
        setMsg({ type: 'success', text: 'Partners updated successfully!' });
      } else {
        setMsg({ type: 'error', text: 'Failed to update partners' });
      }
    } catch (err) {
      console.error(err);
      setMsg({ type: 'error', text: 'Network error saving partners' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminPage>
      <Toast msg={msg} />

      <AdminPageHeader
        icon={Handshake}
        title="Our Partners"
        subtitle="Manage strategic ecosystem partner logos displayed on the Company Profile and across the website."
        actions={
          <div className="flex items-center gap-3">
            <button
              onClick={handleAdd}
              className="px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all text-[#0b1a33]"
              style={{ background: 'rgba(26,60,120,0.096)', border: '1px solid rgba(26,60,120,0.16)' }}
            >
              <Plus size={14} /> Add Partner
            </button>
            <PrimaryBtn onClick={handleSave} disabled={saving}>
              <Save size={14} /> {saving ? 'Saving...' : 'Save Changes'}
            </PrimaryBtn>
          </div>
        }
      />

      {loading ? (
        <div className="py-20 text-center text-xs text-[#4b5a71]">Loading partners...</div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={Handshake}
          title="No Partners Added"
          subtitle="Add partner brand logos to showcase your strategic ecosystem."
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
                      Partner Name
                    </label>
                    <input
                      type="text"
                      value={item.name || ''}
                      onChange={(e) => handleUpdate(idx, { name: e.target.value })}
                      placeholder="e.g. AWS Partner Network"
                      className={inputCls}
                      style={inputStyle}
                      onFocus={inputFocus}
                      onBlur={inputBlur}
                    />
                  </div>

                  <div>
                    <label className="text-[0.68rem] font-mono text-[#4b5a71] uppercase block mb-1">
                      Description / Subtitle
                    </label>
                    <input
                      type="text"
                      value={item.desc || ''}
                      onChange={(e) => handleUpdate(idx, { desc: e.target.value })}
                      placeholder="e.g. Cloud Infrastructure"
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
                  <DangerIconBtn icon={Trash2} onClick={() => handleRemove(idx)} title="Delete Partner" />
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
