import React, { useState, useRef, useEffect } from 'react';
import { Outlet, useNavigate, useLocation, NavLink } from 'react-router-dom';
import {
  BrainCircuit, Sun, Moon, LogOut, LayoutDashboard, BookOpen, Code2,
  Mic2, FileText, FolderKanban, Globe, CheckSquare, Calendar,
  Bookmark, TrendingUp, Search, Settings, User, ChevronLeft,
  ChevronRight, X, Menu, Sparkles
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { useTimeTracker } from '../../hooks/useTimeTracker';
import { createPortal } from 'react-dom';

interface NavItem {
  to: string;
  icon: React.ReactNode;
  label: string;
  end?: boolean;
}

const navItems: NavItem[] = [
  { to: '/', icon: <LayoutDashboard className="h-[18px] w-[18px]" />, label: 'Dashboard', end: true },
  { to: '/technologies', icon: <BookOpen className="h-[18px] w-[18px]" />, label: 'Subjects' },
  { to: '/dsa', icon: <Code2 className="h-[18px] w-[18px]" />, label: 'DSA' },
  { to: '/interview', icon: <Mic2 className="h-[18px] w-[18px]" />, label: 'Interview Prep' },
  { to: '/projects', icon: <FolderKanban className="h-[18px] w-[18px]" />, label: 'Projects' },
  { to: '/resources', icon: <Globe className="h-[18px] w-[18px]" />, label: 'Resources' },
  { to: '/todos', icon: <CheckSquare className="h-[18px] w-[18px]" />, label: 'Todos' },
  { to: '/progress', icon: <TrendingUp className="h-[18px] w-[18px]" />, label: 'Progress' },
  { to: '/revision', icon: <Sparkles className="h-[18px] w-[18px]" />, label: 'Revision' },
  { to: '/search', icon: <Search className="h-[18px] w-[18px]" />, label: 'Search' },
];

const bottomNavItems: NavItem[] = [
  { to: '/settings', icon: <Settings className="h-[18px] w-[18px]" />, label: 'Settings' },
  { to: '/profile', icon: <User className="h-[18px] w-[18px]" />, label: 'Profile' },
];

export default function AppShell() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  useTimeTracker();
  const navigate = useNavigate();
  const location = useLocation();

  const [sidebarCollapsed, setSidebarCollapsed] = useState(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  // Close user menu on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setShowUserMenu(false);
      }
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  // Close mobile sidebar on route change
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

  const sidebarWidth = sidebarCollapsed ? '44px' : '220px';

  const SidebarContent = ({ isMobile = false }: { isMobile?: boolean }) => {
    const isCollapsed = isMobile ? false : sidebarCollapsed;
    return (
    <div className="flex flex-col h-full overflow-hidden" style={{ background: 'var(--sidebar)' }}>
      {/* Top Action / Phase Sidebar toggle portal */}
      <div
        className={`h-16 shrink-0 flex items-center border-b ${isCollapsed ? 'px-0 justify-center' : 'px-3 justify-between'}`}
        style={{ borderColor: 'var(--sidebar-border)' }}
      >
        <div id="sidebar-top-action-portal" className="flex items-center justify-center w-full" />
      </div>

      {/* Nav Items - scrollable */}
      <nav className={`flex-1 overflow-y-auto custom-scrollbar py-3 flex flex-col gap-0.5 ${isCollapsed ? 'px-[3px]' : 'px-2'}`}>
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              `sidebar-nav-item ${isCollapsed ? '!px-[10px]' : ''} ${isActive ? 'active' : ''}`
            }
            title={isCollapsed ? item.label : undefined}
          >
            <span className="nav-icon shrink-0">{item.icon}</span>
            {!isCollapsed && (
              <span className="truncate">{item.label}</span>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Bottom Section */}
      <div className={`border-t flex flex-col gap-0.5 ${isCollapsed ? 'p-[3px]' : 'p-2'}`} style={{ borderColor: 'var(--sidebar-border)' }}>
        {bottomNavItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `sidebar-nav-item ${isCollapsed ? '!px-[10px]' : ''} ${isActive ? 'active' : ''}`
            }
            title={isCollapsed ? item.label : undefined}
          >
            <span className="nav-icon shrink-0">{item.icon}</span>
            {!isCollapsed && <span className="truncate">{item.label}</span>}
          </NavLink>
        ))}

        {/* User Profile */}
        <div className="relative mt-1" ref={userMenuRef}>
          <button
            onClick={() => {
              if (isCollapsed) {
                setSidebarCollapsed(false);
              }
              setShowUserMenu(!showUserMenu);
            }}
            className={`sidebar-nav-item w-full text-left ${isCollapsed ? '!px-[4px] justify-center' : ''}`}
            title={isCollapsed ? (user?.name || 'Profile') : undefined}
          >
            <div
              className={`shrink-0 rounded-full flex items-center justify-center overflow-hidden border-2 ${isCollapsed ? 'h-6 w-6' : 'h-7 w-7'}`}
              style={{ background: 'var(--primary)', borderColor: 'color-mix(in srgb, var(--primary) 40%, transparent)' }}
            >
              {user?.avatar ? (
                <img src={user.avatar} alt={user.name} className="h-full w-full object-cover" />
              ) : (
                <span className="text-[10px] font-bold" style={{ color: 'var(--primary-foreground)' }}>
                  {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                </span>
              )}
            </div>
            {!isCollapsed && (
              <div className="flex-1 min-w-0 overflow-hidden">
                <p className="text-sm font-semibold truncate leading-none" style={{ color: 'var(--sidebar-foreground)' }}>
                  {user?.name || 'Student'}
                </p>
                <p className="text-[10px] truncate" style={{ color: 'var(--muted-foreground)' }}>
                  {user?.email}
                </p>
              </div>
            )}
          </button>

          {showUserMenu && (
            <div
              className={`rounded-xl shadow-2xl border py-2 z-50 transition-all ${
                sidebarCollapsed 
                  ? 'fixed left-[52px] bottom-14 w-56' 
                  : 'absolute bottom-full left-0 mb-2 w-56'
              }`}
              style={{ background: 'var(--card)', borderColor: 'var(--border)' }}
            >
              <div className="px-4 py-2 border-b mb-1" style={{ borderColor: 'var(--border)' }}>
                <p className="text-sm font-semibold truncate" style={{ color: 'var(--foreground)' }}>
                  {user?.name || 'User'}
                </p>
                <p className="text-xs truncate" style={{ color: 'var(--muted-foreground)' }}>
                  {user?.email}
                </p>
              </div>
              <button
                onClick={() => { setShowUserMenu(false); navigate('/profile'); }}
                className="w-full flex items-center gap-2 px-4 py-2 text-sm transition-colors hover:bg-muted"
                style={{ color: 'var(--foreground)' }}
              >
                <User className="h-4 w-4" /> View Profile
              </button>
              <button
                onClick={() => { setShowUserMenu(false); navigate('/settings'); }}
                className="w-full flex items-center gap-2 px-4 py-2 text-sm transition-colors hover:bg-muted"
                style={{ color: 'var(--foreground)' }}
              >
                <Settings className="h-4 w-4" /> Settings
              </button>
              <div className="border-t mt-1 pt-1" style={{ borderColor: 'var(--border)' }}>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2 px-4 py-2 text-sm transition-colors hover:bg-red-500/10 text-red-500"
                >
                  <LogOut className="h-4 w-4" /> Sign Out
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Collapse Toggle (desktop only) */}
        <button
          onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          className={`sidebar-nav-item mt-1 hidden lg:flex ${sidebarCollapsed ? '!px-[10px]' : ''}`}
          title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          <span className="shrink-0">
            {sidebarCollapsed
              ? <ChevronRight className="h-[18px] w-[18px]" />
              : <ChevronLeft className="h-[18px] w-[18px]" />}
          </span>
          {!sidebarCollapsed && <span className="truncate text-xs">Collapse</span>}
        </button>
      </div>
    </div>
    );
  };

  return (
    <div className="flex h-screen w-full overflow-hidden" style={{ background: 'var(--background)' }}>
      {/* Desktop Sidebar */}
      <aside
        className="hidden lg:flex flex-col h-full border-r shrink-0 transition-all duration-300 ease-in-out"
        style={{
          width: sidebarWidth,
          borderColor: 'var(--sidebar-border)',
          background: 'var(--sidebar)'
        }}
      >
        <SidebarContent />
      </aside>

      {/* Mobile sidebar overlay */}
      {mobileSidebarOpen && (
        <>
          {createPortal(
            <div
              className="fixed inset-0 bg-black/60 z-40 lg:hidden backdrop-blur-sm"
              onClick={() => setMobileSidebarOpen(false)}
            />,
            document.body
          )}
          <aside
            className="fixed left-0 top-0 bottom-0 z-50 flex flex-col lg:hidden border-r shadow-2xl transition-transform duration-300"
            style={{
              width: '260px',
              borderColor: 'var(--sidebar-border)',
              background: 'var(--sidebar)'
            }}
          >
            <button
              className="absolute top-4 right-4 p-1 rounded-lg z-10"
              onClick={() => setMobileSidebarOpen(false)}
              style={{ color: 'var(--muted-foreground)' }}
            >
              <X className="h-5 w-5" />
            </button>
            <SidebarContent isMobile={true} />
          </aside>
        </>
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        {/* Top bar */}
        <header
          className="h-14 sm:h-16 flex items-center justify-between px-3 sm:px-6 shrink-0 border-b sticky top-0 z-30"
          style={{ background: 'var(--background)', borderColor: 'var(--border)' }}
        >
          {/* Left section: Logo & Navigation */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <button
              className="lg:hidden p-1.5 rounded-lg transition-colors text-muted-foreground hover:text-foreground"
              onClick={() => setMobileSidebarOpen(true)}
              title="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>

            {/* Prominent Navbar Logo on Desktop and Mobile */}
            <div
              className="flex items-center gap-2 cursor-pointer select-none group shrink-0"
              onClick={() => navigate('/')}
              title="YuviStack — Home"
            >
              <img
                src="/logo.png"
                alt="YuviStack Logo"
                className="h-8 sm:h-10 md:h-12 w-auto max-w-[130px] sm:max-w-[200px] md:max-w-[280px] object-contain drop-shadow-[0_2px_14px_rgba(99,102,241,0.4)] transition-all group-hover:scale-105"
              />
            </div>

            {/* Page title portal area */}
            <div id="navbar-left-portal" className="flex items-center ml-1" />
          </div>

          {/* Center portal (tabs etc.) */}
          <div id="navbar-center-portal" className="flex-1 flex justify-center px-2 sm:px-4 overflow-hidden h-full" />

          {/* Right actions */}
          <div className="flex items-center gap-2">
            <div id="navbar-actions-portal" className="flex items-center gap-2" />
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg transition-colors"
              style={{ color: 'var(--muted-foreground)' }}
              title="Toggle theme"
            >
              {theme === 'light'
                ? <Moon className="h-[18px] w-[18px]" />
                : <Sun className="h-[18px] w-[18px]" />
              }
            </button>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-hidden relative z-0 flex flex-col">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
