import { useState, useEffect } from 'react';
import { Users, Plus, Edit, Trash2, Eye, RefreshCw, Mail, Save } from 'lucide-react';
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
  Toast,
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

const DEPARTMENTS = ['Engineering', 'Design', 'Marketing'];

export function AdminCareers() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [notifyEmail, setNotifyEmail] = useState('');
  const [savingEmail, setSavingEmail] = useState(false);
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const navigate = useNavigate();
  const { dialog, showConfirm } = useAdminDialog();

  useEffect(() => {
    fetchJobs();
    fetchSettings();
  }, []);

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/bossman/jobs', { headers: authHeader() });
      if (res.ok) setItems(await res.json());
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchSettings = async () => {
    try {
      const res = await fetch('/api/settings');
      if (res.ok) {
        const d = (await res.json()) as Record<string, string>;
        if (d.careersNotifyEmail) setNotifyEmail(d.careersNotifyEmail);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const saveEmail = async () => {
    setSavingEmail(true);
    setMsg(null);
    try {
      const res = await fetch('/api/bossman/settings', {
        method: 'PUT',
        headers: jsonHeader(),
        body: JSON.stringify({ careersNotifyEmail: notifyEmail }),
      });
      if (!res.ok) throw new Error();
      setMsg({ type: 'success', text: 'Application email saved.' });
      setTimeout(() => setMsg(null), 3000);
    } catch {
      setMsg({ type: 'error', text: 'Failed to save email.' });
    } finally {
      setSavingEmail(false);
    }
  };

  const handleDelete = async (id: string, title: string) => {
    const confirmed = await showConfirm(
      'Delete Job Role',
      `Are you sure you want to permanently delete "${title}"? This action cannot be undone.`,
      C.red,
      'Delete',
    );
    if (!confirmed) return;
    try {
      await fetch(`/api/bossman/jobs/${id}`, { method: 'DELETE', headers: authHeader() });
      setItems((prev) => prev.filter((j) => j.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  const active = items.filter((j) => j.is_active).length;

  return (
    <>
      <AdminPage>
        <AdminPageHeader
          icon={Users}
          title="Career / Jobs"
          subtitle={`${active} active · ${items.length} total · shown on /career`}
          accent="#047857"
          actions={
            <div className="flex items-center gap-2">
              <button
                onClick={fetchJobs}
                className="w-9 h-9 flex items-center justify-center rounded-xl text-[#4b5a71] hover:text-[#0b1a33] hover:bg-[#1a3c78]/[0.1] transition-all"
                style={{ border: '1px solid rgba(26,60,120,0.16)' }}
              >
                <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
              </button>
              <PrimaryBtn icon={Plus} onClick={() => navigate('/bossman/career/new')}>
                New Job
              </PrimaryBtn>
            </div>
          }
        />

        {msg && <Toast msg={msg} />}

        {/* Application destination email */}
        <AdminCard noPad>
          <AdminCardHeader icon={Mail} title="Job Application Email" accent={C.blue} />
          <div className="p-5 space-y-3">
            <p className="text-xs leading-relaxed" style={{ color: C.textMuted }}>
              Every job application submitted on <span className="font-mono">/career</span> is
              emailed to this address. Leave the Resend API key configured (Settings → SMTP) for
              delivery.
            </p>
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Mail
                  size={14}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  style={{ color: C.textMuted }}
                />
                <input
                  type="email"
                  value={notifyEmail}
                  onChange={(e) => setNotifyEmail(e.target.value)}
                  className={`${inputCls} pl-10`}
                  style={inputStyle}
                  onFocus={inputFocus}
                  onBlur={inputBlur}
                  placeholder="careers@zaynco.com"
                />
              </div>
              <PrimaryBtn icon={Save} onClick={saveEmail} disabled={savingEmail}>
                {savingEmail ? 'Saving…' : 'Save Email'}
              </PrimaryBtn>
            </div>
          </div>
        </AdminCard>

        {/* Per-department stats */}
        <div className="grid grid-cols-3 gap-3">
          {DEPARTMENTS.map((dep) => {
            const count = items.filter((j) => j.department === dep).length;
            return (
              <div
                key={dep}
                className="px-4 py-3 rounded-xl"
                style={{ background: C.surface, border: `1px solid ${C.border}` }}
              >
                <p className="text-xs mb-1" style={{ color: C.textMuted }}>
                  {dep}
                </p>
                <p className="text-2xl font-bold" style={{ color: C.blue }}>
                  {count}
                </p>
              </div>
            );
          })}
        </div>

        <AdminTable
          headers={['Role', 'Department', 'Location', 'Salary', 'Status', 'Actions']}
          colCount={6}
          empty={
            !loading && items.length === 0 ? (
              <EmptyState
                icon={Users}
                title="No jobs yet"
                subtitle="Create your first job posting"
              />
            ) : undefined
          }
        >
          {loading ? (
            <SkeletonRows rows={4} cols={6} />
          ) : (
            items.map((j) => (
              <AdminTr key={j.id} onClick={() => navigate(`/bossman/career/${j.id}`)}>
                <AdminTd>
                  <div className="flex items-center gap-3">
                    <div
                      className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
                      style={{ background: `${j.accent}20`, border: `1px solid ${j.accent}40` }}
                    >
                      <div className="w-3 h-3 rounded-full" style={{ background: j.accent }} />
                    </div>
                    <div>
                      <p className="font-semibold text-[#0b1a33] text-sm">{j.title}</p>
                      <p
                        className="text-xs mt-0.5 truncate max-w-[240px]"
                        style={{ color: C.textMuted }}
                      >
                        {j.summary}
                      </p>
                    </div>
                  </div>
                </AdminTd>
                <AdminTd>
                  <span className="text-sm" style={{ color: C.textSoft }}>
                    {j.department}
                  </span>
                </AdminTd>
                <AdminTd>
                  <span className="text-xs" style={{ color: C.textMuted }}>
                    {j.location}
                  </span>
                </AdminTd>
                <AdminTd>
                  <span className="text-xs font-mono" style={{ color: C.textSoft }}>
                    {j.salary}
                  </span>
                </AdminTd>
                <AdminTd>
                  <StatusBadge status={j.is_active ? 'published' : 'draft'} />
                </AdminTd>
                <AdminTd right>
                  <div className="flex items-center justify-end gap-0.5">
                    <IconBtn
                      icon={Edit}
                      onClick={() => navigate(`/bossman/career/${j.id}`)}
                      title="Edit"
                      accent={C.blue}
                    />
                    <IconBtn
                      icon={Eye}
                      onClick={() => window.open('/career', '_blank')}
                      title="View live"
                      accent={C.green}
                    />
                    <DangerIconBtn icon={Trash2} onClick={() => handleDelete(j.id, j.title)} />
                  </div>
                </AdminTd>
              </AdminTr>
            ))
          )}
        </AdminTable>
      </AdminPage>
      {dialog && <AdminDialog state={dialog} />}
    </>
  );
}
