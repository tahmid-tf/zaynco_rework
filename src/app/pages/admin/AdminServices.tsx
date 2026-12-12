import { useState, useEffect } from 'react';
import { Layers, Plus, Edit, Trash2, Eye, ExternalLink, RefreshCw } from 'lucide-react';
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
  useAdminDialog,
  AdminDialog,
} from './_adminUI';

const CATEGORY_COLORS: Record<string, string> = {
  Development: C.blue,
  Marketing: C.green,
  Design: '#be123c',
  Technology: '#c2410c',
};

export function AdminServices() {
  const [services, setServices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { dialog, showConfirm } = useAdminDialog();

  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/bossman/services', {
        headers: authHeader(),
      });
      if (res.ok) {
        const data = await res.json();
        setServices(Array.isArray(data) ? data : []);
      } else {
        setServices([]);
      }
    } catch (err) {
      console.error(err);
      setServices([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string, title: string) => {
    const confirmed = await showConfirm(
      'Delete Service',
      `Are you sure you want to permanently delete "${title}"? This action cannot be undone.`,
      C.red,
      'Delete',
    );
    if (!confirmed) return;
    try {
      await fetch(`/api/bossman/services/${id}`, {
        method: 'DELETE',
        headers: authHeader(),
      });
      setServices((prev) => (Array.isArray(prev) ? prev.filter((s) => s.id !== id) : []));
    } catch (err) {
      console.error(err);
    }
  };

  const safeServices = Array.isArray(services) ? services : [];
  const active = safeServices.filter((s) => s?.is_active).length;

  return (
    <>
      <AdminPage>
        <AdminPageHeader
          icon={Layers}
          title="Services"
          subtitle={`${active} active · ${safeServices.length} total`}
          accent="#7e22ce"
          actions={
            <div className="flex items-center gap-2">
              <button
                onClick={fetchServices}
                className="w-9 h-9 flex items-center justify-center rounded-xl text-[#4b5a71] hover:text-[#0b1a33] hover:bg-[#1a3c78]/[0.1] transition-all"
                style={{ border: `1px solid ${C.border2}` }}
              >
                <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
              </button>
              <PrimaryBtn icon={Plus} onClick={() => navigate('/bossman/services/new')}>
                New Service
              </PrimaryBtn>
            </div>
          }
        />

        {/* Stats strip */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {['Development', 'Marketing', 'Design', 'Technology'].map((cat) => {
            const count = safeServices.filter((s) => s.category === cat).length;
            const color = CATEGORY_COLORS[cat];
            return (
              <div
                key={cat}
                className="px-4 py-3 rounded-xl"
                style={{ background: C.surface, border: `1px solid ${C.border}` }}
              >
                <p className="text-xs mb-1" style={{ color: C.textMuted }}>
                  {cat}
                </p>
                <p className="text-2xl font-bold" style={{ color }}>
                  {count}
                </p>
              </div>
            );
          })}
        </div>

        {/* Table */}
        <AdminTable
          headers={['Service', 'Category', 'Technologies', 'Features', 'Status', 'Actions']}
          colCount={6}
          empty={
            !loading && safeServices.length === 0 ? (
              <EmptyState
                icon={Layers}
                title="No services yet"
                subtitle="Create your first service"
              />
            ) : undefined
          }
        >
          {loading ? (
            <SkeletonRows rows={8} cols={6} />
          ) : (
            safeServices.map((svc) => {
              const techList = Array.isArray(svc?.technologies_json)
                ? svc.technologies_json
                : typeof svc?.technologies_json === 'string'
                  ? (() => {
                      try {
                        const parsed = JSON.parse(svc.technologies_json);
                        return Array.isArray(parsed) ? parsed : [];
                      } catch {
                        return [];
                      }
                    })()
                  : [];
              const featList = Array.isArray(svc?.features_json)
                ? svc.features_json
                : typeof svc?.features_json === 'string'
                  ? (() => {
                      try {
                        const parsed = JSON.parse(svc.features_json);
                        return Array.isArray(parsed) ? parsed : [];
                      } catch {
                        return [];
                      }
                    })()
                  : [];
              const catColor = CATEGORY_COLORS[svc?.category] || C.blue;
              return (
                <AdminTr key={svc.id} onClick={() => navigate(`/bossman/services/${svc.id}`)}>
                  <AdminTd>
                    <div className="flex items-center gap-3">
                      {/* Accent colour swatch */}
                      <div
                        className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                        style={{
                          background: `${svc.accent || '#2776ea'}20`,
                          border: `1px solid ${svc.accent || '#2776ea'}40`,
                        }}
                      >
                        <div
                          className="w-3 h-3 rounded-full"
                          style={{ background: svc.accent || '#2776ea' }}
                        />
                      </div>
                      <div className="min-w-[180px]">
                        <p
                          className="font-semibold text-[#0b1a33] text-sm leading-snug line-clamp-2"
                          title={svc.title}
                        >
                          {svc.title}
                        </p>
                        <p
                          className="text-xs mt-0.5 truncate max-w-[180px] min-[1440px]:max-w-[220px]"
                          style={{ color: C.textMuted }}
                        >
                          {svc.tagline}
                        </p>
                      </div>
                    </div>
                  </AdminTd>
                  <AdminTd>
                    <span
                      className="inline-block whitespace-nowrap text-xs font-medium px-2.5 py-1 rounded-lg"
                      style={{
                        background: `${catColor}15`,
                        border: `1px solid ${catColor}30`,
                        color: catColor,
                      }}
                    >
                      {svc.category}
                    </span>
                  </AdminTd>
                  <AdminTd>
                    <div
                      className="flex items-center gap-1"
                      title={techList
                        .map((t: any) => (typeof t === 'string' ? t : t?.name || ''))
                        .filter(Boolean)
                        .join(', ')}
                    >
                      {techList.slice(0, 2).map((t: any, idx: number) => {
                        const name = typeof t === 'string' ? t : t?.name || '';
                        if (!name) return null;
                        return (
                          <span
                            key={idx}
                            className="text-[0.68rem] px-2 py-0.5 rounded-md truncate max-w-[82px] min-[1440px]:max-w-[150px]"
                            style={{
                              background: 'rgba(26,60,120,0.08)',
                              color: C.textMuted,
                              border: `1px solid ${C.border}`,
                            }}
                          >
                            {name}
                          </span>
                        );
                      })}
                      {techList.length > 2 && (
                        <span
                          className="text-[0.68rem] px-2 py-0.5 rounded-md whitespace-nowrap"
                          style={{ background: 'rgba(26,60,120,0.08)', color: C.textMuted }}
                        >
                          +{techList.length - 2}
                        </span>
                      )}
                    </div>
                  </AdminTd>
                  <AdminTd>
                    <span className="text-sm" style={{ color: C.textSoft }}>
                      {featList.length}
                    </span>
                  </AdminTd>
                  <AdminTd>
                    <StatusBadge status={svc.is_active ? 'active' : 'hidden'} />
                  </AdminTd>
                  <AdminTd right>
                    {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- propagation guard only; real buttons inside handle all interaction */}
                    <div
                      className="flex items-center justify-end gap-0.5"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <IconBtn
                        icon={Edit}
                        onClick={() => navigate(`/bossman/services/${svc.id}`)}
                        title="Edit service"
                        accent={C.blue}
                      />
                      <IconBtn
                        icon={ExternalLink}
                        onClick={() => window.open(`/services/${svc.slug}`, '_blank')}
                        title="View live"
                        accent={C.green}
                      />
                      <DangerIconBtn
                        icon={Trash2}
                        onClick={() => handleDelete(svc.id, svc.title)}
                      />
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
