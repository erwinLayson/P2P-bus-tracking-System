import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPinIcon, ChevronDownIcon, CheckIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import { getProvinces, getCitiesInProvince, searchStreets } from '../../services/geocodeService';
import { LoadingSpinner } from '../common';

const LocationSelector = ({ onSelectLocation, disabled = false }) => {
  const [provinces, setProvinces] = useState([]);
  const [cities, setCities] = useState([]);
  const [streets, setStreets] = useState([]);
  
  const [selectedProvince, setSelectedProvince] = useState('');
  const [selectedCity, setSelectedCity] = useState('');
  const [selectedStreet, setSelectedStreet] = useState(null);
  const [streetSearch, setStreetSearch] = useState('');
  
  const [loadingProvinces, setLoadingProvinces] = useState(true);
  const [loadingCities, setLoadingCities] = useState(false);
  const [loadingStreets, setLoadingStreets] = useState(false);
  const [searchError, setSearchError] = useState('');

  // Load provinces on mount (static list of 81 provinces)
  useEffect(() => {
    const fetchProvinces = async () => {
      try {
        const response = await getProvinces();
        if (response.success) {
          setProvinces(response.data);
        }
      } catch (error) {
        console.error('Error fetching provinces:', error);
      } finally {
        setLoadingProvinces(false);
      }
    };

    fetchProvinces();
  }, []);

  // Load cities when province is selected (live API)
  useEffect(() => {
    if (!selectedProvince) {
      setCities([]);
      return;
    }

    const fetchCities = async () => {
      setLoadingCities(true);
      setSearchError('');
      try {
        const response = await getCitiesInProvince(selectedProvince);
        if (response.success) {
          setCities(response.data);
        }
      } catch (error) {
        console.error('Error fetching cities:', error);
        setSearchError('Failed to load cities. Please try again.');
      } finally {
        setLoadingCities(false);
      }
    };

    fetchCities();
  }, [selectedProvince]);

  // Debounced street search
  const searchForStreets = useCallback(async () => {
    if (!selectedCity || !selectedProvince || streetSearch.length < 2) {
      setStreets([]);
      return;
    }

    setLoadingStreets(true);
    setSearchError('');
    try {
      const response = await searchStreets(streetSearch, selectedCity, selectedProvince);
      if (response.success) {
        setStreets(response.data);
        if (response.data.length === 0) {
          setSearchError('No streets found. Try a different search term.');
        }
      }
    } catch (error) {
      console.error('Error searching streets:', error);
      setSearchError('Search failed. Please wait and try again.');
    } finally {
      setLoadingStreets(false);
    }
  }, [selectedCity, selectedProvince, streetSearch]);

  // Debounce street search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (streetSearch.length >= 2) {
        searchForStreets();
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [streetSearch, searchForStreets]);

  // Handle province selection
  const handleProvinceChange = (e) => {
    setSelectedProvince(e.target.value);
    setSelectedCity('');
    setSelectedStreet(null);
    setStreetSearch('');
    setStreets([]);
    setSearchError('');
  };

  // Handle city selection
  const handleCityChange = (e) => {
    const cityObj = cities.find(c => c.name === e.target.value);
    setSelectedCity(cityObj ? cityObj.name : e.target.value);
    setSelectedStreet(null);
    setStreetSearch('');
    setStreets([]);
    setSearchError('');
  };

  // Handle street selection
  const handleStreetSelect = (street) => {
    setSelectedStreet(street);
  };

  // Handle add station
  const handleAddStation = () => {
    if (!selectedStreet || !selectedCity || !selectedProvince) return;

    onSelectLocation({
      street: { name: selectedStreet.name },
      city: { name: selectedCity },
      province: { name: selectedProvince },
      coordinates: selectedStreet.lat && selectedStreet.lng
        ? { lat: selectedStreet.lat, lng: selectedStreet.lng }
        : null,
      address: selectedStreet.displayName || `${selectedStreet.name}, ${selectedCity}, ${selectedProvince}`
    });

    // Reset selection
    setSelectedStreet(null);
    setStreetSearch('');
    setStreets([]);
  };

  const selectClasses = `
    w-full px-4 py-3 rounded-xl 
    bg-[var(--surface-input)] 
    border border-[var(--border-primary)] 
    text-[var(--text-primary)] text-sm
    focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500
    disabled:opacity-50 disabled:cursor-not-allowed
    appearance-none cursor-pointer
  `;

  const inputClasses = `
    w-full px-4 py-3 pl-10 rounded-xl 
    bg-[var(--surface-input)] 
    border border-[var(--border-primary)] 
    text-[var(--text-primary)] text-sm
    placeholder:text-[var(--text-muted)]
    focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500
    disabled:opacity-50 disabled:cursor-not-allowed
  `;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-2">
        <MapPinIcon className="w-5 h-5 text-brand-500" />
        <h3 className="font-medium text-[var(--text-primary)]">Select Location</h3>
      </div>

      {/* Province Selector */}
      <div>
        <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">
          Province / Region
        </label>
        <div className="relative">
          <select
            value={selectedProvince}
            onChange={handleProvinceChange}
            disabled={disabled || loadingProvinces}
            className={selectClasses}
          >
            <option value="">
              {loadingProvinces ? 'Loading provinces...' : 'Select a province'}
            </option>
            {provinces.map(province => (
              <option key={province} value={province}>
                {province}
              </option>
            ))}
          </select>
          <ChevronDownIcon className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)] pointer-events-none" />
        </div>
      </div>

      {/* City Selector */}
      <AnimatePresence>
        {selectedProvince && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
          >
            <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">
              City / Municipality
            </label>
            <div className="relative">
              <select
                value={selectedCity}
                onChange={handleCityChange}
                disabled={disabled || loadingCities}
                className={selectClasses}
              >
                <option value="">
                  {loadingCities ? 'Loading cities...' : 'Select a city'}
                </option>
                {cities.map((city, index) => (
                  <option key={city.name || index} value={city.name}>
                    {city.name}
                  </option>
                ))}
              </select>
              <ChevronDownIcon className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)] pointer-events-none" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Street Search */}
      <AnimatePresence>
        {selectedCity && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="space-y-2"
          >
            <label className="block text-sm font-medium text-[var(--text-secondary)] mb-1.5">
              Search Street / Landmark
            </label>
            <div className="relative">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
              <input
                type="text"
                value={streetSearch}
                onChange={(e) => setStreetSearch(e.target.value)}
                placeholder="Type to search streets, landmarks..."
                disabled={disabled}
                className={inputClasses}
              />
              {loadingStreets && (
                <div className="absolute right-3 top-1/2 -translate-y-1/2">
                  <LoadingSpinner size="sm" />
                </div>
              )}
            </div>
            
            {/* Street Search Results */}
            {streets.length > 0 && !selectedStreet && (
              <div className="max-h-48 overflow-y-auto rounded-xl border border-[var(--border-primary)] bg-[var(--surface-card)] divide-y divide-[var(--border-secondary)]">
                {streets.map((street, index) => (
                  <button
                    key={`${street.name}-${street.lat}-${street.lng}-${index}`}
                    onClick={() => handleStreetSelect(street)}
                    className="w-full px-4 py-3 text-left hover:bg-[var(--surface-hover)] transition-colors"
                  >
                    <p className="text-sm font-medium text-[var(--text-primary)]">{street.name}</p>
                    <p className="text-xs text-[var(--text-muted)] truncate">{street.displayName}</p>
                  </button>
                ))}
              </div>
            )}

            {/* Search Error */}
            {searchError && !loadingStreets && (
              <p className="text-sm text-amber-500">{searchError}</p>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Selected Location Preview */}
      <AnimatePresence>
        {selectedStreet && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="p-4 rounded-xl bg-brand-500/10 border border-brand-500/20"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                <p className="font-medium text-[var(--text-primary)]">
                  {selectedStreet.name}
                </p>
                <p className="text-sm text-[var(--text-secondary)]">
                  {selectedCity}, {selectedProvince}
                </p>
                {selectedStreet.lat && selectedStreet.lng && (
                  <p className="text-xs text-[var(--text-muted)] mt-1">
                    {selectedStreet.lat.toFixed(4)}, {selectedStreet.lng.toFixed(4)}
                  </p>
                )}
              </div>
              <button
                onClick={handleAddStation}
                disabled={disabled}
                className="flex items-center gap-2 px-4 py-2 bg-brand-500 text-white rounded-lg hover:bg-brand-600 transition-colors disabled:opacity-50 shrink-0"
              >
                <CheckIcon className="w-4 h-4" />
                <span>Add Station</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Empty State */}
      {!selectedProvince && !loadingProvinces && (
        <div className="text-center py-4 text-[var(--text-muted)] text-sm">
          Select a province to start adding stations
        </div>
      )}
    </div>
  );
};

export default LocationSelector;
