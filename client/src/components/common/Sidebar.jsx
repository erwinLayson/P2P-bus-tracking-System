import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  MapIcon, 
  TruckIcon, 
  MapPinIcon,
  UserCircleIcon,
  ArrowRightOnRectangleIcon,
  Bars3Icon,
  XMarkIcon
} from '@heroicons/react/24/outline';
import { useDriverAuth } from '../../context/DriverAuthContext';
import ThemeToggle from './ThemeToggle';

// Bus icon component (Heroicons doesn't have a bus icon)
const BusIcon = ({ className }) => (
  <svg 
    className={className} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="1.5"
    strokeLinecap="round" 
    strokeLinejoin="round"
  >
    <path d="M4 6a2 2 0 012-2h12a2 2 0 012 2v10a2 2 0 01-2 2H6a2 2 0 01-2-2V6z" />
    <path d="M4 10h16" />
    <path d="M8 20v-2" />
    <path d="M16 20v-2" />
    <circle cx="7.5" cy="14.5" r="1.5" />
    <circle cx="16.5" cy="14.5" r="1.5" />
  </svg>
);

const Sidebar = () => {
  const location = useLocation();
  const { isAuthenticated, driver, logout } = useDriverAuth();
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  const isActive = (path) => location.pathname === path;

  const navItems = [
    { path: '/', label: 'Track Buses', icon: MapIcon },
    ...(isAuthenticated ? [
      { path: '/driver/dashboard', label: 'Dashboard', icon: TruckIcon },
      { path: '/driver/routes', label: 'Routes', icon: MapPinIcon },
    ] : [
      { path: '/driver/login', label: 'Driver Login', icon: UserCircleIcon },
    ])
  ];

  return (
    <>
      {/* Top Navbar */}
      <header className="fixed top-0 left-0 right-0 h-16 bg-[var(--surface-card)] border-b border-[var(--border-primary)] z-40">
        <div className="h-full max-w-7xl mx-auto px-4 flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-brand-600 flex items-center justify-center flex-shrink-0">
              <BusIcon className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-lg text-[var(--text-primary)] hidden sm:block">
              P2P Bus Tracker
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.path);
              
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`
                    flex items-center gap-2 px-4 py-2 rounded-full
                    transition-all duration-200 text-sm font-medium
                    ${active 
                      ? 'bg-brand-600 text-white shadow-lg shadow-brand-500/25' 
                      : 'text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]'
                    }
                  `}
                >
                  <Icon className={`w-4 h-4 ${active ? 'text-white' : ''}`} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right Section */}
          <div className="flex items-center gap-2">
            {/* Theme Toggle */}
            <ThemeToggle size="sm" />

            {/* User Section - Desktop */}
            {isAuthenticated && (
              <div className="hidden md:flex items-center gap-2 ml-2 pl-2 border-l border-[var(--border-primary)]">
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[var(--surface-hover)]">
                  <div className="w-7 h-7 rounded-full bg-brand-600 flex items-center justify-center flex-shrink-0">
                    <span className="text-white text-xs font-medium">
                      {driver?.name?.charAt(0)?.toUpperCase() || 'D'}
                    </span>
                  </div>
                  <span className="text-sm font-medium text-[var(--text-primary)] max-w-[100px] truncate">
                    {driver?.name}
                  </span>
                </div>
                <button
                  onClick={logout}
                  className="p-2 rounded-xl text-[var(--text-muted)] hover:text-danger-500 hover:bg-danger-500/10 transition-colors"
                  title="Logout"
                >
                  <ArrowRightOnRectangleIcon className="w-5 h-5" />
                </button>
              </div>
            )}

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMobileOpen(true)}
              className="md:hidden p-2 rounded-xl text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] transition-colors"
            >
              <Bars3Icon className="w-6 h-6" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {isMobileOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileOpen(false)}
              className="md:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
            />
            
            {/* Drawer from right */}
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'tween', duration: 0.3 }}
              className="md:hidden fixed right-0 top-0 bottom-0 w-[280px] bg-[var(--surface-card)] border-l border-[var(--border-primary)] z-50 flex flex-col"
            >
              {/* Header */}
              <div className="p-4 border-b border-[var(--border-primary)] flex items-center justify-between">
                <span className="font-semibold text-[var(--text-primary)]">Menu</span>
                <button
                  onClick={() => setIsMobileOpen(false)}
                  className="p-2 rounded-xl text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--surface-hover)] transition-colors"
                >
                  <XMarkIcon className="w-5 h-5" />
                </button>
              </div>

              {/* Navigation */}
              <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(item.path);
                  
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={() => setIsMobileOpen(false)}
                      className={`
                        flex items-center gap-3 px-4 py-3 rounded-xl
                        transition-all duration-200
                        ${active 
                          ? 'bg-brand-600 text-white shadow-lg shadow-brand-500/25' 
                          : 'text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]'
                        }
                      `}
                    >
                      <Icon className={`w-5 h-5 ${active ? 'text-white' : ''}`} />
                      <span className="font-medium">{item.label}</span>
                    </Link>
                  );
                })}
              </nav>

              {/* Footer */}
              <div className="p-3 border-t border-[var(--border-primary)]">
                {/* User Section */}
                {isAuthenticated && (
                  <div className="flex items-center gap-3 p-3 rounded-xl bg-[var(--surface-hover)]">
                    <div className="w-10 h-10 rounded-full bg-brand-600 flex items-center justify-center flex-shrink-0">
                      <span className="text-white text-sm font-medium">
                        {driver?.name?.charAt(0)?.toUpperCase() || 'D'}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-[var(--text-primary)] truncate">
                        {driver?.name}
                      </p>
                      <p className="text-xs text-[var(--text-muted)]">Driver</p>
                    </div>
                    <button
                      onClick={() => {
                        logout();
                        setIsMobileOpen(false);
                      }}
                      className="p-2 rounded-lg text-[var(--text-muted)] hover:text-danger-500 hover:bg-danger-500/10 transition-colors"
                      title="Logout"
                    >
                      <ArrowRightOnRectangleIcon className="w-5 h-5" />
                    </button>
                  </div>
                )}
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Spacer for content - top navbar height */}
      <div className="h-16" />
    </>
  );
};

export default Sidebar;
