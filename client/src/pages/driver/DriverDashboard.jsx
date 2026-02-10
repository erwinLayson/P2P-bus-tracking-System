import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  PlayIcon, 
  StopIcon, 
  MapPinIcon, 
  SignalIcon,
  ChevronRightIcon,
  PlusIcon,
  XMarkIcon,
  TruckIcon,
  ListBulletIcon,
  MapIcon
} from '@heroicons/react/24/outline';
import { TruckIcon as TruckIconSolid } from '@heroicons/react/24/solid';
import { Map, BusMarker, StationMarker, RoutePolyline } from '../../components';
import { Button, LoadingSpinner, Card, Badge, Input, Modal } from '../../components/common';
import { useDriverAuth, useDriverLocation } from '../../hooks';
import { getMyRoutes } from '../../services/routeService';
import { createBus, setBusRoute } from '../../services/busService';
import { formatSpeed } from '../../utils/formatters';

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

const DriverDashboard = () => {
  const navigate = useNavigate();
  const { driver, isAuthenticated, loading: authLoading } = useDriverAuth();
  
  const [routes, setRoutes] = useState([]);
  const [selectedRoute, setSelectedRoute] = useState(null);
  const [bus, setBus] = useState(null);
  const [showBusModal, setShowBusModal] = useState(false);
  const [busFormData, setBusFormData] = useState({ plateNumber: '', name: '' });
  const [loadingRoutes, setLoadingRoutes] = useState(true);
  const [error, setError] = useState('');
  const [mobileView, setMobileView] = useState('controls'); // 'controls' or 'map'

  // Use driver location hook
  const {
    isSharing,
    currentLocation,
    speed,
    startSharing,
    stopSharing,
    isConnected,
    error: locationError
  } = useDriverLocation(bus?._id);

  // Redirect if not authenticated
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate('/driver/login');
    }
  }, [isAuthenticated, authLoading, navigate]);

  // Load routes and bus on mount
  useEffect(() => {
    if (!driver) return;

    const loadData = async () => {
      try {
        const routesResponse = await getMyRoutes();
        if (routesResponse.success) {
          setRoutes(routesResponse.data);
        }

        if (driver.assignedBus) {
          setBus(driver.assignedBus);
        }
      } catch (err) {
        console.error('Failed to load data:', err);
      } finally {
        setLoadingRoutes(false);
      }
    };

    loadData();
  }, [driver]);

  // Handle creating a new bus
  const handleCreateBus = async () => {
    if (!busFormData.plateNumber) {
      setError('Plate number is required');
      return;
    }

    try {
      const response = await createBus(busFormData);
      if (response.success) {
        setBus(response.data);
        setShowBusModal(false);
        setBusFormData({ plateNumber: '', name: '' });
        setError('');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create bus');
    }
  };

  // Handle selecting a route
  const handleSelectRoute = async (route) => {
    if (!bus) return;

    try {
      const response = await setBusRoute(bus._id, route._id);
      if (response.success) {
        setSelectedRoute(route);
        setBus(response.data);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to select route');
    }
  };

  // Handle clearing route
  const handleClearRoute = async () => {
    if (!bus) return;

    try {
      const response = await setBusRoute(bus._id, null);
      if (response.success) {
        setSelectedRoute(null);
        setBus(response.data);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to clear route');
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" text="Loading..." />
      </div>
    );
  }

  return (
    <div className="flex flex-col lg:flex-row h-[calc(100vh-64px)]">
      {/* Mobile View Toggle */}
      <div className="lg:hidden flex items-center gap-2 p-4 bg-[var(--surface-card)] border-b border-[var(--border-primary)]">
        <button
          onClick={() => setMobileView('controls')}
          className={`
            flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl font-medium text-sm transition-all
            ${mobileView === 'controls'
              ? 'bg-brand-600 text-white shadow-lg shadow-brand-500/25'
              : 'bg-[var(--surface-hover)] text-[var(--text-secondary)]'
            }
          `}
        >
          <ListBulletIcon className="w-5 h-5" />
          Controls
        </button>
        <button
          onClick={() => setMobileView('map')}
          className={`
            flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl font-medium text-sm transition-all
            ${mobileView === 'map'
              ? 'bg-brand-600 text-white shadow-lg shadow-brand-500/25'
              : 'bg-[var(--surface-hover)] text-[var(--text-secondary)]'
            }
          `}
        >
          <MapIcon className="w-5 h-5" />
          Map
        </button>
      </div>

      {/* Sidebar Panel */}
      <motion.div 
        initial={{ x: -20, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        className={`
          ${mobileView === 'controls' ? 'flex' : 'hidden'} lg:flex
          w-full lg:w-[380px] flex-1 lg:flex-none flex-col flex-shrink-0 bg-[var(--surface-card)] border-r border-[var(--border-primary)] overflow-y-auto
        `}
      >
        <div className="p-6 space-y-6">
          {/* Driver Info Card */}
          <Card padding="default">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-brand-500/20 flex items-center justify-center">
                <span className="text-xl font-bold text-brand-500">
                  {driver?.name?.charAt(0)?.toUpperCase() || 'D'}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <h2 className="text-lg font-semibold text-[var(--text-primary)] truncate">
                  Welcome, {driver?.name}
                </h2>
                <p className="text-sm text-[var(--text-secondary)] truncate">{driver?.email}</p>
              </div>
            </div>
            
            {/* Connection Status */}
            <div className="mt-4 pt-4 border-t border-[var(--border-primary)]">
              <Badge 
                variant={isConnected ? 'success' : 'error'} 
                dot 
                pulse={isConnected}
              >
                {isConnected ? 'Connected to server' : 'Connecting...'}
              </Badge>
            </div>
          </Card>

          {/* Error Display */}
          <AnimatePresence>
            {(error || locationError) && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="p-4 bg-danger-500/10 border border-danger-500/20 rounded-xl"
              >
                <p className="text-danger-500 text-sm">{error || locationError}</p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Bus Section */}
          <section>
            <h3 className="text-sm font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-3">
              Your Bus
            </h3>

            {bus ? (
              <Card padding="default" hover>
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-xl bg-brand-500/20 flex items-center justify-center">
                    <BusIcon className="w-8 h-8 text-brand-500" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[var(--text-primary)] font-semibold truncate">
                      {bus.name || bus.plateNumber}
                    </p>
                    <p className="text-[var(--text-muted)] text-sm">{bus.plateNumber}</p>
                  </div>
                </div>

                {/* Sharing Status */}
                <AnimatePresence>
                  {isSharing && (
                    <motion.div 
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="mt-4 p-4 bg-success-500/10 border border-success-500/20 rounded-xl"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="w-2 h-2 rounded-full bg-success-500 animate-pulse" />
                          <span className="text-success-600 dark:text-success-500 text-sm font-medium">
                            Sharing Location
                          </span>
                        </div>
                        <span className="text-[var(--text-primary)] font-bold text-lg">
                          {formatSpeed(speed.current)}
                        </span>
                      </div>
                      <p className="text-[var(--text-muted)] text-xs mt-2">
                        Average: {formatSpeed(speed.average)}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </Card>
            ) : (
              <Button 
                onClick={() => setShowBusModal(true)} 
                fullWidth 
                variant="secondary"
                icon={PlusIcon}
              >
                Register Your Bus
              </Button>
            )}
          </section>

          {/* Route Selection */}
          {bus && (
            <section>
              <h3 className="text-sm font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-3">
                Active Route
              </h3>

              {selectedRoute ? (
                <Card padding="default" className="bg-brand-500/10 border-brand-500/20">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-brand-500/20 flex items-center justify-center">
                        <MapPinIcon className="w-5 h-5 text-brand-500" />
                      </div>
                      <div>
                        <p className="text-[var(--text-primary)] font-semibold">{selectedRoute.name}</p>
                        <p className="text-[var(--text-secondary)] text-sm">
                          {selectedRoute.stations?.length || 0} stations
                        </p>
                      </div>
                    </div>
                    <Button
                      onClick={handleClearRoute}
                      variant="ghost"
                      size="sm"
                    >
                      Change
                    </Button>
                  </div>
                </Card>
              ) : loadingRoutes ? (
                <div className="py-8">
                  <LoadingSpinner size="sm" text="Loading routes..." />
                </div>
              ) : (
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {routes.map((route, index) => (
                    <motion.button
                      key={route._id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      onClick={() => handleSelectRoute(route)}
                      className="w-full text-left p-4 rounded-xl bg-[var(--surface-hover)] hover:bg-[var(--surface-active)] transition-all duration-200 group flex items-center justify-between"
                    >
                      <div>
                        <p className="font-medium text-[var(--text-primary)]">{route.name}</p>
                        <p className="text-[var(--text-muted)] text-sm mt-0.5">
                          {route.stations?.length || 0} stations
                        </p>
                      </div>
                      <ChevronRightIcon className="w-5 h-5 text-[var(--text-muted)] group-hover:translate-x-0.5 transition-transform" />
                    </motion.button>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* Start/Stop Button */}
          {bus && selectedRoute && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="pt-4"
            >
              {isSharing ? (
                <Button
                  onClick={stopSharing}
                  variant="danger"
                  fullWidth
                  size="xl"
                  icon={StopIcon}
                >
                  Stop Sharing Location
                </Button>
              ) : (
                <Button
                  onClick={startSharing}
                  variant="success"
                  fullWidth
                  size="xl"
                  icon={PlayIcon}
                >
                  Start Sharing Location
                </Button>
              )}
            </motion.div>
          )}
        </div>
      </motion.div>

      {/* Map Area */}
      <div className={`
        ${mobileView === 'map' ? 'flex' : 'hidden'} lg:flex
        flex-1 relative
      `}>
        <Map
          center={currentLocation ? [currentLocation.lat, currentLocation.lng] : [14.5995, 120.9842]}
          zoom={15}
        >
          {/* Route Polyline */}
          {selectedRoute?.polyline?.coordinates && (
            <RoutePolyline coordinates={selectedRoute.polyline.coordinates} />
          )}

          {/* Station Markers */}
          {selectedRoute?.stations?.map((stationData, index) => (
            <StationMarker
              key={stationData.station?._id || index}
              station={stationData.station}
              order={stationData.order}
            />
          ))}

          {/* Current Location Marker */}
          {currentLocation && bus && (
            <BusMarker
              bus={{
                busId: bus._id,
                plateNumber: bus.plateNumber,
                name: bus.name,
                location: currentLocation,
                currentSpeed: speed.current,
                averageSpeed: speed.average,
                lastUpdated: new Date()
              }}
            />
          )}
        </Map>

        {/* Status Overlay */}
        <AnimatePresence>
          {!isSharing && bus && selectedRoute && (
            <motion.div 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="absolute top-6 left-1/2 transform -translate-x-1/2 z-10"
            >
              <Card padding="sm" className="flex items-center gap-3 bg-warning-500/10 border-warning-500/20">
                <SignalIcon className="w-5 h-5 text-warning-500" />
                <span className="text-sm text-[var(--text-primary)]">
                  Click "Start Sharing Location" to begin tracking
                </span>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Speed Display */}
        {isSharing && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="absolute bottom-6 left-6 z-10"
          >
            <Card padding="default" className="backdrop-blur-sm bg-[var(--surface-card)]/95">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-success-500/20 flex items-center justify-center">
                  <TruckIconSolid className="w-6 h-6 text-success-500" />
                </div>
                <div>
                  <p className="text-3xl font-bold text-[var(--text-primary)]">
                    {Math.round(speed.current)}
                    <span className="text-sm font-normal text-[var(--text-muted)] ml-1">km/h</span>
                  </p>
                  <p className="text-xs text-[var(--text-muted)]">
                    Avg: {formatSpeed(speed.average)}
                  </p>
                </div>
              </div>
            </Card>
          </motion.div>
        )}
      </div>

      {/* Bus Registration Modal */}
      <Modal
        isOpen={showBusModal}
        onClose={() => setShowBusModal(false)}
        title="Register Your Bus"
        description="Enter your bus details to start tracking"
        footer={
          <>
            <Button variant="ghost" onClick={() => setShowBusModal(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreateBus}>
              Create Bus
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input
            label="Plate Number"
            value={busFormData.plateNumber}
            onChange={(e) => setBusFormData(prev => ({ ...prev, plateNumber: e.target.value }))}
            placeholder="ABC-1234"
            required
          />
          <Input
            label="Bus Name"
            value={busFormData.name}
            onChange={(e) => setBusFormData(prev => ({ ...prev, name: e.target.value }))}
            placeholder="My Bus (optional)"
            helperText="A friendly name for your bus"
          />
        </div>
      </Modal>
    </div>
  );
};

export default DriverDashboard;
