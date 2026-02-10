import { Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { formatSpeed, formatRelativeTime } from '../../utils/formatters';

// Custom bus icon with brand colors
const createBusIcon = (isMoving = false) => {
  return L.divIcon({
    className: 'bus-marker',
    html: `
      <div class="relative">
        <div class="w-11 h-11 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center shadow-lg border-3 border-white ${isMoving ? 'animate-pulse' : ''}">
          <svg class="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
            <path d="M4 16c0 .88.39 1.67 1 2.22V20c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h8v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1.78c.61-.55 1-1.34 1-2.22V6c0-3.5-3.58-4-8-4s-8 .5-8 4v10zm3.5 1c-.83 0-1.5-.67-1.5-1.5S6.67 14 7.5 14s1.5.67 1.5 1.5S8.33 17 7.5 17zm9 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zm1.5-6H6V6h12v5z"/>
          </svg>
        </div>
        ${isMoving ? '<div class="absolute -bottom-1 left-1/2 transform -translate-x-1/2 w-3 h-3 bg-green-400 rounded-full border-2 border-white shadow-sm"></div>' : ''}
      </div>
    `,
    iconSize: [44, 44],
    iconAnchor: [22, 44],
    popupAnchor: [0, -44]
  });
};

const BusMarker = ({ 
  bus, 
  onClick 
}) => {
  const { busId, plateNumber, location, currentSpeed, averageSpeed, lastUpdated, name } = bus;
  
  if (!location || (!location.lat && location.lat !== 0)) {
    return null;
  }

  const isMoving = currentSpeed > 2;
  const position = [location.lat, location.lng];

  return (
    <Marker
      position={position}
      icon={createBusIcon(isMoving)}
      eventHandlers={{
        click: () => onClick?.(bus)
      }}
    >
      <Popup>
        <div className="min-w-[180px] p-1">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
              <svg className="w-4 h-4 text-blue-600" fill="currentColor" viewBox="0 0 24 24">
                <path d="M4 16c0 .88.39 1.67 1 2.22V20c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h8v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1.78c.61-.55 1-1.34 1-2.22V6c0-3.5-3.58-4-8-4s-8 .5-8 4v10z"/>
              </svg>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 leading-tight">{name || plateNumber}</h3>
              {name && <p className="text-xs text-gray-500">{plateNumber}</p>}
            </div>
          </div>
          <div className="space-y-1.5 text-sm border-t border-gray-100 pt-2">
            <div className="flex justify-between items-center">
              <span className="text-gray-500">Speed</span>
              <span className="font-medium text-gray-900">{formatSpeed(currentSpeed || 0)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-500">Avg Speed</span>
              <span className="font-medium text-gray-900">{formatSpeed(averageSpeed || 0)}</span>
            </div>
            {lastUpdated && (
              <p className="text-gray-400 text-xs pt-1 border-t border-gray-50">
                Updated {formatRelativeTime(lastUpdated)}
              </p>
            )}
          </div>
        </div>
      </Popup>
    </Marker>
  );
};

export default BusMarker;
