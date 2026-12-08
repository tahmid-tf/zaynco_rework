import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { ArrowRight, Bell, CheckCheck, Inbox, RefreshCw } from 'lucide-react';

/*
 * Top-bar notifications: the latest website inquiries from /api/bossman/inquiries.
 * The bell shows how many are still "new". Opening one marks it read and jumps to it on
 * /bossman/inquiries. The Inquiries page fires INQUIRIES_CHANGED after it edits or deletes,
 * so the count here stays in step.
 */

export const INQUIRIES_CHANGED = 'bossman:inquiries-changed';

const LIST_SIZE = 8;
const REFRESH_MS = 60_000;

type Inquiry = {
  id: string;
  name?: string | null;
  email?: string | null;
  service?: string | null;
  type?: string | null;
  message?: string | null;
  status?: string | null;
  created_at?: string | null;
};

const authHeader = () => ({
  Authorization: `Bearer ${localStorage.getItem('bossman_token')}`,
});

const initials = (name?: string | null) =>
  (name || 'U')
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

/* A one-line preview: drop markdown-ish markers and collapse whitespace. */
const preview = (text?: string | null) =>
  (text || '')
    .replace(/[#*_>`|-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const timeAgo = (value?: string | null) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const seconds = Math.round((Date.now() - date.getTime()) / 1000);
  if (seconds < 60) return 'Just now';
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  if (days < 7) return `${days}d ago`;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

const kindLabel = (inquiry: Inquiry) => {
  const kind = inquiry.type ? inquiry.type.charAt(0).toUpperCase() + inquiry.type.slice(1) : '';
  return [kind || 'Contact', inquiry.service].filter(Boolean).join(' · ');
};

export function NotificationsMenu() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<Inquiry[]>([]);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/bossman/inquiries', { headers: authHeader() });
      if (!res.ok) throw new Error(String(res.status));
      const data = await res.json();
      setItems(Array.isArray(data) ? data : []);
      setFailed(false);
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }, []);

  // Load now, then every minute, when the tab regains focus, and after edits elsewhere.
  useEffect(() => {
    load();
    const timer = window.setInterval(load, REFRESH_MS);
    window.addEventListener('focus', load);
    window.addEventListener(INQUIRIES_CHANGED, load);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', load);
      window.removeEventListener(INQUIRIES_CHANGED, load);
    };
  }, [load]);

  // Close on outside click or Escape.
  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const unread = items.filter((item) => item.status === 'new');
  const unreadCount = unread.length;
  const list = items.slice(0, LIST_SIZE);

  const setStatus = (ids: string[], status: string) =>
    Promise.all(
      ids.map((id) =>
        fetch(`/api/bossman/inquiries/${id}`, {
          method: 'PUT',
          headers: { ...authHeader(), 'Content-Type': 'application/json' },
          body: JSON.stringify({ status }),
        }),
      ),
    );

  const openInquiry = async (inquiry: Inquiry) => {
    setOpen(false);
    if (inquiry.status === 'new') {
      setItems((prev) => prev.map((i) => (i.id === inquiry.id ? { ...i, status: 'read' } : i)));
      await setStatus([inquiry.id], 'read').catch(() => undefined);
      window.dispatchEvent(new Event(INQUIRIES_CHANGED));
    }
    navigate(`/bossman/inquiries?id=${encodeURIComponent(inquiry.id)}`);
  };

  const markAllRead = async () => {
    const ids = unread.map((item) => item.id);
    if (!ids.length) return;
    setItems((prev) => prev.map((i) => (i.status === 'new' ? { ...i, status: 'read' } : i)));
    await setStatus(ids, 'read').catch(() => undefined);
    window.dispatchEvent(new Event(INQUIRIES_CHANGED));
  };

  const toggle = () => {
    setOpen((value) => !value);
    if (!open) load();
  };

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        onClick={toggle}
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={
          unreadCount
            ? `Notifications, ${unreadCount} new inquir${unreadCount === 1 ? 'y' : 'ies'}`
            : 'Notifications, none new'
        }
        className={`admin-notify-button relative w-9 h-9 rounded-lg flex items-center justify-center transition-all ${
          open
            ? 'text-[#1a56c0] bg-[#1a56c0]/[0.08]'
            : 'text-[#4b5a71] hover:text-[#0b1a33] hover:bg-[#1a3c78]/[0.08]'
        }`}
        style={{ border: `1px solid ${open ? '#a9c0e4' : 'rgba(26,60,120,0.112)'}` }}
      >
        <Bell size={16} className={unreadCount ? 'admin-notify-ring' : undefined} />
        {unreadCount > 0 && (
          <span
            className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full flex items-center justify-center text-[0.62rem] font-bold text-white"
            style={{
              background: 'linear-gradient(120deg, #0a3f8f 0%, #1a56c0 55%, #1f68dc 100%)',
              boxShadow: '0 0 0 2px #fff',
            }}
            aria-hidden="true"
          >
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div
          id={panelId}
          role="dialog"
          aria-label="Notifications"
          className="admin-notify-panel fixed inset-x-3 top-[72px] z-50 overflow-hidden rounded-lg bg-white sm:absolute sm:inset-x-auto sm:right-0 sm:top-[calc(100%+10px)] sm:w-[380px]"
          style={{
            border: '1px solid #dfe6ef',
            boxShadow: '0 24px 48px -20px rgba(11,26,51,0.28), 0 2px 6px rgba(11,26,51,0.04)',
          }}
        >
          <div
            className="flex items-center justify-between gap-3 px-4 py-3"
            style={{ borderBottom: '1px solid #dfe6ef' }}
          >
            <div>
              <p className="text-sm font-semibold text-[#0b1a33]">Notifications</p>
              <p className="text-[0.72rem] text-[#6b7a90]">
                {unreadCount
                  ? `${unreadCount} new inquir${unreadCount === 1 ? 'y' : 'ies'}`
                  : 'You’re all caught up'}
              </p>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={load}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[#4b5a71] hover:text-[#1a56c0] hover:bg-[#1a56c0]/[0.08] transition-colors"
                aria-label="Refresh notifications"
                title="Refresh"
              >
                <RefreshCw size={14} className={loading ? 'animate-spin' : undefined} />
              </button>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={markAllRead}
                  className="h-8 px-2.5 rounded-lg flex items-center gap-1.5 text-[0.72rem] font-semibold text-[#1a56c0] hover:bg-[#1a56c0]/[0.08] transition-colors"
                >
                  <CheckCheck size={14} aria-hidden="true" /> Mark all read
                </button>
              )}
            </div>
          </div>

          <div className="max-h-[min(420px,60vh)] overflow-y-auto">
            {failed && !items.length ? (
              <p className="px-4 py-8 text-center text-sm text-[#6b7a90]">
                Couldn’t load inquiries. Try refreshing.
              </p>
            ) : !list.length ? (
              <div className="px-4 py-10 flex flex-col items-center gap-2 text-center">
                <span className="w-10 h-10 rounded-full flex items-center justify-center bg-[#eef3fb] text-[#1a56c0]">
                  <Inbox size={18} aria-hidden="true" />
                </span>
                <p className="text-sm font-medium text-[#0b1a33]">No inquiries yet</p>
                <p className="text-xs text-[#6b7a90]">New messages from the website appear here.</p>
              </div>
            ) : (
              <ul role="list">
                {list.map((item) => {
                  const isNew = item.status === 'new';
                  const text = preview(item.message);
                  return (
                    <li key={item.id} style={{ borderBottom: '1px solid #eef2f7' }}>
                      <button
                        type="button"
                        onClick={() => openInquiry(item)}
                        className={`w-full text-left px-4 py-3 flex gap-3 transition-colors hover:bg-[#f5f8fc] focus-visible:bg-[#f5f8fc] focus-visible:outline-none ${
                          isNew ? 'bg-[#1a56c0]/[0.035]' : ''
                        }`}
                      >
                        <span
                          className="w-9 h-9 rounded-full flex items-center justify-center text-[0.7rem] font-bold flex-shrink-0"
                          style={
                            isNew
                              ? {
                                  background:
                                    'linear-gradient(120deg, #0a3f8f 0%, #1a56c0 55%, #1f68dc 100%)',
                                  color: '#fff',
                                }
                              : { background: '#eef3fb', color: '#1a56c0' }
                          }
                          aria-hidden="true"
                        >
                          {initials(item.name)}
                        </span>
                        <span className="flex-1 min-w-0">
                          <span className="flex items-center gap-2">
                            <span
                              className={`truncate text-[0.84rem] text-[#0b1a33] ${
                                isNew ? 'font-semibold' : 'font-medium'
                              }`}
                            >
                              {item.name || 'Anonymous'}
                            </span>
                            <span className="ml-auto flex-shrink-0 text-[0.68rem] text-[#6b7a90]">
                              {timeAgo(item.created_at)}
                            </span>
                          </span>
                          <span className="block truncate text-[0.72rem] font-medium text-[#1a56c0]">
                            {kindLabel(item)}
                          </span>
                          {text && (
                            <span className="mt-0.5 block text-[0.76rem] leading-snug text-[#4b5a71] line-clamp-2">
                              {text}
                            </span>
                          )}
                        </span>
                        {isNew && (
                          <span
                            className="mt-1.5 w-2 h-2 rounded-full bg-[#1a56c0] flex-shrink-0"
                            aria-label="New"
                          />
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              setOpen(false);
              navigate('/bossman/inquiries');
            }}
            className="w-full flex items-center justify-center gap-1.5 px-4 py-3 text-[0.78rem] font-semibold text-[#1a56c0] hover:bg-[#f5f8fc] transition-colors"
          >
            View all inquiries
            {items.length > LIST_SIZE && ` (${items.length})`}
            <ArrowRight size={14} aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
