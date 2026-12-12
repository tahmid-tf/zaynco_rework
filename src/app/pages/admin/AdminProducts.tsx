import { Fragment, useState, useEffect, useRef } from 'react';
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
  const formRef = useRef<HTMLDivElement>(null);
  const editingId = editing ? editing.id : null;

  // The form opens above the table, so bring it into view when it is opened from a lower row.
  useEffect(() => {
    if (editingId !== null) formRef.current?.scrollIntoView({ block: 'start' });
  }, [editingId]);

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
      features_text: '',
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
          featuresJson: String(editing.features_text || '')
            .split('\n')
            .map((line) => line.trim())
            .filter(Boolean),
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
          <div ref={formRef} className="scroll-mt-6">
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
                  <Field label="Price (USD)" hint="Enter 0 to show “Custom Price” on the website">
                    <input
                      type="number"
                      value={editing.price}
                      onChange={(e) =>
                        setEditing({ ...editing, price: parseFloat(e.target.value) })
                      }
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
                  <Field label="Features" hint="One feature per line" wide>
                    <textarea
                      value={editing.features_text || ''}
                      onChange={(e) => setEditing({ ...editing, features_text: e.target.value })}
                      className={`${inputCls} min-h-[160px] resize-y leading-relaxed`}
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
          </div>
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
                <Fragment key={prod.id}>
                  <AdminTr onClick={() => setExpanded(expanded === prod.id ? null : prod.id)}>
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
                        <div className="min-w-[180px]">
                          <p className="font-semibold text-[#0b1a33] text-sm">{prod.title}</p>
                          <p
                            className="text-xs mt-0.5 truncate max-w-[260px] xl:max-w-[340px] min-[1440px]:max-w-[460px]"
                            title={prod.description || undefined}
                            style={{ color: C.textMuted }}
                          >
                            {prod.description || '—'}
                          </p>
                        </div>
                      </div>
                    </AdminTd>
                    <AdminTd>
                      {Number(prod.price) > 0 ? (
                        <span
                          className="text-sm font-semibold tabular-nums whitespace-nowrap"
                          style={{ color: C.textMain }}
                        >
                          ${Number(prod.price).toLocaleString('en-US')}
                        </span>
                      ) : (
                        <span
                          className="text-xs font-medium whitespace-nowrap"
                          style={{ color: C.textMuted }}
                        >
                          Custom price
                        </span>
                      )}
                    </AdminTd>
                    <AdminTd>
                      <div className="flex items-center gap-1.5 whitespace-nowrap">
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
                              features_text: features.join('\n'),
                            })
                          }
                          title="Edit"
                        />
                        <DangerIconBtn icon={Trash2} onClick={() => handleDelete(prod.id)} />
                      </div>
                    </AdminTd>
                  </AdminTr>
                  {expanded === prod.id && features.length > 0 && (
                    <tr style={{ borderBottom: `1px solid ${C.border}` }}>
                      <td colSpan={5} className="px-5 py-4" style={{ background: C.bg }}>
                        <div className="flex flex-wrap gap-2">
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
                </Fragment>
              );
            })
          )}
        </AdminTable>
      </AdminPage>
      {dialog && <AdminDialog state={dialog} />}
    </>
  );
}
