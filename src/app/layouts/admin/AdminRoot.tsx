import { useEffect, useState, useCallback } from 'react';
import { Outlet, useNavigate, useLocation, Link } from 'react-router';
import {
  LayoutDashboard,
  LogOut,
  Settings,
  FileText,
  ShoppingBag,
  MessageSquare,
  Image as ImageIcon,
  Menu,
  Search,
  Navigation2,
  X,
  ChevronRight,
  Zap,
  Layers,
  Cpu,
  Briefcase,
  Newspaper,
  BarChart2,
  Users,
  Tag,
  Quote,
  Handshake,
  Award,
  PanelBottom,
  Globe,
  ShieldCheck,
} from 'lucide-react';
import logoWhite from '../../../assets/zaynco-llc-logo-white.png';
import { NotificationsMenu } from './NotificationsMenu';
import './AdminTheme.css';

const NAV_ITEMS = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/bossman', exact: true },
  { icon: BarChart2, label: 'Analytics', path: '/bossman/analytics' },
  { icon: FileText, label: 'Pages & CMS', path: '/bossman/pages' },
  { icon: Handshake, label: 'Partners', path: '/bossman/partners' },
  { icon: Award, label: 'Valued Clients', path: '/bossman/clients' },
  { icon: Globe, label: 'Countries', path: '/bossman/countries' },
  { icon: Layers, label: 'Services', path: '/bossman/services' },
  { icon: Cpu, label: 'Tech Stack', path: '/bossman/tech-stack' },
  { icon: Briefcase, label: 'Works', path: '/bossman/works' },
  { icon: Newspaper, label: 'Articles', path: '/bossman/articles' },
  { icon: Quote, label: 'Testimonials', path: '/bossman/testimonials' },
  { icon: MessageSquare, label: 'Comments', path: '/bossman/comments' },
  { icon: Tag, label: 'Categories', path: '/bossman/categories' },
  { icon: Users, label: 'Career', path: '/bossman/career' },
  { icon: Navigation2, label: 'Navigation', path: '/bossman/navigation' },
  { icon: ImageIcon, label: 'Media', path: '/bossman/media' },
  { icon: ShoppingBag, label: 'Products', path: '/bossman/products' },
  { icon: MessageSquare, label: 'Inquiries', path: '/bossman/inquiries' },
  { icon: Search, label: 'SEO', path: '/bossman/seo' },
  { icon: PanelBottom, label: 'Footer & Contacts', path: '/bossman/footer' },
  { icon: Settings, label: 'Settings', path: '/bossman/settings' },
  { icon: ShieldCheck, label: 'Security', path: '/bossman/security' },
];

const PAGE_TITLES: Record<string, string> = {
  '/bossman': 'Dashboard',
  '/bossman/analytics': 'Analytics',
  '/bossman/pages': 'Pages & CMS',
  '/bossman/partners': 'Partners Management',
  '/bossman/clients': 'Valued Clients Management',
  '/bossman/footer': 'Footer & Contacts',
  '/bossman/countries': 'Countries We Worked In',
  '/bossman/navigation': 'Navigation',
  '/bossman/media': 'Media Manager',
  '/bossman/products': 'Products',
  '/bossman/services': 'Services',
  '/bossman/tech-stack': 'Tech Stack',
  '/bossman/works': 'Works / Case Studies',
  '/bossman/articles': 'Articles',
  '/bossman/testimonials': 'Testimonials',
  '/bossman/comments': 'Comments Moderation',
  '/bossman/categories': 'Category Management',
  '/bossman/career': 'Career / Jobs',
  '/bossman/inquiries': 'Inquiries',
  '/bossman/seo': 'SEO Overview',
  '/bossman/settings': 'Settings',
  '/bossman/security': 'Security',
};

