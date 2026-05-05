import { useState } from 'react';
import { Button } from '../ui/Button';
import { Menu, User, LogOut, ChevronDown, Sun, Moon } from 'lucide-react';
import { useTheme } from '../../hooks/useTheme';

// Slim Header - search (future), user dropdown, sidebar toggle
// Why? Completes modern layout. Responsive, minimal.
const Header = ({ sidebarCollapsed, onToggleSidebar, className = '' }) => {
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const user = JSON.parse(localStorage.getItem('medix_user') || 'null');

  const handleLogout = () => {
    localStorage.removeItem('medix_user');
    localStorage.removeItem('medix_access_token');
    localStorage.removeItem('medix_refresh_token');
    window.location.href = '/login';
  };

  return (
    <header className={`sticky top-0 z-40 w-full border-b border-slate-800 bg-slate-900/95 backdrop-blur-xl shadow-lg ${className}`}>
      <div className="mx-auto flex h-16 max-w-7xl items-center px-6">
        {/* Left: Sidebar toggle + Logo */}
        <Button
          variant="ghost"
          size="sm"
          onClick={onToggleSidebar}
          className="mr-4 lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </Button>

        <div className="flex-1">
          <h1 className="text-xl font-semibold text-slate-100 hidden lg:block">MedixPro Dashboard</h1>
        </div>

        {/* Right: User menu + Theme toggle */}
        <div className="relative flex items-center gap-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleTheme}
            className="h-8 w-8 p-0"
            title="Toggle theme"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>
          <div className="flex items-center gap-2 text-sm text-slate-400">
            <User className="h-4 w-4" />
            <span className="hidden truncate sm:block">{user?.fullName || 'User'}</span>
            <span className="hidden md:block">• {user?.role}</span>
          </div>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => setUserMenuOpen(!userMenuOpen)}
            className="h-8 w-8 p-0"
          >
            <ChevronDown className="h-4 w-4" />
          </Button>

          {/* User Dropdown */}
          {userMenuOpen && (
            <div className="absolute right-0 top-full z-50 mt-1 w-48 origin-top rounded-xl border border-slate-800 bg-slate-900/95 py-1 shadow-2xl backdrop-blur-xl transition-all duration-150">
              <button
                onClick={handleLogout}
                className="flex w-full items-center gap-3 px-4 py-2.5 text-sm text-slate-300 hover:bg-slate-800/50 transition-colors"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export { Header };
export default Header;

