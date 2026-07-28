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
  Bell,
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
  Globe,
} from 'lucide-react';
import logoWhite from '../../../assets/zaynco-llc-logo-white.png';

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
  { icon: Settings, label: 'Settings', path: '/bossman/settings' },
];

const PAGE_TITLES: Record<string, string> = {
  '/bossman': 'Dashboard',
  '/bossman/analytics': 'Analytics',
  '/bossman/pages': 'Pages & CMS',
  '/bossman/partners': 'Partners Management',
  '/bossman/clients': 'Valued Clients Management',
  '/bossman/countries': 'Countries We Worked In',
  '/bossman/navigation': 'Navigation',
  '/bossman/media': 'Media Manager',
  '/bossman/products': 'Products',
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
};

export function AdminRoot() {
  const navigate = useNavigate();
  const location = useLocation();
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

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
          isActive ? 'text-white' : 'text-[#8B97B0] hover:text-white hover:bg-white/5'
        }`}
        style={
          isActive
            ? {
                background:
                  'linear-gradient(135deg, rgba(39,118,234,0.25) 0%, rgba(39,118,234,0.12) 100%)',
                border: '1px solid rgba(39,118,234,0.3)',
              }
            : { border: '1px solid transparent' }
        }
      >
        <span
          className={`flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-200 ${
            isActive
              ? 'bg-[#2776ea] shadow-[0_0_12px_rgba(39,118,234,0.5)]'
              : 'bg-white/5 group-hover:bg-white/10'
          }`}
        >
          <Icon size={15} />
        </span>
        <span
          className={`transition-all duration-300 ${!isSidebarOpen ? 'opacity-0 w-0 overflow-hidden' : 'opacity-100'}`}
        >
          {label}
        </span>
        {isActive && isSidebarOpen && <ChevronRight size={12} className="ml-auto opacity-60" />}
      </button>
    );
  };

  return (
    <div
      className="flex h-screen w-full overflow-hidden"
      style={{ background: '#0A0D14', color: '#E8EEFF' }}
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
        className={`relative flex-shrink-0 flex flex-col h-full transition-all duration-300 ease-in-out z-40
          ${isMobileSidebarOpen ? 'fixed inset-y-0 left-0 translate-x-0' : 'fixed inset-y-0 left-0 -translate-x-full md:relative md:translate-x-0'}
          ${isSidebarOpen ? 'w-[220px]' : 'w-[72px]'}
        `}
        style={{
          background: '#0D1117',
          borderRight: '1px solid rgba(255,255,255,0.06)',
        }}
      >
        {/* Logo area */}
        <div
          className={`h-16 flex items-center flex-shrink-0 transition-all duration-300 ${isSidebarOpen ? 'px-5' : 'px-4 justify-center'}`}
          style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}
        >
          {isSidebarOpen ? (
            <div className="flex items-center gap-2.5">
              <img src={logoWhite} alt="Zaynco" className="h-6 w-auto" />
              <div>
                <span className="text-[0.65rem] font-mono uppercase tracking-widest text-[#2776ea] block leading-none">
                  CMS
                </span>
              </div>
            </div>
          ) : (
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #2776ea 0%, #00317a 100%)' }}
            >
              <Zap size={16} className="text-white" />
            </div>
          )}
        </div>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          {isSidebarOpen && (
            <p className="text-[0.6rem] uppercase tracking-widest text-[#4A5568] px-3 pb-2 font-mono">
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
          style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '12px' }}
        >
          <Link
            to="/"
            target="_blank"
            className={`group w-full flex items-center gap-3 px-3 py-2.5 text-[0.82rem] font-medium rounded-xl transition-all duration-200 text-[#8B97B0] hover:text-white hover:bg-white/5 ${!isSidebarOpen ? 'justify-center' : ''}`}
            style={{ border: '1px solid transparent' }}
          >
            <span className="flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center bg-white/5 group-hover:bg-white/10 transition-all">
              <Zap size={14} />
            </span>
            {isSidebarOpen && <span>View Site</span>}
          </Link>

          <button
            onClick={handleLogout}
            className={`group w-full flex items-center gap-3 px-3 py-2.5 text-[0.82rem] font-medium rounded-xl transition-all duration-200 text-[#8B97B0] hover:text-red-400 hover:bg-red-500/10 ${!isSidebarOpen ? 'justify-center' : ''}`}
            style={{ border: '1px solid transparent' }}
          >
            <span className="flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center bg-white/5 group-hover:bg-red-500/10 transition-all">
              <LogOut size={14} />
            </span>
            {isSidebarOpen && <span>Sign Out</span>}
          </button>
        </div>

        {/* Sidebar Toggle (desktop) */}
        <button
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className="absolute -right-3 top-[72px] hidden md:flex w-6 h-6 rounded-full items-center justify-center transition-all duration-200 hover:scale-110 z-50"
          style={{
            background: '#1A2035',
            border: '1px solid rgba(255,255,255,0.12)',
            color: '#8B97B0',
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
          className="h-16 flex items-center justify-between px-6 flex-shrink-0 gap-4"
          style={{
            background: '#0D1117',
            borderBottom: '1px solid rgba(255,255,255,0.06)',
          }}
        >
          <div className="flex items-center gap-3">
            {/* Mobile menu button */}
            <button
              onClick={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
              className="md:hidden w-9 h-9 rounded-lg flex items-center justify-center text-[#8B97B0] hover:text-white hover:bg-white/5 transition-all"
            >
              {isMobileSidebarOpen ? <X size={18} /> : <Menu size={18} />}
            </button>

            <div>
              <h1 className="font-semibold text-base text-white leading-none">{currentTitle}</h1>
              <p className="text-[0.68rem] text-[#4A5568] mt-0.5 font-mono">Zaynco CMS</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Quick search hint */}
            <div
              className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg text-[0.75rem] text-[#4A5568] cursor-pointer hover:text-[#8B97B0] transition-colors"
              style={{
                background: 'rgba(255,255,255,0.04)',
                border: '1px solid rgba(255,255,255,0.07)',
              }}
            >
              <Search size={13} />
              <span>Search...</span>
              <kbd
                className="ml-2 px-1.5 py-0.5 rounded text-[0.6rem]"
                style={{
                  background: 'rgba(255,255,255,0.06)',
                  border: '1px solid rgba(255,255,255,0.1)',
                }}
              >
                ⌘K
              </kbd>
            </div>

            {/* Notification bell */}
            <button
              className="relative w-9 h-9 rounded-lg flex items-center justify-center text-[#8B97B0] hover:text-white hover:bg-white/5 transition-all"
              style={{ border: '1px solid rgba(255,255,255,0.07)' }}
            >
              <Bell size={16} />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#2776ea]" />
            </button>

            {/* Avatar */}
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center text-[0.75rem] font-bold text-white flex-shrink-0"
              style={{ background: 'linear-gradient(135deg, #2776ea 0%, #00317a 100%)' }}
            >
              Z
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-auto" style={{ background: '#0A0D14' }}>
          <div className="p-6 max-w-[1400px] mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