export function AdminRoot() {
  const navigate = useNavigate();
  const location = useLocation();
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  // The phone drawer always shows labels, even if the desktop sidebar is collapsed.
  const showLabels = isSidebarOpen || isMobileSidebarOpen;

  useEffect(() => {
    const token = localStorage.getItem('bossman_token');
    if (!token && location.pathname !== '/bossman/login') {
      navigate('/bossman/login');
    } else {
      setIsAuthenticated(true);
    }
  }, [location.pathname, navigate]);

  // Validate the stored token against the server once. A token can be valid
  // in shape but dead (expired, or signed with a changed JWT_SECRET). Without
  // this check every admin fetch silently 401s and the dashboard renders empty
  // instead of bouncing to login.
  useEffect(() => {
    const token = localStorage.getItem('bossman_token');
    if (!token || location.pathname === '/bossman/login') return;
    fetch('/api/bossman/auth/verify', { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => {
        if (!r.ok) throw new Error('invalid');
      })
      .catch(() => {
        localStorage.removeItem('bossman_token');
        navigate('/bossman/login');
      });
  }, [navigate]);

  // Close mobile sidebar on route change
  useEffect(() => {
    setIsMobileSidebarOpen(false);
  }, [location.pathname]);

  const handleLogout = useCallback(() => {
    localStorage.removeItem('bossman_token');
    navigate('/bossman/login');
  }, [navigate]);

  if (isAuthenticated === null) return null;
  if (location.pathname === '/bossman/login') return <Outlet />;

  const currentTitle = PAGE_TITLES[location.pathname] ?? 'Admin';

  const NavItem = ({
    icon: Icon,
    label,
    path,
    exact,
  }: {
    icon: any;
    label: string;
    path: string;
    exact?: boolean;
  }) => {
    const isActive = exact ? location.pathname === path : location.pathname.startsWith(path);
    return (
      <button
        onClick={() => navigate(path)}
        className={`group w-full flex items-center gap-3 px-3 py-2.5 text-[0.82rem] font-medium rounded-xl transition-all duration-200 ${
          isActive
            ? 'text-[#0b1a33] font-semibold shadow-[0_10px_24px_-14px_rgba(0,0,0,0.7)]'
            : 'text-[#b9c7de] hover:text-white hover:bg-white/[0.07]'
        }`}
        style={
          isActive
            ? {
                background: '#ffffff',
                border: '1px solid #ffffff',
              }
            : { border: '1px solid transparent' }
        }
      >
        <span
          className={`flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-200 ${
            isActive
              ? 'admin-on-fill bg-[#1a56c0] shadow-[0_6px_14px_-6px_rgba(10,63,143,0.6)]'
              : 'bg-white/[0.07] group-hover:bg-white/[0.12]'
          }`}
        >
          <Icon size={15} />
        </span>
        <span
          className={`transition-all duration-300 ${!showLabels ? 'opacity-0 w-0 overflow-hidden' : 'opacity-100'}`}
        >
          {label}
        </span>
        {isActive && showLabels && <ChevronRight size={12} className="ml-auto opacity-60" />}
      </button>
    );
  };

  return (
    <div
      className="zayn-admin flex h-screen w-full overflow-hidden"
      style={{ background: '#f5f8fc', color: '#0b1a33' }}
    >
      {/* Mobile Overlay */}
      {isMobileSidebarOpen && (
        // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- backdrop click-to-close convenience; the sidebar toggle button provides the keyboard path
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-30 md:hidden"
          onClick={() => setIsMobileSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`flex-shrink-0 flex flex-col h-full transition-all duration-300 ease-in-out z-40
          ${isMobileSidebarOpen ? 'fixed inset-y-0 left-0 translate-x-0 md:relative' : 'fixed inset-y-0 left-0 -translate-x-full md:relative md:translate-x-0'}
          ${showLabels ? 'w-[220px]' : 'w-[72px]'}
        `}
        data-admin-navy=""
        style={{
          background:
            'radial-gradient(70% 45% at 0% 0%, rgba(35,118,237,0.28), transparent 70%), radial-gradient(80% 40% at 100% 100%, rgba(26,86,192,0.26), transparent 70%), linear-gradient(170deg, #0b1a33 0%, #10284f 60%, #163a72 100%)',
          borderRight: '1px solid rgba(255,255,255,0.06)',
        }}
      >
        {/* Logo area */}
        <div
          className={`h-16 flex items-center flex-shrink-0 transition-all duration-300 ${showLabels ? 'px-5' : 'px-4 justify-center'}`}
          style={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}
        >
          {showLabels ? (
            <div className="flex items-center gap-2.5">
              <img src={logoWhite} alt="Zaynco" className="h-6 w-auto" />
              <div>
                <span className="text-[0.65rem] font-mono uppercase tracking-widest text-[#9cbcf2] block leading-none">
                  CMS
                </span>
              </div>
            </div>
          ) : (
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{
                background: 'linear-gradient(120deg, #0a3f8f 0%, #1a56c0 55%, #1f68dc 100%)',
              }}
            >
              <Zap size={16} className="text-[#0b1a33]" />
            </div>
          )}
        </div>

        {/* Navigation */}
        <div
          className="flex-1 overflow-y-auto py-4 px-3 space-y-1"
          style={{ scrollbarWidth: 'thin', scrollbarColor: 'rgba(156,188,242,0.25) transparent' }}
        >
          {showLabels && (
            <p className="text-[0.6rem] uppercase tracking-widest text-[#7f93b5] px-3 pb-2 font-mono">
              Menu
            </p>
          )}
          {NAV_ITEMS.map((item) => (
            <NavItem key={item.path} {...item} />
          ))}
        </div>

        {/* Bottom section */}
        <div
          className="px-3 pb-4 space-y-1 flex-shrink-0"
          style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '12px' }}
        >
          <Link
            to="/"
            target="_blank"
            className={`group w-full flex items-center gap-3 px-3 py-2.5 text-[0.82rem] font-medium rounded-xl transition-all duration-200 text-[#b9c7de] hover:text-white hover:bg-white/[0.07] ${!showLabels ? 'justify-center' : ''}`}
            style={{ border: '1px solid transparent' }}
          >
            <span className="flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center bg-white/[0.07] group-hover:bg-white/[0.12] transition-all">
              <Zap size={14} />
            </span>
            {showLabels && <span>View Site</span>}
          </Link>

          <button
            onClick={handleLogout}
            className={`group w-full flex items-center gap-3 px-3 py-2.5 text-[0.82rem] font-medium rounded-xl transition-all duration-200 text-[#b9c7de] hover:text-red-300 hover:bg-red-500/15 ${!showLabels ? 'justify-center' : ''}`}
            style={{ border: '1px solid transparent' }}
          >
            <span className="flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center bg-white/[0.07] group-hover:bg-red-500/15 transition-all">
              <LogOut size={14} />
            </span>
            {showLabels && <span>Sign Out</span>}
          </button>
        </div>

        {/* Sidebar Toggle (desktop) */}
        <button
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className="absolute -right-3 top-[72px] hidden md:flex w-6 h-6 rounded-full items-center justify-center transition-all duration-200 hover:scale-110 z-50"
          style={{
            background: '#ffffff',
            border: '1px solid rgba(26,60,120,0.192)',
            color: '#4b5a71',
          }}
        >
          <ChevronRight
            size={11}
            className={`transition-transform duration-300 ${isSidebarOpen ? 'rotate-180' : ''}`}
          />
        </button>
      </aside>

      {/* Main Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Topbar */}
        <header
          className="h-16 flex items-center justify-between px-4 sm:px-6 flex-shrink-0 gap-3 sm:gap-4"
          style={{
            background: '#ffffff',
            borderBottom: '1px solid rgba(26,60,120,0.096)',
          }}
        >
          <div className="flex items-center gap-3">
            {/* Mobile menu button */}
            <button
              onClick={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
              className="md:hidden w-9 h-9 rounded-lg flex items-center justify-center text-[#4b5a71] hover:text-[#0b1a33] hover:bg-[#1a3c78]/[0.08] transition-all"
            >
              {isMobileSidebarOpen ? <X size={18} /> : <Menu size={18} />}
            </button>

            <div>
              <h1 className="font-semibold text-base text-[#0b1a33] leading-none">
                {currentTitle}
              </h1>
              <p className="text-[0.68rem] text-[#6b7a90] mt-0.5 font-mono">Zaynco CMS</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Quick search hint */}
            <div
              className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg text-[0.75rem] text-[#6b7a90] cursor-pointer hover:text-[#4b5a71] transition-colors"
              style={{
                background: 'rgba(26,60,120,0.064)',
                border: '1px solid rgba(26,60,120,0.112)',
              }}
            >
              <Search size={13} />
              <span>Search...</span>
              <kbd
                className="ml-2 px-1.5 py-0.5 rounded text-[0.6rem]"
                style={{
                  background: 'rgba(26,60,120,0.096)',
                  border: '1px solid rgba(26,60,120,0.16)',
                }}
              >
                ⌘K
              </kbd>
            </div>

            {/* Notifications: latest website inquiries */}
            <NotificationsMenu />

            {/* Avatar */}
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center text-[0.75rem] font-bold text-[#0b1a33] flex-shrink-0"
              style={{
                background: 'linear-gradient(120deg, #0a3f8f 0%, #1a56c0 55%, #1f68dc 100%)',
              }}
            >
              Z
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-auto" style={{ background: '#f5f8fc' }}>
          <div className="p-4 sm:p-6 max-w-[1400px] mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
