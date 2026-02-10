import { useMap } from 'react-leaflet';
import { useTheme } from '../../context/ThemeContext';
import {
  PlusIcon,
  MinusIcon,
  MapPinIcon
} from '@heroicons/react/24/outline';

const MapControls = ({ onRecenter }) => {
  const map = useMap();
  const { isDark } = useTheme();

  const buttonClass = isDark 
    ? 'bg-neutral-800/95 backdrop-blur-sm border border-neutral-700 hover:bg-neutral-700 text-white'
    : 'bg-white/95 backdrop-blur-sm border border-gray-200 hover:bg-gray-50 text-gray-700 shadow-sm';

  return (
    <div className="map-overlay-bottom-right flex flex-col space-y-2">
      <button
        onClick={() => map.zoomIn()}
        className={`w-10 h-10 rounded-xl transition-colors flex items-center justify-center ${buttonClass}`}
        title="Zoom In"
      >
        <PlusIcon className="w-5 h-5" />
      </button>
      <button
        onClick={() => map.zoomOut()}
        className={`w-10 h-10 rounded-xl transition-colors flex items-center justify-center ${buttonClass}`}
        title="Zoom Out"
      >
        <MinusIcon className="w-5 h-5" />
      </button>
      {onRecenter && (
        <button
          onClick={onRecenter}
          className={`w-10 h-10 rounded-xl transition-colors flex items-center justify-center ${buttonClass}`}
          title="Recenter Map"
        >
          <MapPinIcon className="w-5 h-5" />
        </button>
      )}
    </div>
  );
};

export default MapControls;
