import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMapEvents } from 'react-leaflet';
import { Map, StationMarker, RoutePolyline, RouteEditor, StationPicker, RouteList, Button, LoadingSpinner } from '../../components';
import { useDriverAuth, useRouteEditor } from '../../hooks';
import { getMyRoutes, getRoute } from '../../services/routeService';
import { getAllStations, createStationFromGPS } from '../../services/stationService';
import { getCurrentPosition } from '../../services/geocodeService';

// Component to handle map clicks for polyline waypoints
const MapClickHandler = ({ onClick }) => {
  useMapEvents({
    click: (e) => {
      onClick({ lat: e.latlng.lat, lng: e.latlng.lng });
    }
  });
  return null;
};

const RouteManager = () => {
  const navigate = useNavigate();
  const { isAuthenticated, loading: authLoading } = useDriverAuth();
  
  const [routes, setRoutes] = useState([]);
  const [existingStations, setExistingStations] = useState([]);
  const [selectedRouteId, setSelectedRouteId] = useState(null);
  const [loadingRoutes, setLoadingRoutes] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsError, setGpsError] = useState('');
  const [mapCenter, setMapCenter] = useState([14.5995, 120.9842]);

  // Route editor hook
  const {
    name,
    setName,
    description,
    setDescription,
    stations,
    polyline,
    loading,
    error,
    addStation,
    removeStation,
    reorderStations,
    addPolylinePoint,
    createAndAddStation,
    saveRoute,
    loadRoute,
    reset
  } = useRouteEditor();

  // Redirect if not authenticated
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate('/driver/login');
    }
  }, [isAuthenticated, authLoading, navigate]);

  // Load routes and stations
  useEffect(() => {
    const loadData = async () => {
      try {
        const [routesRes, stationsRes] = await Promise.all([
          getMyRoutes(),
          getAllStations()
        ]);

        if (routesRes.success) {
          setRoutes(routesRes.data);
        }
        if (stationsRes.success) {
          setExistingStations(stationsRes.data);
        }
      } catch (err) {
        console.error('Failed to load data:', err);
      } finally {
        setLoadingRoutes(false);
      }
    };

    loadData();
  }, []);

  // Handle selecting a route to edit
  const handleSelectRoute = async (route) => {
    try {
      const response = await getRoute(route._id);
      if (response.success) {
        loadRoute(response.data);
        setSelectedRouteId(route._id);
        setIsEditing(true);
      }
    } catch (err) {
      console.error('Failed to load route:', err);
    }
  };

  // Handle creating a new route with GPS-based starting station
  const handleNewRoute = async () => {
    reset();
    setSelectedRouteId(null);
    setIsEditing(true);
    setGpsError('');
    setGpsLoading(true);

    try {
      // Get driver's current GPS location
      const position = await getCurrentPosition();
      
      // Center map on driver's location
      setMapCenter([position.lat, position.lng]);
      
      // Create a station at the driver's current location
      const stationRes = await createStationFromGPS(
        position.lat, 
        position.lng, 
        'Starting Point'
      );

      if (stationRes.success) {
        // Add the GPS-based station as the first station
        addStation(stationRes.data);
        
        // Add station location to polyline to start the route
        addPolylinePoint(position.lat, position.lng);
        
        // Also add to existing stations for reference
        setExistingStations(prev => [stationRes.data, ...prev]);
      }
    } catch (err) {
      console.error('GPS location failed:', err);
      setGpsError(err.message || 'Failed to get GPS location. You can still add stations manually.');
    } finally {
      setGpsLoading(false);
    }
  };

  // Handle map click - only for polyline waypoints now
  const handleMapClick = (position) => {
    addPolylinePoint(position.lat, position.lng);
  };

  // Handle selecting an existing station or newly created one
  const handleSelectStation = (station) => {
    if (!stations.find(s => s._id === station._id)) {
      addStation(station);
      // Also add station location to polyline for route visualization
      if (station.location?.coordinates) {
        const [lng, lat] = station.location.coordinates;
        addPolylinePoint(lat, lng);
      }
    }
  };

  // Handle saving the route
  const handleSave = async () => {
    const result = await saveRoute(selectedRouteId);
    if (result.success) {
      // Refresh routes list
      const response = await getMyRoutes();
      if (response.success) {
        setRoutes(response.data);
      }
      setIsEditing(false);
      reset();
    }
  };

  // Handle cancel
  const handleCancel = () => {
    reset();
    setSelectedRouteId(null);
    setIsEditing(false);
  };

  if (authLoading) {
    return (
      <div className="min-h-[calc(100vh-64px)] flex items-center justify-center">
        <LoadingSpinner size="lg" text="Loading..." />
      </div>
    );
  }

  return (
    <div className="flex h-[calc(100vh-64px)]">
      {/* Sidebar */}
      <div className="w-96 bg-[var(--surface-secondary)] border-r border-[var(--border-primary)] overflow-y-auto">
        <div className="p-4">
          {isEditing ? (
            <>
              {/* Route Editor */}
              <div className="mb-4">
                <Button onClick={handleCancel} variant="ghost" size="sm">
                  ← Back to Routes
                </Button>
              </div>
              
              <RouteEditor
                name={name}
                setName={setName}
                description={description}
                setDescription={setDescription}
                stations={stations}
                onRemoveStation={removeStation}
                onReorderStations={reorderStations}
                onSave={handleSave}
                loading={loading}
                error={error}
              />

              <div className="mt-4">
                <StationPicker
                  existingStations={existingStations.filter(s => !stations.find(st => st._id === s._id))}
                  onSelectStation={handleSelectStation}
                  loading={loading}
                />
              </div>

              <div className="mt-4 p-3 bg-[var(--surface-secondary)] rounded-xl border border-[var(--border-primary)]">
                <p className="text-[var(--text-secondary)] text-sm">
                  💡 Select province → city → street to add stations. Click on the map to add waypoints for the route line.
                </p>
              </div>

              {/* GPS Loading Indicator */}
              {gpsLoading && (
                <div className="mt-4 p-3 bg-brand-500/10 rounded-xl border border-brand-500/30 flex items-center gap-2">
                  <LoadingSpinner size="sm" />
                  <p className="text-brand-500 text-sm">Getting your GPS location...</p>
                </div>
              )}

              {/* GPS Error */}
              {gpsError && (
                <div className="mt-4 p-3 bg-amber-500/10 rounded-xl border border-amber-500/30">
                  <p className="text-amber-600 dark:text-amber-400 text-sm">{gpsError}</p>
                </div>
              )}
            </>
          ) : (
            <>
              {/* Routes List */}
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-[var(--text-primary)]">My Routes</h2>
                <Button onClick={handleNewRoute} size="sm">
                  + New Route
                </Button>
              </div>

              <RouteList
                routes={routes}
                selectedRouteId={selectedRouteId}
                onSelectRoute={handleSelectRoute}
                loading={loadingRoutes}
              />
            </>
          )}
        </div>
      </div>

      {/* Map Area */}
      <div className="flex-1 relative">
        <Map center={mapCenter} zoom={15}>
          {isEditing && <MapClickHandler onClick={handleMapClick} />}
          
          {/* Route Polyline (editing) */}
          {isEditing && polyline.length > 1 && (
            <RoutePolyline 
              coordinates={polyline} 
              color="#3B82F6"
              weight={4}
            />
          )}

          {/* Station Markers (editing) */}
          {isEditing && stations.map((station, index) => (
            <StationMarker
              key={station._id}
              station={station}
              order={index + 1}
            />
          ))}
        </Map>

        {isEditing && (
          <div className="absolute bottom-4 left-4 bg-[var(--surface-card)] px-4 py-2 rounded-xl border border-[var(--border-primary)] z-10">
            <span className="text-[var(--text-primary)] font-medium">{stations.length}</span>
            <span className="text-[var(--text-muted)] ml-1">stations</span>
            <span className="text-[var(--border-primary)] mx-2">|</span>
            <span className="text-[var(--text-primary)] font-medium">{polyline.length}</span>
            <span className="text-[var(--text-muted)] ml-1">waypoints</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default RouteManager;
