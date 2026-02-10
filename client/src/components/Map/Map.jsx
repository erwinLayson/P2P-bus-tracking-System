import { MapContainer, TileLayer, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import MapControls from './MapControls';
import { useTheme } from '../../context/ThemeContext';

// Fix for default marker icons in Leaflet with Vite
import L from 'leaflet';
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

// Tile layer options
const TILE_LAYERS = {
  light: {
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  },
  dark: {
    url: 'https://tiles.stadiamaps.com/tiles/alidade_smooth_dark/{z}/{x}/{y}{r}.png',
    attribution: '&copy; <a href="https://stadiamaps.com/">Stadia Maps</a>, &copy; <a href="https://openmaptiles.org/">OpenMapTiles</a> &copy; <a href="http://openstreetmap.org">OpenStreetMap</a> contributors'
  }
};

// Component to recenter map
const RecenterMap = ({ center }) => {
  const map = useMap();
  if (center) {
    map.setView(center, map.getZoom());
  }
  return null;
};

const Map = ({
  children,
  center = [14.5995, 120.9842], // Default: Manila, Philippines
  zoom = 13,
  className = '',
  style = {},
  onClick,
  onRecenter,
  forceDarkTiles = false
}) => {
  const { isDark } = useTheme();
  const tileLayer = (isDark || forceDarkTiles) ? TILE_LAYERS.dark : TILE_LAYERS.light;

  const handleClick = (e) => {
    if (onClick) {
      onClick({
        lat: e.latlng.lat,
        lng: e.latlng.lng
      });
    }
  };

  const handleRecenter = () => {
    if (onRecenter) {
      onRecenter();
    }
  };

  return (
    <MapContainer
      center={center}
      zoom={zoom}
      className={`w-full h-full rounded-xl overflow-hidden ${className}`}
      style={{ minHeight: '400px', ...style }}
      onClick={handleClick}
    >
      <TileLayer
        attribution={tileLayer.attribution}
        url={tileLayer.url}
      />
      <RecenterMap center={center} />
      {children}
      <MapControls onRecenter={onRecenter ? handleRecenter : null} />
    </MapContainer>
  );
};

export default Map;
