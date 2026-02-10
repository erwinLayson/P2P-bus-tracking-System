import { Link, useLocation } from 'react-router-dom';
import { useDriverAuth } from '../../context/DriverAuthContext';

const Navbar = () => {
  const location = useLocation();
  const { isAuthenticated, driver, logout } = useDriverAuth();

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="bg-gray-900 border-b border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-2">
              <span className="text-2xl">🚌</span>
              <span className="text-white font-bold text-xl">P2P Bus Tracker</span>
            </Link>
          </div>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center space-x-4">
            <Link
              to="/"
              className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                isActive('/')
                  ? 'bg-brand-600 text-white'
                  : 'text-gray-300 hover:bg-gray-700 hover:text-white'
              }`}
            >
              Track Buses
            </Link>

            {isAuthenticated ? (
              <>
                <Link
                  to="/driver/dashboard"
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    isActive('/driver/dashboard')
                      ? 'bg-brand-600 text-white'
                      : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                  }`}
                >
                  Dashboard
                </Link>
                <Link
                  to="/driver/routes"
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    isActive('/driver/routes')
                      ? 'bg-brand-600 text-white'
                      : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                  }`}
                >
                  Manage Routes
                </Link>
                <div className="flex items-center space-x-3 ml-4 pl-4 border-l border-gray-700">
                  <span className="text-gray-400 text-sm">
                    {driver?.name}
                  </span>
                  <button
                    onClick={logout}
                    className="px-3 py-2 rounded-md text-sm font-medium text-red-400 hover:bg-gray-700 hover:text-red-300 transition-colors"
                  >
                    Logout
                  </button>
                </div>
              </>
            ) : (
              <Link
                to="/driver/login"
                className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  isActive('/driver/login')
                    ? 'bg-brand-600 text-white'
                    : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                }`}
              >
                Driver Login
              </Link>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <button className="text-gray-400 hover:text-white p-2">
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
