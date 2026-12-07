import { useState, useEffect } from 'react';
import {
  MessageSquare,
  CheckCircle,
  XCircle,
  AlertOctagon,
  Trash2,
  CornerDownRight,
  ShieldAlert,
  Send,
  UserX,
  Plus,
} from 'lucide-react';

const C = {
  bg: '#f5f8fc',
  card: '#ffffff',
  border: 'rgba(26, 60, 120, 0.128)',
  text: '#0b1a33',
  muted: '#4b5a71',
  success: '#047857',
  error: '#be123c',
  warning: '#b45309',
};

export function AdminComments() {
  const [activeTab, setActiveTab] = useState<'pending' | 'approved' | 'spam' | 'blocked'>(
    'pending',
  );
  const [comments, setComments] = useState<any[]>([]);
  const [blocked, setBlocked] = useState<any[]>([]);
  const [replyTextMap, setReplyTextMap] = useState<Record<string, string>>({});
  const [replyOpenMap, setReplyOpenMap] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Block form states
  const [blockType, setBlockType] = useState<'ip' | 'email'>('ip');
  const [blockValue, setBlockValue] = useState('');
  const [blockReason, setBlockReason] = useState('');

  const token = localStorage.getItem('bossman_token');

  // Load comments
  const loadComments = async (status: string) => {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await fetch(`/api/comments/admin?status=${status}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Failed to load comments');
      const data = (await res.json()) as any[];
      setComments(data);
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Load blocked list
  const loadBlockedList = async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/comments/admin/blocked', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Failed to load blocked commenters list');
      const data = (await res.json()) as any[];
      setBlocked(data);
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'blocked') {
      loadBlockedList();
    } else {
      loadComments(activeTab);
    }
  }, [activeTab]);

  // Update Status
  const handleStatusUpdate = async (id: string, newStatus: string) => {
    try {
      const res = await fetch(`/api/comments/admin/${id}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });
      if (!res.ok) throw new Error('Failed to update status');
      setComments(comments.filter((c) => c.id !== id));
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Submit Reply
  const handleReplySubmit = async (parentId: string) => {
    const text = replyTextMap[parentId];
    if (!text) return;
    try {
      const res = await fetch(`/api/comments/admin/${parentId}/reply`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ commentText: text }),
      });
      if (!res.ok) throw new Error('Failed to submit reply');

      // Reset form
      setReplyTextMap({ ...replyTextMap, [parentId]: '' });
      setReplyOpenMap({ ...replyOpenMap, [parentId]: false });

      alert('Reply posted successfully!');
      if (activeTab === 'approved') {
        loadComments('approved');
      }
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Block Commenter
  const handleBlockCommenter = async (type: 'ip' | 'email', value: string, reason = '') => {
    if (
      !confirm(
        `Are you sure you want to block this ${type}: "${value}"? This will also flag all their comments as spam.`,
      )
    )
      return;
    try {
      const res = await fetch('/api/comments/admin/block', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ type, value, reason }),
      });
      if (!res.ok) throw new Error('Failed to block commenter');
      alert(`Blocked ${type} successfully.`);
      if (activeTab === 'blocked') {
        loadBlockedList();
      } else {
        loadComments(activeTab);
      }
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Add block manually
  const handleAddBlockManually = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!blockValue) return;
    try {
      const res = await fetch('/api/comments/admin/block', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ type: blockType, value: blockValue, reason: blockReason }),
      });
      if (!res.ok) throw new Error('Failed to block commenter');
      setBlockValue('');
      setBlockReason('');
      loadBlockedList();
    } catch (err: any) {
      alert(err.message);
    }
  };

  // Unblock Commenter
  const handleUnblock = async (id: string) => {
    try {
      const res = await fetch(`/api/comments/admin/blocked/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Failed to unblock');
      setBlocked(blocked.filter((b) => b.id !== id));
    } catch (err: any) {
      alert(err.message);
    }
  };

  return (
    <div className="space-y-6">
      {/* Tab selectors */}
      <div className="flex border-b border-[#1a3c78]/[0.08] pb-px gap-4">
        {[
          { id: 'pending', label: 'Pending Approval', icon: MessageSquare },
          { id: 'approved', label: 'Approved', icon: CheckCircle },
          { id: 'spam', label: 'Spam Queue', icon: AlertOctagon },
          { id: 'blocked', label: 'IP & Email Blacklist', icon: ShieldAlert },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 pb-3 text-xs font-semibold uppercase tracking-wider border-b-2 transition-all cursor-pointer ${
                isActive
                  ? 'border-[#1a56c0] text-[#0b1a33]'
                  : 'border-transparent text-[#4b5a71] hover:text-[#0b1a33]'
              }`}
            >
              <Icon size={14} /> {tab.label}
            </button>
          );
        })}
      </div>

      {errorMsg && (
        <p
          className="text-xs font-semibold px-4 py-3 rounded-lg border border-red-500/20"
          style={{ background: 'rgba(244,63,94,0.06)', color: C.error }}
        >
          {errorMsg}
        </p>
      )}

      {loading ? (
        <p className="text-xs text-[#4b5a71] animate-pulse">Loading moderation queue...</p>
      ) : activeTab === 'blocked' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Add Block Form */}
          <div
            className="lg:col-span-4 p-6 rounded-2xl border space-y-4"
            style={{ background: C.card, borderColor: C.border }}
          >
            <h3 className="font-semibold text-sm text-[#0b1a33] flex items-center gap-2">
              <UserX size={15} /> Add Block Entry
            </h3>
            <form onSubmit={handleAddBlockManually} className="space-y-3">
              <div className="space-y-1">
                <label
                  htmlFor="block-type"
                  className="text-[10px] text-[#4b5a71] uppercase tracking-wider"
                >
                  Type
                </label>
                <select
                  id="block-type"
                  value={blockType}
                  onChange={(e) => setBlockType(e.target.value as any)}
                  className="w-full bg-[#f5f8fc] text-xs text-[#0b1a33] border border-[#1a3c78]/[0.08] rounded-xl px-3 py-2 focus:outline-none"
                >
                  <option value="ip">IP Address</option>
                  <option value="email">Email Address</option>
                </select>
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="block-value"
                  className="text-[10px] text-[#4b5a71] uppercase tracking-wider"
                >
                  Value (IP or Email)
                </label>
                <input
                  id="block-value"
                  type="text"
                  value={blockValue}
                  onChange={(e) => setBlockValue(e.target.value)}
                  placeholder={blockType === 'ip' ? '127.0.0.1' : 'spam@domain.com'}
                  required
                  className="w-full bg-[#f5f8fc] text-xs text-[#0b1a33] border border-[#1a3c78]/[0.08] rounded-xl px-3 py-2 focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label
                  htmlFor="block-reason"
                  className="text-[10px] text-[#4b5a71] uppercase tracking-wider"
                >
                  Reason
                </label>
                <input
                  id="block-reason"
                  type="text"
                  value={blockReason}
                  onChange={(e) => setBlockReason(e.target.value)}
                  placeholder="e.g. Injected spam URLs"
                  className="w-full bg-[#f5f8fc] text-xs text-[#0b1a33] border border-[#1a3c78]/[0.08] rounded-xl px-3 py-2 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full flex items-center justify-center gap-1.5 py-2 px-3 bg-[#1a56c0] text-[#0b1a33] font-semibold text-xs rounded-xl hover:opacity-90 cursor-pointer"
              >
                <Plus size={14} /> Add Block Entry
              </button>
            </form>
          </div>

          {/* Blocked List Table */}
          <div
            className="lg:col-span-8 p-6 rounded-2xl border space-y-4"
            style={{ background: C.card, borderColor: C.border }}
          >
            <h3 className="font-semibold text-sm text-[#0b1a33]">Blocked List</h3>
            {blocked.length === 0 ? (
              <p className="text-xs text-[#4b5a71]">No blocks active.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#1a3c78]/[0.08] text-[#4b5a71]">
                      <th className="pb-2">Type</th>
                      <th className="pb-2">Value</th>
                      <th className="pb-2">Reason</th>
                      <th className="pb-2 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {blocked.map((b) => (
                      <tr key={b.id} className="border-b border-[#1a3c78]/[0.08]">
                        <td className="py-2.5">
                          <span
                            className={`px-1.5 py-0.5 rounded text-[9px] font-mono uppercase font-bold text-[#0b1a33] ${
                              b.type === 'ip' ? 'bg-[#9333EA]' : 'bg-[#b91c1c]'
                            }`}
                          >
                            {b.type}
                          </span>
                        </td>
                        <td className="py-2.5 font-semibold text-[#0b1a33]">{b.value}</td>
                        <td className="py-2.5 text-[#4b5a71] max-w-[150px] truncate">
                          {b.reason || 'No reason'}
                        </td>
                        <td className="py-2.5 text-right">
                          <button
                            onClick={() => handleUnblock(b.id)}
                            className="text-xs font-semibold px-2 py-1 rounded bg-[#b91c1c]/10 text-[#b91c1c] hover:bg-[#b91c1c]/20 cursor-pointer"
                          >
                            Unblock
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Comments moderation feed */
        <div className="space-y-4">
          {comments.length === 0 ? (
            <p
              className="text-xs text-[#4b5a71] p-6 rounded-2xl border text-center"
              style={{ background: C.card, borderColor: C.border }}
            >
              No comments in this category.
            </p>
          ) : (
            comments.map((comment) => {
              const isReplyOpen = !!replyOpenMap[comment.id];
              return (
                <div
                  key={comment.id}
                  className="p-5 rounded-2xl border space-y-4"
                  style={{ background: C.card, borderColor: C.border }}
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold text-[#0b1a33]">{comment.authorName}</span>
                        <span className="text-[10px] text-[#4b5a71]">({comment.authorEmail})</span>
                        {comment.parentId && (
                          <span className="inline-flex items-center gap-0.5 text-[9px] text-[#4b5a71] bg-[#1a3c78]/[0.08] px-1.5 py-0.5 rounded">
                            <CornerDownRight size={10} /> Reply
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] text-[#4b5a71]">
                        Article: <span className="font-mono">{comment.articleSlug}</span> | IP:{' '}
                        <span className="font-mono text-[#0b1a33]">{comment.ipAddress}</span> | Date:{' '}
                        {new Date(comment.createdAt).toLocaleString()}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {activeTab === 'pending' && (
                        <>
                          <button
                            onClick={() => handleStatusUpdate(comment.id, 'approved')}
                            className="flex items-center gap-1.5 py-1 px-2.5 bg-[#047857]/10 text-[#047857] hover:bg-[#047857]/20 font-bold text-[10px] uppercase rounded-lg transition-colors cursor-pointer"
                          >
                            <CheckCircle size={11} /> Approve
                          </button>
                          <button
                            onClick={() => handleStatusUpdate(comment.id, 'rejected')}
                            className="flex items-center gap-1.5 py-1 px-2.5 bg-[#be123c]/10 text-[#be123c] hover:bg-[#be123c]/20 font-bold text-[10px] uppercase rounded-lg transition-colors cursor-pointer"
                          >
                            <XCircle size={11} /> Reject
                          </button>
                          <button
                            onClick={() => handleStatusUpdate(comment.id, 'spam')}
                            className="flex items-center gap-1.5 py-1 px-2.5 bg-[#b45309]/10 text-[#b45309] hover:bg-[#b45309]/20 font-bold text-[10px] uppercase rounded-lg transition-colors cursor-pointer"
                          >
                            <AlertOctagon size={11} /> Mark Spam
                          </button>
                        </>
                      )}

                      {activeTab === 'approved' && (
                        <>
                          <button
                            onClick={() =>
                              setReplyOpenMap({ ...replyOpenMap, [comment.id]: !isReplyOpen })
                            }
                            className="flex items-center gap-1.5 py-1 px-2.5 bg-[#1a56c0]/10 text-[#1a56c0] hover:bg-[#1a56c0]/20 font-bold text-[10px] uppercase rounded-lg transition-colors cursor-pointer"
                          >
                            Reply
                          </button>
                          <button
                            onClick={() => handleStatusUpdate(comment.id, 'spam')}
                            className="flex items-center gap-1.5 py-1 px-2.5 bg-[#b45309]/10 text-[#b45309] hover:bg-[#b45309]/20 font-bold text-[10px] uppercase rounded-lg transition-colors cursor-pointer"
                          >
                            Spam
                          </button>
                          <button
                            onClick={() => handleStatusUpdate(comment.id, 'rejected')}
                            className="flex items-center gap-1.5 py-1.5 px-2 bg-[#be123c]/10 text-[#be123c] hover:bg-[#be123c]/20 rounded-lg cursor-pointer"
                          >
                            <Trash2 size={11} />
                          </button>
                        </>
                      )}

                      {activeTab === 'spam' && (
                        <>
                          <button
                            onClick={() => handleStatusUpdate(comment.id, 'approved')}
                            className="flex items-center gap-1.5 py-1 px-2.5 bg-[#047857]/10 text-[#047857] hover:bg-[#047857]/20 font-bold text-[10px] uppercase rounded-lg transition-colors cursor-pointer"
                          >
                            Not Spam
                          </button>
                          <button
                            onClick={() => handleStatusUpdate(comment.id, 'rejected')}
                            className="flex items-center gap-1.5 py-1.5 px-2 bg-[#be123c]/10 text-[#be123c] hover:bg-[#be123c]/20 rounded-lg cursor-pointer"
                          >
                            <Trash2 size={11} />
                          </button>
                        </>
                      )}

                      {/* Blacklist buttons */}
                      <button
                        onClick={() =>
                          handleBlockCommenter('ip', comment.ipAddress, `Spam commenting from IP`)
                        }
                        className="flex items-center gap-1 py-1 px-2 text-[#b91c1c] border border-[#b91c1c]/20 bg-[#b91c1c]/5 hover:bg-[#b91c1c]/15 text-[10px] font-semibold rounded-lg cursor-pointer"
                      >
                        Block IP
                      </button>
                      <button
                        onClick={() =>
                          handleBlockCommenter(
                            'email',
                            comment.authorEmail,
                            `Spam commenting from Email`,
                          )
                        }
                        className="flex items-center gap-1 py-1 px-2 text-[#b91c1c] border border-[#b91c1c]/20 bg-[#b91c1c]/5 hover:bg-[#b91c1c]/15 text-[10px] font-semibold rounded-lg cursor-pointer"
                      >
                        Block Email
                      </button>
                    </div>
                  </div>

                  <p className="text-xs text-[#0b1a33] leading-relaxed whitespace-pre-wrap pl-1">
                    {comment.commentText}
                  </p>

                  {/* Inline admin reply field */}
                  {isReplyOpen && (
                    <div className="pl-4 border-l-2 border-[#1a3c78]/[0.08] space-y-2 mt-3 pt-2">
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={replyTextMap[comment.id] || ''}
                          onChange={(e) =>
                            setReplyTextMap({ ...replyTextMap, [comment.id]: e.target.value })
                          }
                          placeholder="Type official staff reply..."
                          className="flex-1 bg-[#f5f8fc] text-xs text-[#0b1a33] border border-[#1a3c78]/[0.08] rounded-xl px-3 py-2 focus:outline-none"
                        />
                        <button
                          onClick={() => handleReplySubmit(comment.id)}
                          className="px-3 bg-[#1a56c0] hover:opacity-90 text-[#0b1a33] rounded-xl flex items-center justify-center cursor-pointer"
                        >
                          <Send size={12} />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
