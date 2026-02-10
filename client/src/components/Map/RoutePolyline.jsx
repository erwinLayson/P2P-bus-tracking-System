import { Polyline } from 'react-leaflet';

const RoutePolyline = ({ 
  coordinates = [], 
  color = '#3B82F6',
  weight = 4,
  opacity = 0.8,
  dashArray = null
}) => {
  if (!coordinates || coordinates.length < 2) {
    return null;
  }

  // Convert GeoJSON coordinates [lng, lat] to Leaflet [lat, lng]
  const positions = coordinates.map(coord => {
    if (Array.isArray(coord)) {
      return [coord[1], coord[0]]; // [lat, lng]
    }
    return [coord.lat, coord.lng];
  });

  return (
    <Polyline
      positions={positions}
      pathOptions={{
        color,
        weight,
        opacity,
        dashArray
      }}
    />
  );
};

export default RoutePolyline;
