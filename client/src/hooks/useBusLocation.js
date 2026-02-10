import { useState, useEffect, useCallback } from 'react';
import { useSocket } from '../context/SocketContext';

/**
 * Hook to track bus locations on a specific route
 * @param {string} routeId - Route ID to subscribe to
 */
export const useBusLocation = (routeId) => {
  const { socket, subscribeToRoute, unsubscribeFromRoute, isConnected } = useSocket();
  const [buses, setBuses] = useState([]);
  const [stations, setStations] = useState([]);
  const [routeName, setRouteName] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!socket || !routeId || !isConnected) return;

    // Subscribe to route
    subscribeToRoute(routeId);
    setLoading(true);

    // Handle initial data
    const handleSubscribed = (data) => {
      if (data.routeId === routeId) {
        setBuses(data.buses || []);
        setStations(data.stations || []);
        setRouteName(data.routeName || '');
        setLoading(false);
      }
    };

    // Handle bus location updates
    const handleLocationChanged = (data) => {
      setBuses(prev => {
        const index = prev.findIndex(b => b.busId === data.busId);
        if (index >= 0) {
          const updated = [...prev];
          updated[index] = {
            ...updated[index],
            ...data
          };
          return updated;
        }
        return [...prev, data];
      });
    };

    // Handle bus coming online
    const handleBusOnline = (data) => {
      setBuses(prev => {
        if (!prev.find(b => b.busId === data.busId)) {
          return [...prev, data];
        }
        return prev;
      });
    };

    // Handle bus going offline
    const handleBusOffline = (data) => {
      setBuses(prev => prev.filter(b => b.busId !== data.busId));
    };

    socket.on('route:subscribed', handleSubscribed);
    socket.on('bus:locationChanged', handleLocationChanged);
    socket.on('bus:online', handleBusOnline);
    socket.on('bus:offline', handleBusOffline);

    // Cleanup
    return () => {
      socket.off('route:subscribed', handleSubscribed);
      socket.off('bus:locationChanged', handleLocationChanged);
      socket.off('bus:online', handleBusOnline);
      socket.off('bus:offline', handleBusOffline);
      unsubscribeFromRoute(routeId);
    };
  }, [socket, routeId, isConnected, subscribeToRoute, unsubscribeFromRoute]);

  return { buses, stations, routeName, loading, isConnected };
};

export default useBusLocation;
