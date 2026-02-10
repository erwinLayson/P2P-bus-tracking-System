import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  MapPinIcon, 
  SignalIcon, 
  ChevronRightIcon,
  ClockIcon,
  ListBulletIcon,
  MapIcon
} from '@heroicons/react/24/outline';
import { TruckIcon } from '@heroicons/react/24/solid';
import { Map, BusMarker, StationMarker, RoutePolyline, RouteList, ETACard } from '../../components';
import { LoadingSpinner, Badge, Card } from '../../components/common';
import { useBusLocation, useETA } from '../../hooks';
import { getAllRoutes } from '../../services/routeService';

const PassengerDashboard = () => {
  const [routes, setRoutes] = useState([]);
  const [selectedRoute, setSelectedRoute] = useState(null);
  const [selectedStation, setSelectedStation] = useState(null);
  const [loadingRoutes, setLoadingRoutes] = useState(true);
  const [mapCenter, setMapCenter] = useState([14.5995, 120.9842]); // Manila default
  const [mobileView, setMobileView] = useState('list'); // 'list' or 'map'

  // Get buses on selected route
  const { buses, stations, loading: loadingBuses, isConnected } = useBusLocation(selectedRoute?._id);
  
  // Get ETAs for selected station
  const { etas, loading: loadingETA } = useETA(selectedRoute?._id, selectedStation?._id);

  // Load routes on mount
  useEffect(() => {
    const loadRoutes = async () => {
      try {
        const response = await getAllRoutes();
        if (response.success) {
          setRoutes(response.data);
          // Auto-select first route
          if (response.data.length > 0) {
            setSelectedRoute(response.data[0]);
          }
        }
      } catch (error) {
        console.error('Failed to load routes:', error);
      } finally {
        setLoadingRoutes(false);
      }
    };
    loadRoutes();
  }, []);

  // Center map on first station when route changes
  useEffect(() => {
    if (stations.length > 0) {
      const firstStation = stations[0];
      setMapCenter([firstStation.location.lat, firstStation.location.lng]);
    }
  }, [stations]);

  const handleSelectRoute = (route) => {
    setSelectedRoute(route);
    setSelectedStation(null);
  };

  const handleSelectStation = (station) => {
    setSelectedStation(station);
  };

  return (
    <div className="flex flex-col lg:flex-row h-[calc(100vh-64px)]">
      {/* Mobile View Toggle */}
      <div className="lg:hidden flex items-center gap-2 p-4 bg-[var(--surface-card)] border-b border-[var(--border-primary)]">
        <button
          onClick={() => setMobileView('list')}
          className={`
            flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl font-medium text-sm transition-all
            ${mobileView === 'list'
              ? 'bg-brand-600 text-white shadow-lg shadow-brand-500/25'
              : 'bg-[var(--surface-hover)] text-[var(--text-secondary)]'
            }
          `}
        >
          <ListBulletIcon className="w-5 h-5" />
          Routes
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
          ${mobileView === 'list' ? 'flex' : 'hidden'} lg:flex
          w-full lg:w-[380px] flex-1 lg:flex-none flex-col flex-shrink-0 bg-[var(--surface-card)] border-r border-[var(--border-primary)] overflow-y-auto scrollbar-dark lg:scrollbar-light dark:scrollbar-dark
        `}
      >
        {/* Header Section */}
        <div className="px-6 py-6 border-b border-[var(--border-primary)]">
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">Track Your Bus</h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">Real-time bus locations and ETAs</p>
          
          {/* Connection Status */}
          <div className="mt-4">
            <Badge 
              variant={isConnected ? 'success' : 'error'} 
              pulse={isConnected}
              dot
              size="md"
            >
              {isConnected ? 'Live Updates Active' : 'Connecting...'}
            </Badge>
          </div>
        </div>

        <div className="p-6 space-y-6">
          {/* Routes Section */}
          <section>
            <h2 className="text-sm font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-3">
              Select Route
            </h2>
            <RouteList
              routes={routes}
              selectedRouteId={selectedRoute?._id}
              onSelectRoute={handleSelectRoute}
              loading={loadingRoutes}
            />
          </section>

          {/* Stations Section */}
          <AnimatePresence mode="wait">
            {selectedRoute && stations.length > 0 && (
              <motion.section
                key="stations"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
              >
                <h2 className="text-sm font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-3">
                  Stations
                </h2>
                <div className="space-y-2">
                  {stations
                    .sort((a, b) => a.order - b.order)
                    .map((station, index) => (
                      <motion.button
                        key={station.stationId}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                        onClick={() => handleSelectStation(station)}
                        className={`
                          w-full text-left p-4 rounded-xl transition-all duration-200
                          flex items-center justify-between group
                          ${selectedStation?.stationId === station.stationId
                            ? 'bg-brand-600 text-white shadow-lg shadow-brand-500/25'
                            : 'bg-[var(--surface-hover)] hover:bg-[var(--surface-active)] text-[var(--text-primary)]'
                          }
                        `}
                      >
                        <div className="flex items-center gap-3">
                          <span className={`
                            w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold
                            ${selectedStation?.stationId === station.stationId
                              ? 'bg-white/20 text-white'
                              : 'bg-brand-500/20 text-brand-500'
                            }
                          `}>
                            {station.order}
                          </span>
                          <span className="font-medium">{station.name}</span>
                        </div>
                        <ChevronRightIcon className={`
                          w-5 h-5 transition-transform
                          ${selectedStation?.stationId === station.stationId
                            ? 'text-white/70'
                            : 'text-[var(--text-muted)] group-hover:translate-x-0.5'
                          }
                        `} />
                      </motion.button>
                    ))}
                </div>
              </motion.section>
            )}
          </AnimatePresence>

          {/* ETA Section */}
          <AnimatePresence mode="wait">
            {selectedStation && (
              <motion.section
                key="etas"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <div className="flex items-center gap-2 mb-3">
                  <ClockIcon className="w-4 h-4 text-[var(--text-secondary)]" />
                  <h2 className="text-sm font-semibold text-[var(--text-secondary)] uppercase tracking-wider">
                    Arriving at {selectedStation.name}
                  </h2>
                </div>
                
                {loadingETA ? (
                  <div className="py-8">
                    <LoadingSpinner size="sm" text="Loading ETAs..." />
                  </div>
                ) : etas.length > 0 ? (
                  <div className="space-y-3">
                    {etas.map((eta, index) => (
                      <motion.div
                        key={eta.busId}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                      >
                        <ETACard bus={eta} />
                      </motion.div>
                    ))}
                  </div>
                ) : (
                  <Card padding="default" className="text-center">
                    <TruckIcon className="w-10 h-10 text-[var(--text-muted)] mx-auto mb-2" />
                    <p className="text-[var(--text-secondary)] text-sm">
                      No buses currently on this route
                    </p>
                  </Card>
                )}
              </motion.section>
            )}
          </AnimatePresence>
        </div>
      </motion.div>

      {/* Map Area */}
      <div className={`
        ${mobileView === 'map' ? 'flex' : 'hidden'} lg:flex
        flex-1 relative
      `}>
        {/* Loading Overlay */}
        <AnimatePresence>
          {loadingBuses && selectedRoute && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute top-4 left-1/2 transform -translate-x-1/2 z-10"
            >
              <Card padding="sm" className="flex items-center gap-3">
                <LoadingSpinner size="sm" />
                <span className="text-sm text-[var(--text-secondary)]">Loading buses...</span>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>

        <Map center={mapCenter} zoom={14}>
          {/* Route Polyline */}
          {selectedRoute?.polyline?.coordinates && (
            <RoutePolyline coordinates={selectedRoute.polyline.coordinates} />
          )}

          {/* Station Markers */}
          {stations.map(station => (
            <StationMarker
              key={station.stationId}
              station={{
                ...station,
                _id: station.stationId,
                location: station.location
              }}
              order={station.order}
              onClick={() => handleSelectStation(station)}
            />
          ))}

          {/* Bus Markers */}
          {buses.map(bus => (
            <BusMarker
              key={bus.busId}
              bus={bus}
            />
          ))}
        </Map>

        {/* Active Buses Floating Card */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute bottom-6 left-6 z-10"
        >
          <Card padding="sm" className="flex items-center gap-3 backdrop-blur-sm bg-[var(--surface-card)]/95">
            <div className="w-10 h-10 rounded-xl bg-brand-500/20 flex items-center justify-center">
              <TruckIcon className="w-5 h-5 text-brand-500" />
            </div>
            <div>
              <span className="text-2xl font-bold text-[var(--text-primary)]">{buses.length}</span>
              <span className="text-sm text-[var(--text-secondary)] ml-1">active buses</span>
            </div>
          </Card>
        </motion.div>
      </div>
    </div>
  );
};

export default PassengerDashboard;
