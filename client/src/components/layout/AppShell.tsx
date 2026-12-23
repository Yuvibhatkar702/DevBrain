import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Outlet, useNavigate, useLocation, NavLink } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Sun, Moon, LogOut, LayoutDashboard, BookOpen, Code2,
  Mic2, FileText, FolderKanban, Globe, CheckSquare, Calendar,
  Bookmark, TrendingUp, Search, Settings, User,
  X, Menu, Sparkles, Trophy, FileUp, Bell, Crown
} from 'lucide-react';
import api from '../../lib/api';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { useBilling, formatInr } from '../../hooks/useBilling';
import { useTimeTracker } from '../../hooks/useTimeTracker';
import { createPortal } from 'react-dom';
import { BrandLogo } from '../BrandLogo';
import { ErrorBoundary } from '../ErrorBoundary';

interface NavItem {
  to: string;
  icon: React.ReactNode;
  label: string;
  end?: boolean;
  badge?: number;
}

const mainNavItems: NavItem[] = [
  { to: '/', icon: <LayoutDashboard size={16} />, label: 'Overview', end: true },
  { to: '/technologies', icon: <BookOpen size={16} />, label: 'Subjects' },
  { to: '/notes', icon: <FileText size={16} />, label: 'Notebooks' },
  { to: '/documents', icon: <FolderKanban size={16} />, label: 'My documents' },
  { to: '/smart-notes', icon: <FileUp size={16} />, label: 'Smart notes' },
  { to: '/tutor', icon: <Sparkles size={16} />, label: 'AI study tutor' },
  { to: '/resources', icon: <Globe size={16} />, label: 'Resource library' },
  { to: '/bookmarks', icon: <Bookmark size={16} />, label: 'Starred topics' },
  { to: '/todos', icon: <CheckSquare size={16} />, label: 'Tasks' },
  { to: '/calendar', icon: <Calendar size={16} />, label: 'Study calendar' },
  { to: '/progress', icon: <TrendingUp size={16} />, label: 'Progress' },
  { to: '/achievements', icon: <Trophy size={16} />, label: 'Achievements' },
  { to: '/lab', icon: <Code2 size={16} />, label: 'Code lab' },
  { to: '/dsa', icon: <Code2 size={16} />, label: 'DSA problems' },
  { to: '/interview', icon: <Mic2 size={16} />, label: 'Interview practice' },
  { to: '/projects', icon: <FolderKanban size={16} />, label: 'Projects' },
];

