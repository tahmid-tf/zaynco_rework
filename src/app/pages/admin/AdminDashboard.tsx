import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import {
  MessageSquare,
  ShoppingBag,
  FileText,
  Receipt,
  ArrowUpRight,
  TrendingUp,
  Users,
  Clock,
  CheckCircle2,
  AlertCircle,
  Activity,
  Navigation2,
  Image as ImageIcon,
  Settings,
  Search,
  ChevronRight,
  Inbox,
} from 'lucide-react';

interface Stat {
  label: string;
  value: string | number;
  icon: any;
  trend?: string;
  trendUp?: boolean;
  accent: string;
  path: string;
}

interface Inquiry {
  id: string;
  name: string;
  email: string;
  status: string;
  created_at: string;
  service?: string;
}

interface Product {
  id: string;
  title: string;
  price: number;
  is_active: boolean;
}

const token = () => localStorage.getItem('bossman_token');

const QUICK_ACTIONS = [
  {
    icon: MessageSquare,
    label: 'View Inquiries',
    desc: 'Review new leads',
    path: '/bossman/inquiries',
    accent: '#047857',
  },
  {
    icon: ShoppingBag,
    label: 'Manage Products',
    desc: 'Edit pricing plans',
    path: '/bossman/products',
    accent: '#1a56c0',
  },
  {
    icon: FileText,
    label: 'Edit Pages',
    desc: 'Update content',
    path: '/bossman/pages',
    accent: '#7e22ce',
  },
  {
    icon: ImageIcon,
    label: 'Media Manager',
    desc: 'Upload assets',
    path: '/bossman/media',
    accent: '#c2410c',
  },
  {
    icon: Navigation2,
    label: 'Navigation',
    desc: 'Manage links',
    path: '/bossman/navigation',
    accent: '#2376ed',
  },
  {
    icon: Settings,
    label: 'Settings',
    desc: 'Site configuration',
    path: '/bossman/settings',
    accent: '#be185d',
  },
  {
    icon: Receipt,
    label: 'Invoices',
    desc: 'Create & send invoices',
    path: '/bossman/invoices',
    accent: '#b45309',
  },
  {
    icon: Search,
    label: 'SEO Dashboard',
    desc: 'Optimize visibility',
    path: '/bossman/seo',
    accent: '#0D9488',
  },
];

