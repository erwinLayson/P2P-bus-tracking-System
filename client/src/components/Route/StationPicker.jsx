import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MagnifyingGlassIcon, PlusIcon, MapPinIcon } from '@heroicons/react/24/outline';
import { Button, Card } from '../common';
import LocationSelector from './LocationSelector';
import { createStationFromGPS } from '../../services/stationService';

const StationPicker = ({
  existingStations = [],
  onSelectStation,
  onCreateStation,
  loading = false
}) => {
  const [activeTab, setActiveTab] = useState('location'); // 'location' or 'existing'
  const [searchTerm, setSearchTerm] = useState('');
  const [creating, setCreating] = useState(false);

  // Filter existing stations by search
  const filteredStations = existingStations.filter(station =>
    station.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    station.address?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Handle location selection from LocationSelector
  const handleLocationSelect = async (locationData) => {
    if (!locationData.street || !locationData.coordinates) {
      console.error('Invalid location data:', locationData);
      return;
    }

    setCreating(true);
    try {
      // Create station using GPS coordinates from Nominatim
      const stationName = `${locationData.street.name}, ${locationData.city.name}`;
      const response = await createStationFromGPS(
        locationData.coordinates.lat,
        locationData.coordinates.lng,
        stationName
      );
      if (response.success && response.data) {
        onSelectStation(response.data);
      }
    } catch (error) {
      console.error('Error creating station:', error);
    } finally {
      setCreating(false);
    }
  };

  return (
    <Card className="overflow-hidden">
      {/* Tab Navigation */}
      <div className="flex border-b border-[var(--border-primary)]">
        <button
          onClick={() => setActiveTab('location')}
          className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${
            activeTab === 'location'
              ? 'text-brand-500 border-b-2 border-brand-500 bg-brand-500/5'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          <div className="flex items-center justify-center gap-2">
            <PlusIcon className="w-4 h-4" />
            <span>Add New Station</span>
          </div>
        </button>
        <button
          onClick={() => setActiveTab('existing')}
          className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${
            activeTab === 'existing'
              ? 'text-brand-500 border-b-2 border-brand-500 bg-brand-500/5'
              : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          <div className="flex items-center justify-center gap-2">
            <MapPinIcon className="w-4 h-4" />
            <span>Existing ({existingStations.length})</span>
          </div>
        </button>
      </div>

      <div className="p-4">
        <AnimatePresence mode="wait">
          {activeTab === 'location' ? (
            <motion.div
              key="location"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
            >
              <LocationSelector
                onSelectLocation={handleLocationSelect}
                disabled={loading || creating}
              />
              {creating && (
                <div className="mt-4 text-center text-sm text-[var(--text-muted)]">
                  Creating station...
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="existing"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
            >
              {/* Search */}
              <div className="relative mb-4">
                <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search stations..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[var(--surface-input)] border border-[var(--border-primary)] text-[var(--text-primary)] text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500"
                />
              </div>

              {/* Station List */}
              <div className="max-h-64 overflow-y-auto space-y-2">
                {filteredStations.length > 0 ? (
                  filteredStations.map(station => (
                    <button
                      key={station._id}
                      onClick={() => onSelectStation(station)}
                      className="w-full text-left p-3 rounded-xl bg-[var(--surface-hover)] hover:bg-brand-500/10 border border-transparent hover:border-brand-500/20 transition-all"
                    >
                      <p className="font-medium text-[var(--text-primary)] text-sm">
                        {station.name}
                      </p>
                      {station.address && (
                        <p className="text-xs text-[var(--text-muted)] mt-0.5">
                          {station.address}
                        </p>
                      )}
                    </button>
                  ))
                ) : (
                  <div className="text-center py-8 text-[var(--text-muted)] text-sm">
                    {searchTerm 
                      ? 'No stations match your search' 
                      : 'No existing stations available'}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Card>
  );
};

export default StationPicker;
