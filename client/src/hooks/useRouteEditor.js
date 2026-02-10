import { useState, useCallback } from 'react';
import { createRoute, updateRoute, updateRouteStations, updateRoutePolyline } from '../services/routeService';
import { createStation } from '../services/stationService';

/**
 * Hook for managing route creation and editing
 */
export const useRouteEditor = () => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [stations, setStations] = useState([]);
  const [polyline, setPolyline] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Add a station to the route
  const addStation = useCallback((station) => {
    setStations(prev => [...prev, station]);
  }, []);

  // Remove a station from the route
  const removeStation = useCallback((stationId) => {
    setStations(prev => prev.filter(s => s._id !== stationId));
  }, []);

  // Reorder stations
  const reorderStations = useCallback((fromIndex, toIndex) => {
    setStations(prev => {
      const result = [...prev];
      const [removed] = result.splice(fromIndex, 1);
      result.splice(toIndex, 0, removed);
      return result;
    });
  }, []);

  // Add a point to polyline
  const addPolylinePoint = useCallback((lat, lng) => {
    setPolyline(prev => [...prev, [lng, lat]]); // GeoJSON format
  }, []);

  // Clear polyline
  const clearPolyline = useCallback(() => {
    setPolyline([]);
  }, []);

  // Create a new station and add to route
  const createAndAddStation = useCallback(async (stationData) => {
    try {
      setLoading(true);
      const response = await createStation(stationData);
      if (response.success) {
        addStation(response.data);
        return { success: true, station: response.data };
      }
      return { success: false, message: response.message };
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to create station';
      setError(message);
      return { success: false, message };
    } finally {
      setLoading(false);
    }
  }, [addStation]);

  // Save the route
  const saveRoute = useCallback(async (routeId = null) => {
    if (!name.trim()) {
      setError('Route name is required');
      return { success: false, message: 'Route name is required' };
    }

    if (stations.length < 2) {
      setError('At least 2 stations are required');
      return { success: false, message: 'At least 2 stations are required' };
    }

    try {
      setLoading(true);
      setError(null);

      const routeData = {
        name,
        description,
        stations: stations.map(s => s._id),
        polyline: polyline.length > 1 ? {
          type: 'LineString',
          coordinates: polyline
        } : undefined
      };

      let response;
      if (routeId) {
        response = await updateRoute(routeId, routeData);
      } else {
        response = await createRoute(routeData);
      }

      if (response.success) {
        return { success: true, route: response.data };
      }
      setError(response.message);
      return { success: false, message: response.message };
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to save route';
      setError(message);
      return { success: false, message };
    } finally {
      setLoading(false);
    }
  }, [name, description, stations, polyline]);

  // Load route data for editing
  const loadRoute = useCallback((route) => {
    setName(route.name || '');
    setDescription(route.description || '');
    setStations(route.stations?.map(s => s.station) || []);
    setPolyline(route.polyline?.coordinates || []);
  }, []);

  // Reset the editor
  const reset = useCallback(() => {
    setName('');
    setDescription('');
    setStations([]);
    setPolyline([]);
    setError(null);
  }, []);

  return {
    // State
    name,
    description,
    stations,
    polyline,
    loading,
    error,
    
    // Setters
    setName,
    setDescription,
    
    // Actions
    addStation,
    removeStation,
    reorderStations,
    addPolylinePoint,
    clearPolyline,
    createAndAddStation,
    saveRoute,
    loadRoute,
    reset,
    clearError: () => setError(null)
  };
};

export default useRouteEditor;
