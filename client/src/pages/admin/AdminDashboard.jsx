import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  UsersIcon, 
  TruckIcon, 
  MapIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon
} from '@heroicons/react/24/outline';
import { useAdminAuth } from '../../context/AdminAuthContext';
import { getDashboardStats, getAllBusRoutes } from '../../services/adminService';
import Map from '../../components/Map/Map';
import BusMarker from '../../components/Map/BusMarker';
import { Polyline } from 'react-leaflet';
import { AdminSidebar, Card, Badge, LoadingSpinner } from '../../components/common';
import 'leaflet/dist/leaflet.css';

// Custom Bus Icon
const BusIcon = ({ className }) => (
  <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 6a2 2 0 012-2h12a2 2 0 012 2v10a2 2 0 01-2 2H6a2 2 0 01-2-2V6z" />
    <path d="M4 10h16" />
    <path d="M8 20v-2M16 20v-2" />
    <circle cx="7.5" cy="14.5" r="1.5" />
    <circle cx="16.5" cy="14.5" r="1.5" />
  </svg>
);

const StatCard = ({ title, value, icon: Icon, trend, trendUp, color }) => {
  const colorClasses = {
    blue: 'bg-brand-500/20 text-brand-500',
    green: 'bg-success-500/20 text-success-500',
    purple: 'bg-purple-500/20 text-purple-500',
    orange: 'bg-warning-500/20 text-warning-500'
  };

  return (
    <Card hover animate>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-[var(--text-secondary)]">{title}</p>
          <p className="text-3xl font-bold text-[var(--text-primary)] mt-1">{value}</p>
        </div>
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${colorClasses[color]}`}>
          <Icon className="w-6 h-6" />
        </div>
      </div>
      {trend && (
        <div className="mt-4 flex items-center gap-2">
          {trendUp ? (
            <ArrowTrendingUpIcon className="w-4 h-4 text-success-500" />
          ) : (
            <ArrowTrendingDownIcon className="w-4 h-4 text-danger-500" />
          )}
          <span className={`text-sm font-medium ${trendUp ? 'text-success-500' : 'text-danger-500'}`}>
            {trend}
          </span>
        </div>
      )}
    </Card>
  );
};

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [busRoutes, setBusRoutes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedBus, setSelectedBus] = useState(null);
  
  const { admin, isAuthenticated } = useAdminAuth();
  const navigate = useNavigate();

  // Redirect if not authenticated
  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/admin/login');
    }
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [statsResponse, routesResponse] = await Promise.all([
        getDashboardStats(),
        getAllBusRoutes()
      ]);
      
      if (statsResponse.success) {
        setStats(statsResponse.data);
      }
      
      if (routesResponse.success) {
        setBusRoutes(routesResponse.data);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" text="Loading dashboard..." />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen">
      <AdminSidebar />
      
      <main className="flex-1 p-6 lg:p-8 overflow-y-auto">
        {/* Page Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">Dashboard</h1>
          <p className="text-[var(--text-secondary)] mt-1">
            Welcome back, {admin?.name}. Here's what's happening today.
          </p>
        </motion.div>

        {/* Stats Grid */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            <StatCard
              title="Total Drivers"
              value={stats.drivers.total}
              icon={UsersIcon}
              color="blue"
              trend={`${stats.drivers.active} active`}
              trendUp={stats.drivers.active > 0}
            />
            <StatCard
              title="Total Buses"
              value={stats.buses.total}
              icon={TruckIcon}
              color="green"
              trend={`${stats.buses.active} active`}
              trendUp={stats.buses.active > 0}
            />
            <StatCard
              title="Total Routes"
              value={stats.routes.total}
              icon={MapIcon}
              color="purple"
            />
          </div>
        )}

        {/* Live Bus Routes Section */}
        <Card padding="none" className="overflow-hidden">
          <div className="p-6 border-b border-[var(--border-primary)]">
            <h2 className="text-lg font-semibold text-[var(--text-primary)]">Live Bus Routes</h2>
            <p className="text-sm text-[var(--text-secondary)] mt-1">
              Monitor all active buses and their routes in real-time
            </p>
          </div>

          <div className="flex flex-col lg:flex-row">
            {/* Bus List Sidebar */}
            <div className="w-full lg:w-80 border-b lg:border-b-0 lg:border-r border-[var(--border-primary)] max-h-[400px] overflow-y-auto">
              {busRoutes.length === 0 ? (
                <div className="p-8 text-center">
                  <BusIcon className="w-12 h-12 text-[var(--text-muted)] mx-auto mb-3" />
                  <p className="text-[var(--text-secondary)]">No active buses</p>
                </div>
              ) : (
                <div className="divide-y divide-[var(--border-primary)]">
                  {busRoutes.map((bus, index) => (
                    <motion.button
                      key={bus._id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      onClick={() => setSelectedBus(bus)}
                      className={`w-full p-4 text-left transition-all duration-200 ${
                        selectedBus?._id === bus._id 
                          ? 'bg-brand-500/10 border-l-4 border-brand-600' 
                          : 'hover:bg-[var(--surface-hover)]'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-brand-500/20 flex items-center justify-center">
                            <BusIcon className="w-5 h-5 text-brand-500" />
                          </div>
                          <div>
                            <p className="font-semibold text-[var(--text-primary)]">{bus.busNumber}</p>
                            <p className="text-xs text-[var(--text-muted)]">{bus.plateNumber}</p>
                          </div>
                        </div>
                        <Badge variant={bus.isActive ? 'success' : 'neutral'} size="sm" dot>
                          {bus.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                      </div>
                      {bus.driver && (
                        <p className="text-sm text-[var(--text-secondary)] mt-2">
                          Driver: {bus.driver.name}
                        </p>
                      )}
                      {bus.currentRoute && (
                        <p className="text-sm text-brand-500 mt-1 font-medium">
                          Route: {bus.currentRoute.name}
                        </p>
                      )}
                    </motion.button>
                  ))}
                </div>
              )}
            </div>

            {/* Map */}
            <div className="flex-1 h-[400px]">
              <Map
                center={[14.5995, 120.9842]}
                zoom={12}
              >
                {/* Show all bus markers */}
                {busRoutes.map((bus) => {
                  if (bus.currentLocation?.coordinates) {
                    const [lng, lat] = bus.currentLocation.coordinates;
                    const busData = {
                      busId: bus._id,
                      name: bus.name || bus.busNumber,
                      plateNumber: bus.plateNumber,
                      location: { lat, lng },
                      currentSpeed: bus.currentSpeed || 0,
                      averageSpeed: bus.averageSpeed || 0,
                      lastUpdated: bus.lastUpdated || null
                    };
                    return (
                      <BusMarker
                        key={bus._id}
                        bus={busData}
                        onClick={() => setSelectedBus(bus)}
                      />
                    );
                  }
                  return null;
                })}

                {/* Show selected bus route */}
                {selectedBus?.currentRoute?.stations && (
                  <Polyline
                    positions={selectedBus.currentRoute.stations.map(station => [
                      station.location.coordinates[1],
                      station.location.coordinates[0]
                    ])}
                    color="#2563eb"
                    weight={3}
                    opacity={0.7}
                  />
                )}
              </Map>
            </div>
          </div>
        </Card>

        {/* Quick Actions */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          <Link to="/admin/drivers">
            <Card hover className="group cursor-pointer">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-brand-500/20 flex items-center justify-center group-hover:bg-brand-500 transition-colors">
                  <UsersIcon className="w-6 h-6 text-brand-500 group-hover:text-white transition-colors" />
                </div>
                <div>
                  <h3 className="font-semibold text-[var(--text-primary)]">Manage Drivers</h3>
                  <p className="text-sm text-[var(--text-secondary)]">Add, edit, or remove drivers</p>
                </div>
              </div>
            </Card>
          </Link>

          <Link to="/">
            <Card hover className="group cursor-pointer">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-success-500/20 flex items-center justify-center group-hover:bg-success-500 transition-colors">
                  <MapIcon className="w-6 h-6 text-success-500 group-hover:text-white transition-colors" />
                </div>
                <div>
                  <h3 className="font-semibold text-[var(--text-primary)]">Passenger View</h3>
                  <p className="text-sm text-[var(--text-secondary)]">See the public tracking page</p>
                </div>
              </div>
            </Card>
          </Link>
        </div>
      </main>
    </div>
  );
};

export default AdminDashboard;
