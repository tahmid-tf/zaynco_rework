import { useState, useEffect } from 'react';
import {
  Globe,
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

interface CountryItem {
  name: string;
  flag: string;
}

export function AdminCountries() {
  const [items, setItems] = useState<CountryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [pickerIndex, setPickerIndex] = useState<number | null>(null);
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    fetchCountries();
  }, []);

  const fetchCountries = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/bossman/countries', { headers: authHeader() });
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
        name: 'New Country',
        flag: 'https://flagcdn.com/w160/us.png',
      },
    ]);
  };

  const handleUpdate = (idx: number, patch: Partial<CountryItem>) => {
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
      const res = await fetch('/api/bossman/countries', {
        method: 'PUT',
        headers: jsonHeader(),
        body: JSON.stringify({ items }),
      });
      if (res.ok) {
        setMsg({ type: 'success', text: 'Countries updated and synced across site successfully!' });
      } else {
        setMsg({ type: 'error', text: 'Failed to update countries' });
      }
    } catch (err) {
      console.error(err);
      setMsg({ type: 'error', text: 'Network error saving countries' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminPage>
      <Toast msg={msg} />

      <AdminPageHeader
        icon={Globe}
        title="Countries We Worked In"
        subtitle="Manage country flags and names displayed in the global footprint marquee on the Home and About pages."
        actions={
          <div className="flex items-center gap-3">
            <button
              onClick={handleAdd}
              className="px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all text-[#0b1a33]"
              style={{ background: 'rgba(26,60,120,0.096)', border: '1px solid rgba(26,60,120,0.16)' }}
            >
              <Plus size={14} /> Add Country
            </button>
            <PrimaryBtn onClick={handleSave} disabled={saving}>
              <Save size={14} /> {saving ? 'Saving...' : 'Save Changes'}
            </PrimaryBtn>
          </div>
        }
      />

      {loading ? (
        <div className="py-20 text-center text-xs text-[#4b5a71]">Loading countries...</div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={Globe}
          title="No Countries Added"
          subtitle="Add country flags and names to showcase your global client footprint."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {items.map((item, idx) => (
            <AdminCard key={idx} className="p-4">
              <div className="flex items-center gap-3">
                {/* Flag Preview & Picker */}
                <div
                  onClick={() => setPickerIndex(idx)}
                  className="w-16 h-12 rounded-xl border border-[#1a3c78]/[0.14] flex items-center justify-center bg-[#f5f8fc] overflow-hidden cursor-pointer group relative flex-shrink-0"
                >
                  {item.flag ? (
                    <img
                      src={preview(item.flag)}
                      onError={onPreviewError}
                      alt={item.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    />
                  ) : (
                    <div className="text-center">
                      <ImageIcon size={18} className="mx-auto text-[#6b7a90] group-hover:text-[#0b1a33] transition-colors" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-white/85 opacity-0 group-hover:opacity-100 flex items-center justify-center text-[0.6rem] text-[#0b1a33] font-medium transition-opacity">
                    Change
                  </div>
                </div>

                {/* Form fields */}
                <div className="flex-1 space-y-2">
                  <div>
                    <input
                      type="text"
                      value={item.name || ''}
                      onChange={(e) => handleUpdate(idx, { name: e.target.value })}
                      placeholder="Country Name (e.g. Canada)"
                      className={inputCls}
                      style={inputStyle}
                      onFocus={inputFocus}
                      onBlur={inputBlur}
                    />
                  </div>

                  <div>
                    <input
                      type="text"
                      value={item.flag || ''}
                      onChange={(e) => handleUpdate(idx, { flag: e.target.value })}
                      placeholder="Flag URL or Upload path"
                      className={`${inputCls} text-xs py-1.5`}
                      style={inputStyle}
                      onFocus={inputFocus}
                      onBlur={inputBlur}
                    />
                  </div>
                </div>

                {/* Controls */}
                <div className="flex flex-col items-center gap-1 flex-shrink-0">
                  <IconBtn icon={ChevronUp} onClick={() => move(idx, -1)} title="Move Up" />
                  <IconBtn icon={ChevronDown} onClick={() => move(idx, 1)} title="Move Down" />
                  <DangerIconBtn icon={Trash2} onClick={() => handleRemove(idx)} title="Delete Country" />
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
            handleUpdate(pickerIndex, { flag: selectedUrl });
            setPickerIndex(null);
          }}
          onClose={() => setPickerIndex(null)}
        />
      )}
    </AdminPage>
  );
}
