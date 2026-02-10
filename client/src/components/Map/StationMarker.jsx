import { Marker, Popup } from 'react-leaflet';
import L from 'leaflet';

// Custom station icon with order number
const createStationIcon = (order = null) => {
  return L.divIcon({
    className: 'station-marker',
    html: `
      <div class="relative">
        <div class="w-9 h-9 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-full flex items-center justify-center shadow-lg border-3 border-white">
          ${order 
            ? `<span class="text-white text-xs font-bold">${order}</span>` 
            : `<svg class="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
              </svg>`
          }
        </div>
      </div>
    `,
    iconSize: [36, 36],
    iconAnchor: [18, 36],
    popupAnchor: [0, -36]
  });
};

const StationMarker = ({ 
  station, 
  order = null,
  onClick,
  showETA = null
}) => {
  const { name, location, address } = station;
  
  if (!location) {
    return null;
  }

  // Handle both GeoJSON format and direct lat/lng
  const lat = location.lat ?? location.coordinates?.[1];
  const lng = location.lng ?? location.coordinates?.[0];
  
  if (lat === undefined || lng === undefined) {
    return null;
  }

  const position = [lat, lng];

  return (
    <Marker
      position={position}
      icon={createStationIcon(order)}
      eventHandlers={{
        click: () => onClick?.(station)
      }}
    >
      <Popup>
        <div className="min-w-[180px] p-1">
          <div className="flex items-center gap-2 mb-2">
            {order && (
              <div className="w-7 h-7 bg-emerald-100 rounded-full flex items-center justify-center">
                <span className="text-sm font-bold text-emerald-600">{order}</span>
              </div>
            )}
            <div>
              <h3 className="font-semibold text-gray-900 leading-tight">{name}</h3>
              {address && <p className="text-xs text-gray-500">{address}</p>}
            </div>
          </div>
          {showETA && (
            <div className="mt-2 p-2.5 bg-gradient-to-r from-blue-50 to-blue-100 rounded-lg border border-blue-200">
              <div className="flex justify-between items-center">
                <span className="text-sm text-blue-700 font-medium">ETA</span>
                <span className="text-sm font-bold text-blue-900">{showETA.etaMinutes} min</span>
              </div>
              <p className="text-xs text-blue-600 mt-0.5">
                {showETA.distanceKm} km away
              </p>
            </div>
          )}
        </div>
      </Popup>
    </Marker>
  );
};

export default StationMarker;