export default function AppShell() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  useTimeTracker();
  const navigate = useNavigate();
  const location = useLocation();

  const [topicsOpen, setTopicsOpen] = useState(() => window.innerWidth >= 768);
  const isSubjectRoute = location.pathname.startsWith('/subjects/');
  const [sidebarCollapsed, setCollapsed] = useState(false);
  const setTopicSidebarOpen = useCallback((open: boolean) => {
    setTopicsOpen(open);
    if (open) setMobileSidebarOpen(false);
  }, []);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [bannerDismissed, setBannerDismissed] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const { status: billingStatus, checkout } = useBilling();
  const billing = billingStatus.data;
  const isPaywalled = !!billing?.enabled && billing.hasAccess === false && location.pathname !== '/settings';

  const { data: dueRevisions = [] } = useQuery<any[]>({
    queryKey: ['revisions-due-count'],
    enabled: Boolean(user),
    queryFn: async () => {
      try {
        const res: any = await api.get('/revisions/due');
        return Array.isArray(res?.data) ? res.data : [];
      } catch {
        return [];
      }
    },
    staleTime: 60_000,
  });

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setShowUserMenu(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  useEffect(() => {
    setMobileSidebarOpen(false);
  }, [location.pathname]);

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (err) {
      console.error('Failed to log out', err);
    }
  };

  const sidebarWidth = sidebarCollapsed ? '52px' : '232px';

  const utilityItems: NavItem[] = [
    { to: '/search', icon: <Search size={16} />, label: 'Search' },
    { to: '/revision', icon: <Bell size={16} />, label: 'Revision queue', badge: dueRevisions.length },
    { to: '/settings', icon: <Settings size={16} />, label: 'Settings' },
  ];

  const renderNavItem = (item: NavItem, isCollapsed: boolean) => (
    <NavLink
      key={item.to}
      to={item.to}
      end={item.end}
      className={({ isActive }) =>
        `sidebar-nav-item ${isCollapsed ? '!px-0 justify-center' : 'justify-between'} ${isActive ? 'active' : ''}`
      }
      aria-label={item.label}
      title={isCollapsed ? item.label : undefined}
    >
      <span className="flex items-center gap-2.5 min-w-0">
        <span className="nav-icon shrink-0 opacity-75">{item.icon}</span>
        {!isCollapsed && <span className="truncate text-[13px]">{item.label}</span>}
      </span>
      {!isCollapsed && typeof item.badge === 'number' && item.badge > 0 && (
        <span className="ml-auto rounded-full bg-primary px-1.5 py-0.5 text-[10px] font-semibold leading-none text-primary-foreground tabular-nums">
          {item.badge}
        </span>
      )}
    </NavLink>
  );

  const SidebarContent = ({ isMobile = false }: { isMobile?: boolean }) => {
    const isCollapsed = isMobile ? false : sidebarCollapsed;
    return (
      <div className="flex flex-col h-full overflow-hidden bg-card text-foreground">
        {/* Top Workspace Header */}
        <div
          className={`h-14 shrink-0 flex items-center border-b border-border/70 ${
            isCollapsed ? 'px-0 justify-center' : 'px-3.5 justify-between gap-2'
          }`}
        >
          {!isCollapsed && (
            <button
              type="button"
              onClick={() => navigate('/')}
              className="flex items-center min-w-0 text-left cursor-pointer"
              title="YuviStack — Overview"
            >
              <BrandLogo size="sm" showTagline={false} darkBg={theme === 'dark'} />
            </button>
          )}
          <div className={`flex items-center ${isCollapsed ? 'w-full justify-center' : 'gap-1'}`}>
            {!isMobile && (
              <div id="sidebar-top-action-portal" className="flex items-center justify-center" />
            )}
          </div>
        </div>

        {/* Top Utility Group (Search, Revision queue, Settings) */}
        <div className={`border-b border-border/70 py-2.5 flex flex-col gap-0.5 ${isCollapsed ? 'px-1.5' : 'px-2.5'}`}>
          {utilityItems.map((item) => renderNavItem(item, isCollapsed))}
        </div>

        {/* Main Navigation */}
        <nav className={`flex-1 overflow-y-auto custom-scrollbar py-2.5 flex flex-col gap-0.5 ${isCollapsed ? 'px-1.5' : 'px-2.5'}`}>
          {mainNavItems.map(item => {
            const heading = ({'/':'Learn','/todos':'Track','/lab':'Practice'} as Record<string,string>)[item.to];
            return <React.Fragment key={item.to}>
              {heading && !isCollapsed && <span className="px-3 pt-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{heading}</span>}
              {renderNavItem(item, isCollapsed)}
            </React.Fragment>;
          })}
        </nav>

        {/* Bottom User Profile Footer */}
        <div className={`border-t border-border/70 ${isCollapsed ? 'p-1.5' : 'p-2.5'}`}>
          <div className="relative" ref={userMenuRef}>
            <button
              type="button"
              onClick={() => setShowUserMenu(!showUserMenu)}
              className={`sidebar-nav-item w-full text-left cursor-pointer ${
                isCollapsed ? '!px-0 justify-center' : ''
              }`}
              title={isCollapsed ? user?.name || 'Profile' : undefined}
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-muted">
                {user?.avatar ? (
                  <img src={user.avatar} alt={user.name} className="h-full w-full object-cover" />
                ) : (
                  <span className="text-xs font-semibold text-foreground/80">
                    {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                  </span>
                )}
              </div>
              {!isCollapsed && (
                <div className="min-w-0 flex-1 overflow-hidden">
                  <p className="truncate text-[11px] leading-tight text-muted-foreground">
                    {user?.email || 'Workspace'}
                  </p>
                  <p className="mt-0.5 truncate text-xs font-semibold leading-tight text-foreground">
                    {user?.name || 'Student'}
                  </p>
                </div>
              )}
            </button>

            {showUserMenu && (
              <div
                className={`rounded-xl border border-border bg-card shadow-lg py-1.5 z-50 transition-all ${
                  sidebarCollapsed
                    ? 'fixed left-[60px] bottom-3 w-52'
                    : 'absolute bottom-full left-0 mb-2 w-52'
                }`}
              >
                <div className="px-3.5 py-2 border-b border-border mb-1">
                  <p className="text-xs font-semibold truncate text-foreground">
                    {user?.name || 'User'}
                  </p>
                  <p className="text-[11px] truncate mt-0.5 text-muted-foreground">
                    {user?.email}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setShowUserMenu(false);
                    navigate('/profile');
                  }}
                  className="w-full flex items-center gap-2 px-3.5 py-1.5 text-xs text-foreground transition-colors hover:bg-muted cursor-pointer"
                >
                  <User className="h-3.5 w-3.5 text-muted-foreground" /> Profile
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowUserMenu(false);
                    navigate('/settings');
                  }}
                  className="w-full flex items-center gap-2 px-3.5 py-1.5 text-xs text-foreground transition-colors hover:bg-muted cursor-pointer"
                >
                  <Settings className="h-3.5 w-3.5 text-muted-foreground" /> Settings
                </button>
                <div className="border-t border-border mt-1 pt-1">
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2 px-3.5 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground cursor-pointer"
                  >
                    <LogOut className="h-3.5 w-3.5" /> Sign Out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="desk-shell flex w-full overflow-hidden" style={{ background: 'var(--background)' }}>
      {/* Desktop Sidebar (hidden inside subject routes so only the phase bar is used) */}
      {!isSubjectRoute && (
        <aside
          className="hidden lg:flex flex-col h-full shrink-0 border-r transition-all duration-300 ease-in-out"
          style={{
            width: sidebarWidth,
            borderColor: 'var(--border)',
          }}
        >
          <SidebarContent />
        </aside>
      )}

      {/* Mobile sidebar overlay */}
      {mobileSidebarOpen && (
        <>
          {createPortal(
            <div
              className="fixed inset-0 bg-black/40 z-40 lg:hidden"
              onClick={() => setMobileSidebarOpen(false)}
            />,
            document.body
          )}
          <aside
            className="fixed left-0 top-0 bottom-0 z-50 flex flex-col lg:hidden border-r shadow-lg transition-transform duration-300"
            style={{
              width: '240px',
              borderColor: 'var(--border)',
            }}
          >
            <button
              className="absolute top-4 right-4 p-1 z-10 text-muted-foreground hover:text-foreground"
              onClick={() => setMobileSidebarOpen(false)}
              aria-label="Close navigation menu"
            >
              <X className="h-4 w-4" />
            </button>
            <SidebarContent isMobile={true} />
          </aside>
        </>
      )}

      {/* Main content */}
      <div className="min-w-0 flex-1 flex flex-col h-full overflow-hidden">
        {/* Top bar */}
        <header
          className="h-14 flex items-center justify-between px-4 sm:px-6 shrink-0 sticky top-0 z-30 border-b"
          style={{
            background: 'var(--card)',
            borderColor: 'var(--border)',
          }}
        >
          {/* Left section */}
          <div className="flex items-center gap-3 shrink-0">
            {!isSubjectRoute && <button className="hidden lg:block p-2 hover:bg-muted rounded-lg" aria-expanded={!sidebarCollapsed}
              aria-label="Toggle navigation" onClick={()=>setCollapsed(!sidebarCollapsed)}><Menu size={16}/></button>}
            <button
              className="lg:hidden p-1.5 rounded-lg hover:bg-muted transition-colors text-muted-foreground"
              onClick={() => {
                setTopicsOpen(false);
                setMobileSidebarOpen(true);
              }}
              title="Open menu"
            >
              <Menu className="h-4 w-4" />
            </button>

            <div
              className={`flex items-center cursor-pointer select-none ${sidebarCollapsed ? '' : 'lg:hidden'}`}
              onClick={() => navigate('/')}
              title="YuviStack — Home"
            >
              <BrandLogo size="sm" showTagline={false} darkBg={theme === 'dark'} />
            </div>

            <div id="navbar-left-portal" className="flex items-center ml-2" />
          </div>

          {/* Center portal */}
          <div id="navbar-center-portal" className="flex-1 flex justify-center px-2 sm:px-4 overflow-hidden h-full" />

          {/* Right actions */}
          <div className="flex items-center gap-2">
            <div id="navbar-actions-portal" className="flex items-center gap-2" />
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg hover:bg-muted transition-colors cursor-pointer text-muted-foreground"
              title="Toggle theme"
              aria-label="Toggle theme"
            >
              {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            </button>
          </div>
        </header>

        {/* SaaS 6-Day Free Trial Banner */}
        {billing?.trial?.active && !bannerDismissed && !isSubjectRoute && (
          <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 border-b border-primary/20 bg-primary/8 px-4 py-2 text-xs">
            <div className="flex items-center gap-2 text-foreground">
              <Crown className="h-3.5 w-3.5 text-amber-500 shrink-0" />
              <span>
                <strong>6-Day Free Trial:</strong> {billing.trial.daysLeft}{' '}
                {billing.trial.daysLeft === 1 ? 'day' : 'days'} left. Unlock 1 year for{' '}
                <strong>{formatInr(billing.amount)}/year</strong>.
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => (billing.enabled ? checkout.mutate() : navigate('/settings'))}
                disabled={checkout.isPending}
                className="rounded-md bg-primary px-2.5 py-1 text-[11px] font-semibold text-primary-foreground hover:opacity-95 transition-opacity cursor-pointer"
              >
                {checkout.isPending ? 'Opening...' : `Upgrade ${formatInr(billing.amount)}/yr`}
              </button>
              <button
                type="button"
                onClick={() => setBannerDismissed(true)}
                aria-label="Dismiss trial notice"
                className="p-1 text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}

        {/* Page content */}
        <main className="desk-main flex-1 relative z-0 flex flex-col">
          {isPaywalled ? (
            <div className="flex-1 flex items-center justify-center p-6">
              <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 text-center shadow-sm space-y-4">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-500">
                  <Crown className="h-6 w-6" />
                </div>
                <div className="space-y-1.5">
                  <h2 className="text-xl font-bold tracking-tight">Your 6-Day Free Trial Has Ended</h2>
                  <p className="text-sm text-muted-foreground">
                    Subscribe to <strong>YuviStack Pro</strong> for{' '}
                    <strong>{formatInr(billing.amount)} / year</strong> to continue using your workspace.
                  </p>
                </div>
                <div className="flex flex-col gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => checkout.mutate()}
                    disabled={checkout.isPending}
                    className="w-full rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-95 transition-opacity cursor-pointer disabled:opacity-60"
                  >
                    {checkout.isPending ? 'Redirecting to Razorpay...' : `Pay ${formatInr(billing.amount)} / Year`}
                  </button>
                  <div className="flex items-center justify-center gap-4 pt-1 text-xs text-muted-foreground">
                    <button
                      type="button"
                      onClick={() => void billingStatus.refetch()}
                      className="hover:text-foreground underline cursor-pointer"
                    >
                      Refresh status
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('/settings')}
                      className="hover:text-foreground underline cursor-pointer"
                    >
                      Billing settings
                    </button>
                    <button
                      type="button"
                      onClick={() => void logout()}
                      className="hover:text-destructive underline cursor-pointer"
                    >
                      Log out
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <ErrorBoundary key={location.pathname}>
              <Outlet context={{ topicsOpen, setTopicSidebarOpen }} />
            </ErrorBoundary>
          )}
        </main>
      </div>
    </div>
  );
}
