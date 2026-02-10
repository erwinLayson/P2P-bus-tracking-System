import { useState } from 'react';
import { Button } from '../common';

const RouteEditor = ({
  name,
  setName,
  description,
  setDescription,
  stations,
  onRemoveStation,
  onReorderStations,
  onSave,
  loading,
  error
}) => {
  const [draggedIndex, setDraggedIndex] = useState(null);

  const handleDragStart = (e, index) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e, index) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === index) return;
    onReorderStations(draggedIndex, index);
    setDraggedIndex(index);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
  };

  return (
    <div className="bg-gray-800 rounded-lg p-6">
      <h2 className="text-xl font-bold text-white mb-4">Route Details</h2>
      
      {error && (
        <div className="mb-4 p-3 bg-red-900/50 border border-red-700 rounded-lg text-red-300">
          {error}
        </div>
      )}

      <div className="space-y-4">
        {/* Route Name */}
        <div>
          <label className="block text-gray-400 text-sm mb-1">Route Name *</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Downtown Express"
            className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500"
          />
        </div>

        {/* Description */}
        <div>
          <label className="block text-gray-400 text-sm mb-1">Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Brief description of this route..."
            rows={2}
            className="w-full bg-gray-700 border border-gray-600 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500 resize-none"
          />
        </div>

        {/* Stations List */}
        <div>
          <label className="block text-gray-400 text-sm mb-2">
            Stations ({stations.length}) - Drag to reorder
          </label>
          
          {stations.length === 0 ? (
            <p className="text-gray-500 text-sm py-4 text-center border-2 border-dashed border-gray-700 rounded-lg">
              Click on the map to add stations
            </p>
          ) : (
            <div className="space-y-2">
              {stations.map((station, index) => (
                <div
                  key={station._id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, index)}
                  onDragOver={(e) => handleDragOver(e, index)}
                  onDragEnd={handleDragEnd}
                  className={`
                    flex items-center justify-between p-3 rounded-lg cursor-move
                    ${draggedIndex === index ? 'bg-blue-900/50 border-2 border-blue-500' : 'bg-gray-700'}
                  `}
                >
                  <div className="flex items-center space-x-3">
                    <span className="w-6 h-6 bg-green-600 rounded-full flex items-center justify-center text-white text-xs font-bold">
                      {index + 1}
                    </span>
                    <span className="text-white">{station.name}</span>
                  </div>
                  <button
                    onClick={() => onRemoveStation(station._id)}
                    className="text-red-400 hover:text-red-300 p-1"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Save Button */}
        <Button
          onClick={onSave}
          disabled={loading || !name.trim() || stations.length < 2}
          fullWidth
          variant="primary"
        >
          {loading ? 'Saving...' : 'Save Route'}
        </Button>
      </div>
    </div>
  );
};

export default RouteEditor;
