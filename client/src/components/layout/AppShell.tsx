import React from 'react';
import { Outlet } from 'react-router-dom';
import { 
  BrainCircuit,
  Sun,
  Moon
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';

export default function AppShell() {
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="flex h-screen w-full bg-background overflow-hidden text-foreground">
      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-full overflow-hidden relative bg-background">
        {/* Topbar */}
        <header className="h-16 flex items-center justify-between px-4 sm:px-8 bg-background border-b border-border sticky top-0 z-10">
          <div className="flex items-center gap-4 shrink-0">
            {/* NEW: Left Portal for Sidebar Toggle */}
            <div id="navbar-left-portal" className="flex items-center"></div>
            
            <div className="flex items-center gap-3 mr-4">
              <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
                <BrainCircuit className="h-5 w-5 text-primary-foreground" />
              </div>
              <span className="text-xl font-bold tracking-tight text-foreground hidden lg:block">DevBrain</span>
            </div>
          </div>
          
          <div id="navbar-center-portal" className="flex-1 flex justify-center px-4 overflow-hidden h-full"></div>
          
          <div className="flex items-center gap-3 shrink-0">
            {/* NEW: Actions Portal for Save/Done */}
            <div id="navbar-actions-portal" className="flex items-center gap-2 mr-2"></div>

            <button 
              onClick={toggleTheme}
              className="p-2 text-muted-foreground hover:text-foreground hover:bg-muted rounded-full transition-colors"
            >
              {theme === 'light' ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
            </button>
            <div className="flex items-center gap-3 pl-3 border-l border-border ml-1">
              <div className="hidden sm:flex flex-col items-end">
                <span className="text-sm font-medium text-foreground">{user?.name || 'Developer'}</span>
              </div>
              <div className="h-9 w-9 rounded-full bg-primary flex items-center justify-center overflow-hidden border-2 border-background">
                {user?.avatar ? (
                  <img src={user.avatar} alt={user.name} className="h-full w-full object-cover" />
                ) : (
                  <span className="text-sm font-bold text-primary-foreground">{user?.name?.charAt(0) || 'D'}</span>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Scrollable Content */}
        <main className="flex-1 overflow-hidden relative z-0 flex flex-col">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
