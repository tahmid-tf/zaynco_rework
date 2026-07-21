import { useState, useEffect } from 'react';
import {
  MessageSquare,
  Mail,
  Trash2,
  CheckCircle,
  Inbox,
  RefreshCw,
  ExternalLink,
} from 'lucide-react';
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
  DangerIconBtn,
  IconBtn,
  StatusBadge,
  C,
  authHeader,
  jsonHeader,
  useAdminDialog,
  AdminDialog,
} from './_adminUI';

export function AdminInquiries() {
  const [inquiries, setInquiries] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<any | null>(null);
  const { dialog, showConfirm } = useAdminDialog();

  useEffect(() => {
    fetchInquiries();
  }, []);

  const fetchInquiries = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/bossman/inquiries', { headers: authHeader() });
      if (res.ok) setInquiries(await res.json());
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (id: string, status: string) => {
    try {
      await fetch(`/api/bossman/inquiries/${id}`, {
        method: 'PUT',
        headers: jsonHeader(),
        body: JSON.stringify({ status }),
      });
      setInquiries((prev) => prev.map((i) => (i.id === id ? { ...i, status } : i)));
      if (selected?.id === id) setSelected((s: any) => ({ ...s, status }));
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id: string) => {
    const confirmed = await showConfirm(
      'Delete Inquiry',
      'Are you sure you want to permanently delete this inquiry? This action cannot be undone.',
      C.red,
      'Delete',
    );
    if (!confirmed) return;
    try {
      await fetch(`/api/bossman/inquiries/${id}`, { method: 'DELETE', headers: authHeader() });
      setInquiries((prev) => prev.filter((i) => i.id !== id));
      if (selected?.id === id) setSelected(null);
    } catch (err) {
      console.error(err);
    }
  };

  const formatDate = (s: string) => {
    try {
      return new Date(s).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    } catch {
      return s;
    }
  };

  const newCount = inquiries.filter((i) => i.status === 'new').length;

  return (
    <>
      <AdminPage>
        <AdminPageHeader
          icon={MessageSquare}
          title="Inquiries & Leads"
          subtitle={
            newCount > 0
              ? `${newCount} new unread message${newCount > 1 ? 's' : ''}`
              : 'All messages reviewed'
          }
          accent={C.blue}
          actions={
            <button
              onClick={fetchInquiries}
              className="w-9 h-9 flex items-center justify-center rounded-xl text-[#8B97B0] hover:text-white hover:bg-white/[0.07] transition-all"
              style={{ border: `1px solid ${C.border2}` }}
            >
              <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            </button>
          }
        />

        {/* Stats strip */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: 'Total', value: inquiries.length, color: C.blue },
            {
              label: 'New',
              value: inquiries.filter((i) => i.status === 'new').length,
              color: C.amber,
            },
            {
              label: 'Replied',
              value: inquiries.filter((i) => i.status === 'replied').length,
              color: C.green,
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl px-4 py-3"
              style={{ background: C.surface, border: `1px solid ${C.border}` }}
            >
              <p className="text-xs mb-1" style={{ color: C.textMuted }}>
                {stat.label}
              </p>
              <p className="text-2xl font-bold" style={{ color: stat.color }}>
                {stat.value}
              </p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
          {/* List */}
          <div className="lg:col-span-2">
            <AdminCard noPad>
              <AdminCardHeader icon={Inbox} title="All Messages" accent={C.blue} />
              <div>
                {loading ? (
                  <div className="px-5 py-4 space-y-3">
                    {[...Array(4)].map((_, i) => (
                      <div
                        key={i}
                        className="h-14 rounded-xl animate-pulse"
                        style={{ background: 'rgba(255,255,255,0.04)' }}
                      />
                    ))}
                  </div>
                ) : inquiries.length === 0 ? (
                  <div className="py-12">
                    <EmptyState
                      icon={Inbox}
                      title="No inquiries yet"
                      subtitle="New leads will appear here"
                    />
                  </div>
                ) : (
                  <div className="divide-y" style={{ borderColor: 'rgba(255,255,255,0.04)' }}>
                    {inquiries.map((inq) => (
                      <button
                        key={inq.id}
                        onClick={() => setSelected(inq)}
                        className={`w-full text-left px-5 py-4 transition-all hover:bg-white/[0.03] ${selected?.id === inq.id ? 'bg-white/[0.04]' : ''}`}
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className="w-9 h-9 rounded-xl flex items-center justify-center text-xs font-bold flex-shrink-0"
                            style={{ background: 'rgba(39,118,234,0.15)', color: C.blue }}
                          >
                            {(inq.name || 'U')
                              .split(' ')
                              .map((n: string) => n[0])
                              .join('')
                              .slice(0, 2)
                              .toUpperCase()}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-0.5">
                              <span className="text-sm font-medium text-white truncate">
                                {inq.name || 'Anonymous'}
                              </span>
                              <StatusBadge status={inq.status} />
                              {inq.type && <StatusBadge status={inq.type} />}
                            </div>
                            <p className="text-xs truncate" style={{ color: C.textMuted }}>
                              {inq.email}
                            </p>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </AdminCard>
          </div>

          {/* Detail */}
          <div className="lg:col-span-3">
            {selected ? (
              <AdminCard noPad>
                <AdminCardHeader
                  icon={Mail}
                  title={selected.name || 'Anonymous'}
                  accent={C.blue}
                  actions={
                    <div className="flex items-center gap-1">
                      <IconBtn
                        icon={ExternalLink}
                        onClick={() => window.open(`mailto:${selected.email}`)}
                        title="Reply via email"
                        accent={C.green}
                      />
                      <IconBtn
                        icon={CheckCircle}
                        onClick={() =>
                          handleUpdateStatus(
                            selected.id,
                            selected.status === 'new' ? 'read' : 'new',
                          )
                        }
                        title="Toggle read"
                        accent={C.blue}
                      />
                      <DangerIconBtn
                        icon={Trash2}
                        onClick={() => handleDelete(selected.id)}
                        title="Delete"
                      />
                    </div>
                  }
                />
                <div className="p-5 space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { label: 'Email', value: selected.email },
                      { label: 'Company', value: selected.company || '—' },
                      { label: 'Service', value: selected.service || '—' },
                      {
                        label: 'Source',
                        value: selected.type ? selected.type.toUpperCase() : 'CONTACT',
                      },
                      { label: 'Date', value: formatDate(selected.created_at) },
                    ].map((item) => (
                      <div
                        key={item.label}
                        className="px-4 py-3 rounded-xl"
                        style={{
                          background: 'rgba(255,255,255,0.03)',
                          border: `1px solid ${C.border}`,
                        }}
                      >
                        <p
                          className="text-[0.65rem] uppercase tracking-wider mb-1"
                          style={{ color: C.textMuted }}
                        >
                          {item.label}
                        </p>
                        <p className="text-sm text-white truncate">{item.value}</p>
                      </div>
                    ))}
                  </div>

                  <div
                    className="rounded-xl p-4"
                    style={{
                      background: 'rgba(255,255,255,0.03)',
                      border: `1px solid ${C.border}`,
                    }}
                  >
                    <p
                      className="text-[0.65rem] uppercase tracking-wider mb-2"
                      style={{ color: C.textMuted }}
                    >
                      Message
                    </p>
                    <p
                      className="text-sm whitespace-pre-wrap leading-relaxed"
                      style={{ color: C.textSoft }}
                    >
                      {selected.message || '—'}
                    </p>
                  </div>

                  <div className="flex gap-2 pt-1">
                    <button
                      onClick={() =>
                        handleUpdateStatus(selected.id, selected.status === 'new' ? 'read' : 'new')
                      }
                      className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium transition-all"
                      style={{
                        background: 'rgba(39,118,234,0.12)',
                        border: `1px solid rgba(39,118,234,0.25)`,
                        color: C.blue,
                      }}
                    >
                      <CheckCircle size={13} />
                      {selected.status === 'new' ? 'Mark as Read' : 'Mark as New'}
                    </button>
                    <button
                      onClick={() => handleUpdateStatus(selected.id, 'replied')}
                      className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium transition-all"
                      style={{
                        background: 'rgba(16,185,129,0.12)',
                        border: `1px solid rgba(16,185,129,0.25)`,
                        color: C.green,
                      }}
                    >
                      <Mail size={13} />
                      Mark as Replied
                    </button>
                  </div>
                </div>
              </AdminCard>
            ) : (
              <AdminCard className="h-full flex items-center justify-center min-h-[300px]">
                <EmptyState
                  icon={MessageSquare}
                  title="Select a message"
                  subtitle="Click any inquiry from the list to view details"
                />
              </AdminCard>
            )}
          </div>
        </div>
      </AdminPage>
      {dialog && <AdminDialog state={dialog} />}
    </>
  );
}