export function AdminDashboard() {
  const navigate = useNavigate();
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const headers = { Authorization: `Bearer ${token()}` };
    Promise.all([
      fetch('/api/bossman/inquiries', { headers }).then((r) => (r.ok ? r.json() : [])),
      fetch('/api/bossman/products', { headers }).then((r) => (r.ok ? r.json() : [])),
    ])
      .then(([inqData, prodData]) => {
        setInquiries(inqData as Inquiry[]);
        setProducts(prodData as Product[]);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const newInquiries = inquiries.filter((i) => i.status === 'new').length;
  const activeProducts = products.filter((p) => p.is_active).length;

  const stats: Stat[] = [
    {
      label: 'Total Inquiries',
      value: inquiries.length,
      icon: Inbox,
      trend: newInquiries > 0 ? `${newInquiries} new` : 'All read',
      trendUp: newInquiries > 0,
      accent: '#1a56c0',
      path: '/bossman/inquiries',
    },
    {
      label: 'Active Products',
      value: activeProducts,
      icon: ShoppingBag,
      trend: `${products.length} total`,
      trendUp: true,
      accent: '#047857',
      path: '/bossman/products',
    },
    {
      label: 'Unread Leads',
      value: newInquiries,
      icon: AlertCircle,
      trend: newInquiries === 0 ? 'All clear' : 'Needs attention',
      trendUp: false,
      accent: '#b45309',
      path: '/bossman/inquiries',
    },
    {
      label: 'System Status',
      value: 'Online',
      icon: Activity,
      trend: 'All systems go',
      trendUp: true,
      accent: '#047857',
      path: '/bossman/settings',
    },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'new':
        return { bg: 'rgba(26,86,192,0.15)', text: '#1a56c0', border: 'rgba(26,86,192,0.3)' };
      case 'read':
        return { bg: 'rgba(16,185,129,0.12)', text: '#047857', border: 'rgba(16,185,129,0.25)' };
      case 'replied':
        return { bg: 'rgba(168,85,247,0.12)', text: '#7e22ce', border: 'rgba(168,85,247,0.25)' };
      default:
        return { bg: 'rgba(26,60,120,0.08)', text: '#4b5a71', border: 'rgba(26,60,120,0.16)' };
    }
  };

  const formatDate = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      const now = new Date();
      const diff = now.getTime() - d.getTime();
      const hours = Math.floor(diff / 3600000);
      const days = Math.floor(hours / 24);
      if (hours < 1) return 'Just now';
      if (hours < 24) return `${hours}h ago`;
      if (days === 1) return 'Yesterday';
      return `${days}d ago`;
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-2xl font-bold text-[#0b1a33] mb-1">
            Good{' '}
            {new Date().getHours() < 12
              ? 'morning'
              : new Date().getHours() < 18
                ? 'afternoon'
                : 'evening'}
            , Admin 👋
          </h2>
          <p className="text-sm" style={{ color: '#6b7a90' }}>
            Here's what's happening with your site today.
          </p>
        </div>
        <div
          className="hidden md:flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-mono"
          style={{
            background: 'rgba(16,185,129,0.1)',
            border: '1px solid rgba(16,185,129,0.2)',
            color: '#047857',
          }}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
          Live ·{' '}
          {new Date().toLocaleDateString('en-US', {
            weekday: 'short',
            month: 'short',
            day: 'numeric',
          })}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <button
              key={stat.label}
              onClick={() => navigate(stat.path)}
              className="group text-left p-5 rounded-2xl transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl"
              style={{
                background: '#ffffff',
                border: '1px solid rgba(26,60,120,0.096)',
              }}
            >
              <div className="flex items-start justify-between mb-4">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{ background: `${stat.accent}18`, border: `1px solid ${stat.accent}30` }}
                >
                  <Icon size={18} style={{ color: stat.accent }} />
                </div>
                <ArrowUpRight
                  size={14}
                  className="opacity-0 group-hover:opacity-60 transition-opacity"
                  style={{ color: stat.accent }}
                />
              </div>
              <div className="text-3xl font-bold text-[#0b1a33] mb-1 font-display">
                {loading ? (
                  <div
                    className="h-8 w-12 rounded-lg animate-pulse"
                    style={{ background: 'rgba(26,60,120,0.096)' }}
                  />
                ) : (
                  stat.value
                )}
              </div>
              <div className="text-xs mb-2" style={{ color: '#4b5a71' }}>
                {stat.label}
              </div>
              {stat.trend && (
                <div
                  className="flex items-center gap-1 text-[0.7rem]"
                  style={{ color: stat.trendUp ? '#047857' : '#b45309' }}
                >
                  <TrendingUp size={10} />
                  {stat.trend}
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Two column layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Recent Inquiries */}
        <div
          className="lg:col-span-2 rounded-2xl overflow-hidden"
          style={{ background: '#ffffff', border: '1px solid rgba(26,60,120,0.096)' }}
        >
          <div
            className="flex items-center justify-between px-5 py-4"
            style={{ borderBottom: '1px solid rgba(26,60,120,0.096)' }}
          >
            <div className="flex items-center gap-2.5">
              <div
                className="w-7 h-7 rounded-lg flex items-center justify-center"
                style={{
                  background: 'rgba(26,86,192,0.15)',
                  border: '1px solid rgba(26,86,192,0.25)',
                }}
              >
                <MessageSquare size={13} className="text-[#1a56c0]" />
              </div>
              <h3 className="font-semibold text-sm text-[#0b1a33]">Recent Inquiries</h3>
            </div>
            <button
              onClick={() => navigate('/bossman/inquiries')}
              className="text-xs flex items-center gap-1 transition-colors hover:text-[#0b1a33]"
              style={{ color: '#6b7a90' }}
            >
              View all <ChevronRight size={12} />
            </button>
          </div>

          <div className="divide-y" style={{ borderColor: 'rgba(26,60,120,0.064)' }}>
            {loading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="px-5 py-4 flex items-center gap-3">
                  <div
                    className="w-9 h-9 rounded-xl animate-pulse"
                    style={{ background: 'rgba(26,60,120,0.096)', flexShrink: 0 }}
                  />
                  <div className="flex-1 space-y-2">
                    <div
                      className="h-3 w-32 rounded animate-pulse"
                      style={{ background: 'rgba(26,60,120,0.096)' }}
                    />
                    <div
                      className="h-2.5 w-48 rounded animate-pulse"
                      style={{ background: 'rgba(26,60,120,0.064)' }}
                    />
                  </div>
                </div>
              ))
            ) : inquiries.length === 0 ? (
              <div className="px-5 py-12 text-center">
                <Inbox size={32} className="mx-auto mb-3 opacity-20" style={{ color: '#4b5a71' }} />
                <p className="text-sm" style={{ color: '#6b7a90' }}>
                  No inquiries yet
                </p>
              </div>
            ) : (
              inquiries.slice(0, 5).map((inq) => {
                const s = getStatusColor(inq.status);
                const initials = (inq.name || 'U')
                  .split(' ')
                  .map((n) => n[0])
                  .join('')
                  .slice(0, 2)
                  .toUpperCase();
                return (
                  <button
                    key={inq.id}
                    onClick={() => navigate('/bossman/inquiries')}
                    className="w-full px-5 py-4 flex items-center gap-3 text-left transition-all hover:bg-[#1a3c78]/[0.04] group"
                  >
                    <div
                      className="w-9 h-9 rounded-xl flex items-center justify-center text-xs font-bold flex-shrink-0"
                      style={{
                        background: 'rgba(26,86,192,0.15)',
                        border: '1px solid rgba(26,86,192,0.2)',
                        color: '#1a56c0',
                      }}
                    >
                      {initials}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="text-sm font-medium text-[#0b1a33] truncate">
                          {inq.name || 'Anonymous'}
                        </span>
                        <span
                          className="text-[0.6rem] px-1.5 py-0.5 rounded-md font-mono uppercase tracking-wide flex-shrink-0"
                          style={{
                            background: s.bg,
                            color: s.text,
                            border: `1px solid ${s.border}`,
                          }}
                        >
                          {inq.status}
                        </span>
                      </div>
                      <p className="text-xs truncate" style={{ color: '#6b7a90' }}>
                        {inq.email} {inq.service && `· ${inq.service}`}
                      </p>
                    </div>
                    <div className="text-[0.68rem] flex-shrink-0" style={{ color: '#6b7a90' }}>
                      {formatDate(inq.created_at)}
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right column: products + status */}
        <div className="space-y-4">
          {/* Active Products */}
          <div
            className="rounded-2xl overflow-hidden"
            style={{ background: '#ffffff', border: '1px solid rgba(26,60,120,0.096)' }}
          >
            <div
              className="flex items-center justify-between px-5 py-4"
              style={{ borderBottom: '1px solid rgba(26,60,120,0.096)' }}
            >
              <div className="flex items-center gap-2.5">
                <div
                  className="w-7 h-7 rounded-lg flex items-center justify-center"
                  style={{
                    background: 'rgba(16,185,129,0.12)',
                    border: '1px solid rgba(16,185,129,0.22)',
                  }}
                >
                  <ShoppingBag size={13} className="text-[#047857]" />
                </div>
                <h3 className="font-semibold text-sm text-[#0b1a33]">Products</h3>
              </div>
              <button
                onClick={() => navigate('/bossman/products')}
                className="text-xs flex items-center gap-1 transition-colors hover:text-[#0b1a33]"
                style={{ color: '#6b7a90' }}
              >
                Manage <ChevronRight size={12} />
              </button>
            </div>
            <div className="p-3 space-y-2">
              {loading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-12 rounded-xl animate-pulse"
                    style={{ background: 'rgba(26,60,120,0.064)' }}
                  />
                ))
              ) : products.length === 0 ? (
                <div className="py-8 text-center">
                  <ShoppingBag
                    size={24}
                    className="mx-auto mb-2 opacity-20"
                    style={{ color: '#4b5a71' }}
                  />
                  <p className="text-xs" style={{ color: '#6b7a90' }}>
                    No products
                  </p>
                </div>
              ) : (
                products.slice(0, 4).map((prod) => (
                  <div
                    key={prod.id}
                    className="flex items-center justify-between px-3 py-2.5 rounded-xl"
                    style={{
                      background: 'rgba(26,60,120,0.048)',
                      border: '1px solid rgba(26,60,120,0.08)',
                    }}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                        style={{ background: prod.is_active ? '#047857' : '#6b7a90' }}
                      />
                      <span className="text-xs text-[#0b1a33] truncate">{prod.title}</span>
                    </div>
                    <span
                      className="text-xs font-mono flex-shrink-0 ml-2"
                      style={{ color: '#047857' }}
                    >
                      ${prod.price.toLocaleString()}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* System health mini-card */}
          <div
            className="rounded-2xl p-5"
            style={{ background: '#ffffff', border: '1px solid rgba(26,60,120,0.096)' }}
          >
            <div className="flex items-center gap-2 mb-4">
              <div
                className="w-7 h-7 rounded-lg flex items-center justify-center"
                style={{
                  background: 'rgba(16,185,129,0.12)',
                  border: '1px solid rgba(16,185,129,0.22)',
                }}
              >
                <Activity size={13} className="text-[#047857]" />
              </div>
              <h3 className="font-semibold text-sm text-[#0b1a33]">System Health</h3>
            </div>
            <div className="space-y-3">
              {[
                { label: 'API Server', status: 'Online', ok: true },
                { label: 'Database', status: 'Connected', ok: true },
                { label: 'Storage', status: 'Available', ok: true },
              ].map((item) => (
                <div key={item.label} className="flex items-center justify-between">
                  <span className="text-xs" style={{ color: '#4b5a71' }}>
                    {item.label}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span
                      className="w-1.5 h-1.5 rounded-full"
                      style={{ background: item.ok ? '#047857' : '#be123c' }}
                    />
                    <span
                      className="text-[0.7rem] font-mono"
                      style={{ color: item.ok ? '#047857' : '#be123c' }}
                    >
                      {item.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div>
        <h3 className="text-sm font-semibold text-[#0b1a33] mb-3 flex items-center gap-2">
          <span>Quick Actions</span>
          <span
            className="text-[0.65rem] font-mono px-2 py-0.5 rounded"
            style={{ background: 'rgba(26,60,120,0.096)', color: '#6b7a90' }}
          >
            All Modules
          </span>
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {QUICK_ACTIONS.map((action) => {
            const Icon = action.icon;
            return (
              <button
                key={action.path}
                onClick={() => navigate(action.path)}
                className="group flex flex-col gap-3 p-4 rounded-2xl text-left transition-all duration-300 hover:-translate-y-0.5"
                style={{ background: '#ffffff', border: '1px solid rgba(26,60,120,0.096)' }}
              >
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center transition-all duration-200 group-hover:scale-110"
                  style={{
                    background: `${action.accent}18`,
                    border: `1px solid ${action.accent}30`,
                  }}
                >
                  <Icon size={16} style={{ color: action.accent }} />
                </div>
                <div>
                  <div className="text-[0.82rem] font-semibold text-[#0b1a33] mb-0.5">
                    {action.label}
                  </div>
                  <div className="text-[0.7rem]" style={{ color: '#6b7a90' }}>
                    {action.desc}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
