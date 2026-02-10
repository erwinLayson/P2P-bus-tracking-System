import { useState, useEffect, useCallback } from 'react';
import { useSocket } from '../context/SocketContext';

/**
 * Hook to get ETAs for buses arriving at a station
 * @param {string} routeId - Route ID
 * @param {string} stationId - Station ID
 */
export const useETA = (routeId, stationId) => {
  const { socket, requestStationETA, isConnected } = useSocket();
  const [etas, setEtas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);

  // Refresh ETA data
  const refresh = useCallback(() => {
    if (routeId && stationId) {
      requestStationETA(routeId, stationId);
      setLoading(true);
    }
  }, [routeId, stationId, requestStationETA]);

  useEffect(() => {
    if (!socket || !routeId || !stationId || !isConnected) return;

    // Request initial ETA
    refresh();

    // Handle ETA response
    const handleETA = (data) => {
      if (data.routeId === routeId && data.stationId === stationId) {
        setEtas(data.buses || []);
        setLastUpdated(new Date());
        setLoading(false);
      }
    };

    // Update ETAs when bus locations change
    const handleLocationChanged = (data) => {
      // Refresh ETAs when any bus on the route updates
      refresh();
    };

    socket.on('station:eta', handleETA);
    socket.on('bus:locationChanged', handleLocationChanged);

    // Auto-refresh every 30 seconds
    const interval = setInterval(refresh, 30000);

    return () => {
      socket.off('station:eta', handleETA);
      socket.off('bus:locationChanged', handleLocationChanged);
      clearInterval(interval);
    };
  }, [socket, routeId, stationId, isConnected, refresh]);

  return { etas, loading, lastUpdated, refresh };
};

export default useETA;
