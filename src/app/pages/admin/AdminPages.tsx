import { useState, useEffect } from 'react';
import { FileText, Plus, Edit, Trash2, Globe, FileEdit, Eye } from 'lucide-react';
import { useNavigate } from 'react-router';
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
  DangerIconBtn,
  IconBtn,
  StatusBadge,
  C,
  authHeader,
  jsonHeader,
  useAdminDialog,
  AdminDialog,
} from './_adminUI';

export function AdminPages() {
  const [pages, setPages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const navigate = useNavigate();
  const { dialog, showConfirm } = useAdminDialog();

  useEffect(() => {
    fetchPages();
  }, []);

  const fetchPages = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/bossman/pages', { headers: authHeader() });
      if (res.ok) setPages((await res.json()) as any[]);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async () => {
    if (!newTitle.trim()) return;
    const slug = newTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    try {
      const res = await fetch('/api/bossman/pages', {
        method: 'POST',
        headers: jsonHeader(),
        body: JSON.stringify({ title: newTitle, slug }),
      });
      if (res.ok) {
        const data = (await res.json()) as { id: string };
        navigate(`/bossman/pages/edit/${data.id}`);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id: string) => {
    const confirmed = await showConfirm(
      'Delete Page',
      'Are you sure you want to permanently delete this page? This action cannot be undone.',
      C.red,
      'Delete',
    );
    if (!confirmed) return;
    try {
      await fetch(`/api/bossman/pages/${id}`, { method: 'DELETE', headers: authHeader() });
      setPages((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  const published = pages.filter((p) => p.is_published).length;

  return (
    <>
      <AdminPage>
        <AdminPageHeader
          icon={FileText}
          title="Pages & CMS"
          subtitle={`${published} published · ${pages.length - published} drafts`}
          accent={C.purple}
          actions={
            <PrimaryBtn icon={Plus} onClick={() => setCreating(true)}>
              New Page
            </PrimaryBtn>
          }
        />

        {/* Create inline form */}
        {creating && (
          <div
            className="flex items-center gap-3 px-5 py-4 rounded-2xl"
            style={{ background: C.surface, border: `1px solid rgba(26,86,192,0.3)` }}
          >
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
              style={{
                background: 'rgba(26,86,192,0.15)',
                border: '1px solid rgba(26,86,192,0.3)',
              }}
            >
              <FileEdit size={14} style={{ color: C.blue }} />
            </div>
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
              placeholder="Page title (e.g. About Us)"
              className="flex-1 bg-transparent text-sm text-[#0b1a33] placeholder-[#9aa7ba] focus:outline-none"
            />
            <button
              onClick={handleCreate}
              className="px-3.5 py-1.5 rounded-lg text-xs font-semibold text-[#0b1a33] transition-all"
              style={{ background: 'linear-gradient(120deg, #0a3f8f 0%, #1a56c0 55%, #1f68dc 100%)' }}
            >
              Create & Edit
            </button>
            <button
              onClick={() => {
                setCreating(false);
                setNewTitle('');
              }}
              className="text-[#6b7a90] hover:text-[#0b1a33] transition-colors text-xs"
            >
              Cancel
            </button>
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: 'Total Pages', value: pages.length, color: C.blue },
            { label: 'Published', value: published, color: C.green },
            { label: 'Drafts', value: pages.length - published, color: C.amber },
          ].map((s) => (
            <div
              key={s.label}
              className="px-4 py-3 rounded-xl"
              style={{ background: C.surface, border: `1px solid ${C.border}` }}
            >
              <p className="text-xs mb-1" style={{ color: C.textMuted }}>
                {s.label}
              </p>
              <p className="text-2xl font-bold" style={{ color: s.color }}>
                {s.value}
              </p>
            </div>
          ))}
        </div>

        {/* Table */}
        <AdminTable
          headers={['Page Title', 'Slug', 'SEO Status', 'Visibility', 'Actions']}
          colCount={5}
          empty={
            !loading && pages.length === 0 ? (
              <EmptyState
                icon={Globe}
                title="No pages yet"
                subtitle="Create your first page to manage content"
              />
            ) : undefined
          }
        >
          {loading ? (
            <SkeletonRows rows={4} cols={5} />
          ) : (
            pages.map((page) => {
              const hasSEO = page.seo_title && page.seo_desc;
              return (
                <AdminTr key={page.id}>
                  <AdminTd>
                    <div className="flex items-center gap-2.5">
                      <div
                        className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
                        style={{ background: 'rgba(168,85,247,0.12)', color: C.purple }}
                      >
                        <FileText size={12} />
                      </div>
                      <span className="font-medium text-[#0b1a33]">{page.title}</span>
                    </div>
                  </AdminTd>
                  <AdminTd>
                    <span className="font-mono text-xs" style={{ color: C.textMuted }}>
                      /{page.slug}
                    </span>
                  </AdminTd>
                  <AdminTd>
                    {hasSEO ? (
                      <span className="text-xs flex items-center gap-1" style={{ color: C.green }}>
                        <span className="w-1.5 h-1.5 rounded-full bg-green-400" />
                        Complete
                      </span>
                    ) : (
                      <span className="text-xs flex items-center gap-1" style={{ color: C.amber }}>
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                        Incomplete
                      </span>
                    )}
                  </AdminTd>
                  <AdminTd>
                    <StatusBadge status={page.is_published ? 'published' : 'draft'} />
                  </AdminTd>
                  <AdminTd right>
                    <div className="flex items-center justify-end gap-0.5">
                      <IconBtn
                        icon={Edit}
                        onClick={() => navigate(`/bossman/pages/edit/${page.id}`)}
                        title="Edit page"
                        accent={C.blue}
                      />
                      {!!page.is_published && (
                        <IconBtn
                          icon={Eye}
                          onClick={() => window.open(`/${page.slug}`, '_blank')}
                          title="View live"
                          accent={C.green}
                        />
                      )}
                      <DangerIconBtn icon={Trash2} onClick={() => handleDelete(page.id)} />
                    </div>
                  </AdminTd>
                </AdminTr>
              );
            })
          )}
        </AdminTable>
      </AdminPage>
      {dialog && <AdminDialog state={dialog} />}
    </>
  );
}
