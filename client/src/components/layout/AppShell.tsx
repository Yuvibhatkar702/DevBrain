import React, { useState, useRef, useEffect } from 'react';
import { Outlet, useNavigate, useLocation, NavLink } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Sun, Moon, LogOut, LayoutDashboard, BookOpen, Code2,
  Mic2, FileText, FolderKanban, Globe, CheckSquare, Calendar,
  Bookmark, TrendingUp, Search, Settings, User, ChevronLeft,
  ChevronRight, X, Menu, Sparkles, Trophy, FileUp, Bell
} from 'lucide-react';
import api from '../../lib/api';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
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

  const [workspaceCollapsed, setWorkspaceCollapsed] = useState(false);
  const [topicsOpen, setTopicsOpen] = useState(() => window.innerWidth >= 768);
  const isSubjectRoute = location.pathname.startsWith('/subjects/');
  const sidebarCollapsed = workspaceCollapsed || (isSubjectRoute && topicsOpen);
  const setSidebarCollapsed = (collapsed: boolean) => {
    setWorkspaceCollapsed(collapsed);
    if (!collapsed) setTopicsOpen(false);
  };
  const setTopicSidebarOpen = (open: boolean) => {
    setTopicsOpen(open);
    if (open) setMobileSidebarOpen(false);
  };
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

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
          <div className="flex items-center gap-1">
            {!isMobile && (
              <div id="sidebar-top-action-portal" className="flex items-center justify-center" />
            )}
            {!isMobile && (
              <button
                type="button"
                onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                className="hidden lg:inline-flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground transition-colors cursor-pointer"
                title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              >
                {sidebarCollapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
              </button>
            )}
          </div>
        </div>

        {/* Top Utility Group (Search, Revision queue, Settings) */}
        <div className={`border-b border-border/70 py-2.5 flex flex-col gap-0.5 ${isCollapsed ? 'px-1.5' : 'px-2.5'}`}>
          {utilityItems.map((item) => renderNavItem(item, isCollapsed))}
        </div>

        {/* Main Navigation */}
        <nav className={`flex-1 overflow-y-auto custom-scrollbar py-2.5 flex flex-col gap-0.5 ${isCollapsed ? 'px-1.5' : 'px-2.5'}`}>
          {mainNavItems.map((item) => renderNavItem(item, isCollapsed))}
        </nav>

        {/* Bottom User Profile Footer */}
        <div className={`border-t border-border/70 ${isCollapsed ? 'p-1.5' : 'p-2.5'}`}>
          <div className="relative" ref={userMenuRef}>
            <button
              type="button"
              onClick={() => {
                if (isCollapsed) {
                  setSidebarCollapsed(false);
                }
                setShowUserMenu(!showUserMenu);
              }}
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
      {/* Desktop Sidebar */}
      <aside
        className="hidden lg:flex flex-col h-full shrink-0 border-r transition-all duration-300 ease-in-out"
        style={{
          width: sidebarWidth,
          borderColor: 'var(--border)',
        }}
      >
        <SidebarContent />
      </aside>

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
              className="flex items-center cursor-pointer select-none lg:hidden"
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

        {/* Page content */}
        <main className="desk-main flex-1 relative z-0 flex flex-col">
          <ErrorBoundary key={location.pathname}>
            <Outlet context={{ topicsOpen, setTopicSidebarOpen }} />
          </ErrorBoundary>
        </main>
      </div>
    </div>
  );
}
