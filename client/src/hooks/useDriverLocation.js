import { useState, useEffect, useCallback, useRef } from 'react';
import { useSocket } from '../context/SocketContext';
import { useDriverAuth } from '../context/DriverAuthContext';

/**
 * Hook for drivers to share their location
 * @param {string} busId - Bus ID
 * @param {Object} options - { autoStart: boolean, interval: number }
 */
export const useDriverLocation = (busId, options = {}) => {
  const { autoStart = false, interval = 5000 } = options;
  const { socket, updateBusLocation, goOnline, goOffline, isConnected } = useSocket();
  const { isAuthenticated } = useDriverAuth();
  
  const [isSharing, setIsSharing] = useState(false);
  const [currentLocation, setCurrentLocation] = useState(null);
  const [error, setError] = useState(null);
  const [speed, setSpeed] = useState({ current: 0, average: 0 });
  
  const watchIdRef = useRef(null);
  const intervalRef = useRef(null);

  // Start sharing location
  const startSharing = useCallback(() => {
    if (!busId || !isAuthenticated) {
      setError('Authentication required');
      return;
    }

    if (!navigator.geolocation) {
      setError('Geolocation not supported');
      return;
    }

    setError(null);
    setIsSharing(true);
    goOnline(busId);

    // Watch position
    watchIdRef.current = navigator.geolocation.watchPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setCurrentLocation({ lat: latitude, lng: longitude });
        
        // Send to server via socket
        updateBusLocation(busId, latitude, longitude);
      },
      (err) => {
        setError(err.message);
      },
      {
        enableHighAccuracy: true,
        maximumAge: 0,
        timeout: 10000
      }
    );
  }, [busId, isAuthenticated, goOnline, updateBusLocation]);

  // Stop sharing location
  const stopSharing = useCallback(() => {
    setIsSharing(false);
    goOffline(busId);

    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }

    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, [busId, goOffline]);

  // Handle socket events
  useEffect(() => {
    if (!socket) return;

    const handleLocationUpdated = (data) => {
      if (data.success) {
        setSpeed({
          current: data.currentSpeed,
          average: data.averageSpeed
        });
      }
    };

    const handleError = (data) => {
      setError(data.message);
    };

    socket.on('bus:locationUpdated', handleLocationUpdated);
    socket.on('error', handleError);

    return () => {
      socket.off('bus:locationUpdated', handleLocationUpdated);
      socket.off('error', handleError);
    };
  }, [socket]);

  // Auto-start if enabled
  useEffect(() => {
    if (autoStart && busId && isAuthenticated && isConnected) {
      startSharing();
    }

    return () => {
      if (isSharing) {
        stopSharing();
      }
    };
  }, [autoStart, busId, isAuthenticated, isConnected]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
      if (intervalRef.current !== null) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  return {
    isSharing,
    currentLocation,
    error,
    speed,
    startSharing,
    stopSharing,
    isConnected
  };
};

export default useDriverLocation;
