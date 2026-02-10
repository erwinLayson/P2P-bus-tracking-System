import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { io } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:3000';

const SocketContext = createContext(null);

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [subscribedRoutes, setSubscribedRoutes] = useState([]);

  useEffect(() => {
    // Create socket connection
    const newSocket = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
      autoConnect: true
    });

    newSocket.on('connect', () => {
      console.log('Socket connected:', newSocket.id);
      setIsConnected(true);
    });

    newSocket.on('disconnect', (reason) => {
      console.log('Socket disconnected:', reason);
      setIsConnected(false);
    });

    newSocket.on('error', (error) => {
      console.error('Socket error:', error);
    });

    setSocket(newSocket);

    // Cleanup on unmount
    return () => {
      newSocket.close();
    };
  }, []);

  // Subscribe to a route
  const subscribeToRoute = useCallback((routeId) => {
    if (socket && routeId) {
      socket.emit('route:subscribe', { routeId });
      setSubscribedRoutes(prev => [...new Set([...prev, routeId])]);
    }
  }, [socket]);

  // Unsubscribe from a route
  const unsubscribeFromRoute = useCallback((routeId) => {
    if (socket && routeId) {
      socket.emit('route:unsubscribe', { routeId });
      setSubscribedRoutes(prev => prev.filter(id => id !== routeId));
    }
  }, [socket]);

  // Request ETA for a station
  const requestStationETA = useCallback((routeId, stationId) => {
    if (socket) {
      socket.emit('station:getETA', { routeId, stationId });
    }
  }, [socket]);

  // Get all active routes
  const requestActiveRoutes = useCallback(() => {
    if (socket) {
      socket.emit('routes:getActive');
    }
  }, [socket]);

  // Driver: Update bus location
  const updateBusLocation = useCallback((busId, lat, lng) => {
    if (socket) {
      socket.emit('bus:updateLocation', { busId, lat, lng });
    }
  }, [socket]);

  // Driver: Go online
  const goOnline = useCallback((busId) => {
    if (socket) {
      socket.emit('bus:goOnline', { busId });
    }
  }, [socket]);

  // Driver: Go offline
  const goOffline = useCallback((busId) => {
    if (socket) {
      socket.emit('bus:goOffline', { busId });
    }
  }, [socket]);

  const value = {
    socket,
    isConnected,
    subscribedRoutes,
    subscribeToRoute,
    unsubscribeFromRoute,
    requestStationETA,
    requestActiveRoutes,
    updateBusLocation,
    goOnline,
    goOffline
  };

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
};

export default SocketContext;
