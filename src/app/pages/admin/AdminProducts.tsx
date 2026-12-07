import { useState, useEffect } from 'react';
import { ShoppingBag, Plus, Edit, Trash2, CheckCircle, X, ChevronDown } from 'lucide-react';
import {
  AdminPage,
  AdminPageHeader,
  AdminCard,
  AdminCardHeader,
  AdminTable,
  AdminTr,
  AdminTd,
  SkeletonRows,
  EmptyState,
  PrimaryBtn,
  GhostBtn,
  DangerIconBtn,
  IconBtn,
  StatusBadge,
  Toggle,
  Field,
  C,
  authHeader,
  jsonHeader,
  inputCls,
  inputStyle,
  inputFocus,
  inputBlur,
  useAdminDialog,
  AdminDialog,
} from './_adminUI';

export function AdminProducts() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<any | null>(null);
  const [saving, setSaving] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);
  const { dialog, showAlert, showConfirm } = useAdminDialog();

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/bossman/products', { headers: authHeader() });
      if (res.ok) {
        const data = await res.json();
        setProducts(Array.isArray(data) ? data : []);
      } else {
        setProducts([]);
      }
    } catch (err) {
      console.error(err);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = () =>
    setEditing({
      id: '',
      title: 'New Package',
      description: '',
      price: 0,
      accent: '#2376ed',
      features_json: '[\n  "Feature 1",\n  "Feature 2"\n]',
      is_active: 1,
    });

  const handleSave = async () => {
    setSaving(true);
    const isNew = !editing.id;
    const url = isNew ? '/api/bossman/products' : `/api/bossman/products/${editing.id}`;
    try {
      const res = await fetch(url, {
        method: isNew ? 'POST' : 'PUT',
        headers: jsonHeader(),
        body: JSON.stringify({
          title: editing.title,
          description: editing.description,
          price: editing.price,
          accent: editing.accent || '#00E8FF',
          featuresJson: JSON.parse(editing.features_json || '[]'),
          isActive: editing.is_active,
        }),
      });
      if (res.ok) {
        setEditing(null);
        fetchProducts();
      }
    } catch (err) {
      console.error(err);
      await showAlert(
        'Save Error',
        'An error occurred while saving the package details.',
        '#be123c',
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    const confirmed = await showConfirm(
      'Delete Package',
      'Are you sure you want to permanently delete this pricing package? This action cannot be undone.',
      C.red,
      'Delete',
    );
    if (!confirmed) return;
    try {
      await fetch(`/api/bossman/products/${id}`, { method: 'DELETE', headers: authHeader() });
      fetchProducts();
    } catch (err) {
      console.error(err);
    }
  };

  const parseFeatures = (json: any): string[] => {
    try {
      return typeof json === 'string' ? JSON.parse(json) : Array.isArray(json) ? json : [];
    } catch {
      return [];
    }
  };

  const safeProducts = Array.isArray(products) ? products : [];

  return (
    <>
      <AdminPage>
        <AdminPageHeader
          icon={ShoppingBag}
          title="Packages & Products"
          subtitle={`${safeProducts.filter((p) => p.is_active).length} active · ${safeProducts.length} total`}
          accent={C.green}
          actions={
            <PrimaryBtn icon={Plus} onClick={handleCreate}>
              New Package
            </PrimaryBtn>
          }
        />

        {/* Edit / Create form */}
        {editing && (
          <AdminCard noPad>
            <AdminCardHeader
              icon={editing.id ? Edit : Plus}
              title={editing.id ? `Editing: ${editing.title}` : 'New Package'}
              accent={C.blue}
              actions={
                <button
                  onClick={() => setEditing(null)}
                  className="w-7 h-7 rounded-lg flex items-center justify-center text-[#4b5a71] hover:text-[#0b1a33] hover:bg-[#1a3c78]/[0.1] transition-all"
                >
                  <X size={14} />
                </button>
              }
            />
            <div className="p-5 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Field label="Package Title">
                  <input
                    type="text"
                    value={editing.title}
                    onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                    className={inputCls}
                    style={inputStyle}
                    onFocus={inputFocus}
                    onBlur={inputBlur}
                  />
                </Field>
                <Field label="Price (USD)">
                  <input
                    type="number"
                    value={editing.price}
                    onChange={(e) => setEditing({ ...editing, price: parseFloat(e.target.value) })}
                    className={inputCls}
                    style={inputStyle}
                    onFocus={inputFocus}
                    onBlur={inputBlur}
                    placeholder="0.00"
                  />
                </Field>
                <Field label="Accent Theme Color" hint="Pick a color for cards, buttons & glows">
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={editing.accent || '#00E8FF'}
                      onChange={(e) => setEditing({ ...editing, accent: e.target.value })}
                      className="w-10 h-10 rounded-xl cursor-pointer bg-transparent border-0"
                    />
                    <input
                      type="text"
                      value={editing.accent || '#00E8FF'}
                      onChange={(e) => setEditing({ ...editing, accent: e.target.value })}
                      className={inputCls}
                      style={inputStyle}
                      onFocus={inputFocus}
                      onBlur={inputBlur}
                      placeholder="#00E8FF"
                    />
                  </div>
                </Field>
                <Field label="Description" wide>
                  <textarea
                    value={editing.description || ''}
                    onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                    className={`${inputCls} min-h-[80px] resize-y`}
                    style={inputStyle}
                    onFocus={inputFocus}
                    onBlur={inputBlur}
                    placeholder="Short description visible on the website..."
                  />
                </Field>
                <Field
                  label="Features (JSON Array)"
                  hint='Example: ["Feature A", "Feature B"]'
                  wide
                >
                  <textarea
                    value={
                      typeof editing.features_json === 'string'
                        ? editing.features_json
                        : JSON.stringify(editing.features_json, null, 2)
                    }
                    onChange={(e) => setEditing({ ...editing, features_json: e.target.value })}
                    className={`${inputCls} min-h-[100px] resize-y font-mono text-xs`}
                    style={inputStyle}
                    onFocus={inputFocus}
                    onBlur={inputBlur}
                  />
                </Field>
                <div className="md:col-span-2">
                  <Toggle
                    checked={editing.is_active === 1 || editing.is_active === true}
                    onChange={(v) => setEditing({ ...editing, is_active: v ? 1 : 0 })}
                    label="Active — visible on the website"
                  />
                </div>
              </div>
              <div
                className="flex justify-end gap-2 pt-2 border-t"
                style={{ borderColor: C.border }}
              >
                <GhostBtn onClick={() => setEditing(null)}>Cancel</GhostBtn>
                <PrimaryBtn
                  onClick={handleSave}
                  disabled={saving}
                  icon={saving ? undefined : CheckCircle}
                >
                  {saving ? 'Saving...' : 'Save Package'}
                </PrimaryBtn>
              </div>
            </div>
          </AdminCard>
        )}

        {/* Products table */}
        <AdminTable
          headers={['Package', 'Price', 'Features', 'Status', 'Actions']}
          colCount={5}
          empty={
            !loading && safeProducts.length === 0 ? (
              <EmptyState
                icon={ShoppingBag}
                title="No packages yet"
                subtitle="Create your first pricing package"
              />
            ) : undefined
          }
        >
          {loading ? (
            <SkeletonRows rows={3} cols={5} />
          ) : (
            safeProducts.map((prod) => {
              const features = parseFeatures(prod.features_json);
              return (
                <>
                  <AdminTr
                    key={prod.id}
                    onClick={() => setExpanded(expanded === prod.id ? null : prod.id)}
                  >
                    <AdminTd>
                      <div className="flex items-center gap-3">
                        <div
                          className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold flex-shrink-0"
                          style={{
                            background: `${prod.accent || '#00E8FF'}20`,
                            color: prod.accent || '#00E8FF',
                            border: `1px solid ${prod.accent || '#00E8FF'}40`,
                          }}
                        >
                          {prod.title.charAt(0)}
                        </div>
                        <div>
                          <p className="font-medium text-[#0b1a33]">{prod.title}</p>
                          <p
                            className="text-xs truncate max-w-[180px]"
                            style={{ color: C.textMuted }}
                          >
                            {prod.description || '—'}
                          </p>
                        </div>
                      </div>
                    </AdminTd>
                    <AdminTd>
                      <span className="font-mono font-semibold" style={{ color: C.green }}>
                        ${(prod.price || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      </span>
                    </AdminTd>
                    <AdminTd>
                      <div className="flex items-center gap-1">
                        <span className="text-sm" style={{ color: C.textSoft }}>
                          {features.length} features
                        </span>
                        <ChevronDown
                          size={12}
                          style={{
                            color: C.textMuted,
                            transform: expanded === prod.id ? 'rotate(180deg)' : 'none',
                            transition: 'transform .2s',
                          }}
                        />
                      </div>
                    </AdminTd>
                    <AdminTd>
                      <StatusBadge status={prod.is_active ? 'active' : 'hidden'} />
                    </AdminTd>
                    <AdminTd right>
                      <div className="flex items-center justify-end gap-0.5">
                        <IconBtn
                          icon={Edit}
                          onClick={() =>
                            setEditing({
                              ...prod,
                              features_json:
                                typeof prod.features_json === 'string'
                                  ? prod.features_json
                                  : JSON.stringify(prod.features_json, null, 2),
                            })
                          }
                          title="Edit"
                        />
                        <DangerIconBtn icon={Trash2} onClick={() => handleDelete(prod.id)} />
                      </div>
                    </AdminTd>
                  </AdminTr>
                  {expanded === prod.id && features.length > 0 && (
                    <tr
                      key={`${prod.id}-features`}
                      style={{ borderBottom: `1px solid ${C.border}` }}
                    >
                      <td colSpan={5} className="px-5 pb-4">
                        <div className="flex flex-wrap gap-2 pt-1">
                          {features.map((f: string, i: number) => (
                            <span
                              key={i}
                              className="text-[0.7rem] px-2.5 py-1 rounded-lg"
                              style={{
                                background: 'rgba(16,185,129,0.08)',
                                border: `1px solid rgba(16,185,129,0.2)`,
                                color: C.green,
                              }}
                            >
                              ✓ {f}
                            </span>
                          ))}
                        </div>
                      </td>
                    </tr>
                  )}
                </>
              );
            })
          )}
        </AdminTable>
      </AdminPage>
      {dialog && <AdminDialog state={dialog} />}
    </>
  );
}
