import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Button } from '../ui/Button';
import { 
  LayoutDashboard, 
  Users, 
  User, 
  Calendar, 
  FileText, 
  DollarSign, 
  File, 
  ShieldCheck 
} from 'lucide-react';

// Collapsible Sidebar - fixed left, icons + labels, active state, role-based
// Why? Modern SaaS nav pattern. Responsive (mobile overlay), smooth collapse.
const Sidebar = ({ collapsed = false, onToggle }) => {
  const location = useLocation();
  const [isMobile, setIsMobile] = useState(false);

  // Role-based nav items with icons
  const user = JSON.parse(localStorage.getItem('medix_user') || 'null');
  const role = user?.role;

  const navItems = [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/patients', label: 'Patients', icon: Users },
    { to: '/doctors', label: 'Doctors', icon: User },
    { to: '/appointments', label: 'Appointments', icon: Calendar },
  ];

  // Role-based additional items
  if (role === 'Admin' || role === 'Receptionist') {
    navItems.push({ to: '/billing', label: 'Billing', icon: DollarSign });
  }
  if (role === 'Admin') {
    navItems.push({ to: '/audit-logs', label: 'Audit Logs', icon: ShieldCheck });
  }

  // Responsive mobile detection
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  if (isMobile && !collapsed) {
    // Mobile overlay - show on hover or focus
  }

  const isActive = (path) => location.pathname === path;

  return (
    <>
      {/* Mobile overlay toggle */}
      {isMobile && collapsed && (
        <div 
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
          onClick={onToggle}
        />
      )}
      
      <aside 
        className={`
          fixed left-0 top-0 z-50 h-screen w-64 border-r border-slate-800 bg-slate-900/95
          backdrop-blur-xl transition-all duration-300 ease-in-out shadow-2xl shadow-black/50
          lg:sticky lg:z-auto
          ${collapsed ? '-translate-x-full lg:translate-x-0 lg:w-20' : ''}
        `}
      >
        {/* Header */}
        <div className="flex h-16 items-center px-4 border-b border-slate-800">
          {!collapsed ? (
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-lg bg-gradient-to-r from-indigo-500 to-purple-600" />
              <h1 className="text-lg font-semibold text-slate-100 truncate">MedixPro</h1>
            </div>
          ) : (
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={onToggle}
              className="h-8 w-8 p-0"
            />
          )}
        </div>

        {/* Nav Links */}
        <nav className="mt-2 px-2">
          <div className="space-y-1 p-2">
            {navItems.map(({ to, label, icon: Icon }) => (
              <Link
                key={to}
                to={to}
                className={`
                  group relative flex w-full items-center gap-3 rounded-xl p-3 
                  transition-all duration-200 hover:bg-slate-800/50 hover:shadow-lg
                  ${isActive(to) 
                    ? 'bg-gradient-to-r from-indigo-500/20 to-purple-500/20 text-indigo-300 border border-indigo-500/30 shadow-lg' 
                    : 'text-slate-400 hover:text-slate-200'
                  }
                `}
              >
                {/* Active indicator */}
                {isActive(to) && (
                  <div className="absolute -left-2 h-full w-1 rounded-full bg-indigo-400" />
                )}
                
                <Icon className="h-5 w-5 flex-shrink-0" />
                
                {!collapsed && (
                  <span className="truncate text-sm font-medium">{label}</span>
                )}
              </Link>
            ))}
          </div>
        </nav>
      </aside>
    </>
  );
};

export { Sidebar };
export default Sidebar;

