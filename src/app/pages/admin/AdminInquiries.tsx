import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router';
import { INQUIRIES_CHANGED } from '../../layouts/admin/NotificationsMenu';
import {
  MessageSquare,
  Mail,
  Trash2,
  CheckCircle,
  Inbox,
  RefreshCw,
  ExternalLink,
  FileText,
  Download,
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

function FormattedInquiryMessage({ text, files = [] }: { text: string; files?: any[] }) {
  if (!text) return <p className="text-xs text-[#6b7a90]">—</p>;

  const lines = text.split('\n');
  const blocks: {
    type: 'header' | 'field' | 'file' | 'text' | 'divider';
    content: string;
    value?: string;
    url?: string;
  }[] = [];

  for (let rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    if (/^[=\-]{3,}$/.test(line)) {
      blocks.push({ type: 'divider', content: '' });
      continue;
    }

    if (line.startsWith('### ') || (line.startsWith('[') && line.endsWith(']'))) {
      const title = line
        .replace(/^###\s*/, '')
        .replace(/^\[\s*/, '')
        .replace(/\s*\]$/, '');
      blocks.push({ type: 'header', content: title });
      continue;
    }

    // Check if line mentions a file (ends in .pdf, .docx, .png, .jpg, .webp, .gif, .zip, etc.)
    const fileExtMatch = line.match(
      /([a-zA-Z0-9_\-.]+\.(pdf|docx?|xlsx?|png|jpe?g|webp|gif|zip|txt))/i,
    );
    if (fileExtMatch) {
      const matchedFileName = fileExtMatch[1];
      const matchedObj = files.find(
        (f) => f.name && (f.name === matchedFileName || line.includes(f.name)),
      );
      const fileUrl = matchedObj?.url || `/uploads/briefs/${matchedFileName}`;
      blocks.push({
        type: 'file',
        content: line.replace(/^[-*•]\s*/, ''),
        value: matchedFileName,
        url: fileUrl,
      });
      continue;
    }

    if (line.includes(':') && !line.startsWith('http') && !line.startsWith('"')) {
      const parts = line.split(':');
      const label = parts[0]
        .replace(/^[-*•]\s*/, '')
        .replace(/\*\*/g, '')
        .trim();
      const val = parts.slice(1).join(':').replace(/\*\*/g, '').trim();
      blocks.push({ type: 'field', content: label, value: val });
      continue;
    }

    blocks.push({ type: 'text', content: line.replace(/^[-*•]\s*/, '').replace(/\*\*/g, '') });
  }

  return (
    <div className="space-y-1.5 pt-1">
      {blocks.map((b, idx) => {
        if (b.type === 'header') {
          return (
            <div key={idx} className="pt-3 pb-1 border-b border-blue-500/20">
              <span className="text-[0.7rem] font-bold uppercase tracking-wider text-[#1a56c0]">
                {b.content}
              </span>
            </div>
          );
        }
        if (b.type === 'divider') {
          return <div key={idx} className="my-2 border-t border-[#1a3c78]/[0.14]" />;
        }
        if (b.type === 'file') {
          return (
            <div
              key={idx}
              className="flex flex-col sm:flex-row sm:items-center justify-between p-2.5 my-1.5 rounded-lg border border-blue-500/30 bg-blue-500/10 text-xs gap-2"
            >
              <div className="flex items-center gap-2">
                <FileText size={15} className="text-[#1a56c0] flex-shrink-0" />
                <span className="font-semibold text-[#0b1a33]">{b.content}</span>
              </div>
              <a
                href={b.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold text-[#0b1a33] bg-blue-600 hover:bg-blue-500 transition-all shadow-sm flex-shrink-0"
              >
                <Download size={12} />
                Download / View File
              </a>
            </div>
          );
        }
        if (b.type === 'field') {
          return (
            <div
              key={idx}
              className="flex flex-col sm:flex-row sm:items-baseline gap-1.5 py-1 text-xs"
            >
              <span className="font-semibold text-[#6b7a90] min-w-[140px]">{b.content}:</span>
              <span className="text-[#0b1a33] font-medium">{b.value || '—'}</span>
            </div>
          );
        }
        return (
          <p key={idx} className="text-xs text-[#4b5a71] leading-relaxed py-0.5">
            {b.content}
          </p>
        );
      })}
    </div>
  );
}

export function AdminInquiries() {
  const [inquiries, setInquiries] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<any | null>(null);
  const { dialog, showConfirm } = useAdminDialog();
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedId = searchParams.get('id');

  useEffect(() => {
    fetchInquiries();
    // Keep this list in step, without a loading flash, when the top-bar notifications mark
    // items read.
    const refreshQuietly = () => fetchInquiries(true);
    window.addEventListener(INQUIRIES_CHANGED, refreshQuietly);
    return () => window.removeEventListener(INQUIRIES_CHANGED, refreshQuietly);
  }, []);

  // Opened from a notification (?id=...): select that inquiry once the list has loaded.
  useEffect(() => {
    if (!requestedId || !inquiries.length) return;
    const match = inquiries.find((i) => String(i.id) === requestedId);
    if (match) setSelected(match);
    setSearchParams({}, { replace: true });
  }, [requestedId, inquiries, setSearchParams]);

  // Tell the top-bar notifications that the inquiry list changed.
  const notifyChanged = () => window.dispatchEvent(new Event(INQUIRIES_CHANGED));

  const fetchInquiries = async (quiet = false) => {
    if (!quiet) setLoading(true);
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
      notifyChanged();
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
      notifyChanged();
    } catch (err) {
      console.error(err);
    }
  };

  const formatDate = (s: any) => {
    if (!s) return '—';
    let valToParse = s;
    if (typeof s === 'object') {
      if (s instanceof Date) {
        valToParse = s;
      } else if (s.created_at) {
        valToParse = s.created_at;
      } else if (s.date) {
        valToParse = s.date;
      } else {
        return '—';
      }
    }
    try {
      const d = new Date(valToParse);
      if (!isNaN(d.getTime())) {
        return d.toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        });
      }
    } catch {}
    return typeof valToParse === 'string' ? valToParse : '—';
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
              onClick={() => fetchInquiries()}
              className="w-9 h-9 flex items-center justify-center rounded-xl text-[#4b5a71] hover:text-[#0b1a33] hover:bg-[#1a3c78]/[0.1] transition-all"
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
                        style={{ background: 'rgba(26,60,120,0.064)' }}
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
                  <div className="divide-y" style={{ borderColor: 'rgba(26,60,120,0.064)' }}>
                    {inquiries.map((inq) => (
                      <button
                        key={inq.id}
                        onClick={() => setSelected(inq)}
                        className={`w-full text-left px-5 py-4 transition-all hover:bg-[#1a3c78]/[0.05] ${selected?.id === inq.id ? 'bg-[#1a3c78]/[0.06]' : ''}`}
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className="w-9 h-9 rounded-xl flex items-center justify-center text-xs font-bold flex-shrink-0"
                            style={{ background: 'rgba(26,86,192,0.15)', color: C.blue }}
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
                              <span className="text-sm font-medium text-[#0b1a33] truncate">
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
                          background: 'rgba(26,60,120,0.048)',
                          border: `1px solid ${C.border}`,
                        }}
                      >
                        <p
                          className="text-[0.65rem] uppercase tracking-wider mb-1"
                          style={{ color: C.textMuted }}
                        >
                          {item.label}
                        </p>
                        <p className="text-sm text-[#0b1a33] truncate">{item.value}</p>
                      </div>
                    ))}
                  </div>

                  <div
                    className="rounded-xl p-4 space-y-2"
                    style={{
                      background: 'rgba(26,60,120,0.048)',
                      border: `1px solid ${C.border}`,
                    }}
                  >
                    <p
                      className="text-[0.65rem] uppercase tracking-wider mb-2 font-bold"
                      style={{ color: C.textMuted }}
                    >
                      Submitted Details / Message
                    </p>
                    <FormattedInquiryMessage
                      text={selected.message || ''}
                      files={selected.payload_json?.files || []}
                    />
                  </div>

                  {selected.payload_json?.files && selected.payload_json.files.length > 0 && (
                    <div
                      className="rounded-xl p-4 space-y-2"
                      style={{
                        background: 'rgba(26,60,120,0.048)',
                        border: `1px solid ${C.border}`,
                      }}
                    >
                      <p
                        className="text-[0.65rem] uppercase tracking-wider mb-2 font-bold"
                        style={{ color: C.textMuted }}
                      >
                        Attached Reference Files ({selected.payload_json.files.length})
                      </p>
                      <div className="space-y-2">
                        {selected.payload_json.files.map((file: any, fIdx: number) => (
                          <div
                            key={fIdx}
                            className="flex items-center justify-between p-2.5 rounded-lg border border-[#1a3c78]/[0.14] bg-[#1a3c78]/[0.08] text-xs"
                          >
                            <div>
                              <span className="font-medium text-[#0b1a33] block">{file.name}</span>
                              <span className="text-[0.65rem] text-[#6b7a90]">{file.size}</span>
                            </div>
                            {file.url ? (
                              <a
                                href={file.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold text-[#0b1a33] bg-blue-600 hover:bg-blue-500 transition-all"
                              >
                                Download File
                              </a>
                            ) : (
                              <span className="text-[0.65rem] text-gray-500 italic">No URL</span>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex gap-2 pt-1">
                    <button
                      onClick={() =>
                        handleUpdateStatus(selected.id, selected.status === 'new' ? 'read' : 'new')
                      }
                      className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium transition-all"
                      style={{
                        background: 'rgba(26,86,192,0.12)',
                        border: `1px solid rgba(26,86,192,0.25)`,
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
