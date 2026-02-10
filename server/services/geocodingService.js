const https = require('https');

/**
 * Geocode an address using OpenStreetMap Nominatim API
 * @param {string} street - Street name
 * @param {string} city - City name
 * @param {string} province - Province name
 * @returns {Promise<{lat: number, lng: number} | null>}
 */
const geocodeAddress = async (street, city, province) => {
  return new Promise((resolve) => {
    try {
      // Build search query
      const query = encodeURIComponent(`${street}, ${city}, ${province}, Philippines`);
      
      const options = {
        hostname: 'nominatim.openstreetmap.org',
        path: `/search?format=json&q=${query}&limit=1`,
        method: 'GET',
        headers: {
          'User-Agent': 'P2PBusTrackingSystem/1.0'
        }
      };

      const req = https.request(options, (res) => {
        let data = '';

        res.on('data', (chunk) => {
          data += chunk;
        });

        res.on('end', () => {
          try {
            const results = JSON.parse(data);
            if (results && results.length > 0) {
              resolve({
                lat: parseFloat(results[0].lat),
                lng: parseFloat(results[0].lon)
              });
            } else {
              // If no result, try with just city and province
              geocodeFallback(city, province).then(resolve);
            }
          } catch (err) {
            console.error('Geocoding parse error:', err);
            resolve(null);
          }
        });
      });

      req.on('error', (error) => {
        console.error('Geocoding request error:', error);
        resolve(null);
      });

      req.end();
    } catch (error) {
      console.error('Geocoding error:', error);
      resolve(null);
    }
  });
};

/**
 * Fallback geocoding with just city and province
 * @param {string} city - City name
 * @param {string} province - Province name
 * @returns {Promise<{lat: number, lng: number} | null>}
 */
const geocodeFallback = async (city, province) => {
  return new Promise((resolve) => {
    try {
      const query = encodeURIComponent(`${city}, ${province}, Philippines`);
      
      const options = {
        hostname: 'nominatim.openstreetmap.org',
        path: `/search?format=json&q=${query}&limit=1`,
        method: 'GET',
        headers: {
          'User-Agent': 'P2PBusTrackingSystem/1.0'
        }
      };

      const req = https.request(options, (res) => {
        let data = '';

        res.on('data', (chunk) => {
          data += chunk;
        });

        res.on('end', () => {
          try {
            const results = JSON.parse(data);
            if (results && results.length > 0) {
              resolve({
                lat: parseFloat(results[0].lat),
                lng: parseFloat(results[0].lon)
              });
            } else {
              resolve(null);
            }
          } catch (err) {
            console.error('Geocoding fallback parse error:', err);
            resolve(null);
          }
        });
      });

      req.on('error', (error) => {
        console.error('Geocoding fallback request error:', error);
        resolve(null);
      });

      req.end();
    } catch (error) {
      console.error('Geocoding fallback error:', error);
      resolve(null);
    }
  });
};

/**
 * Get coordinates from a Location document
 * Falls back to geocoding if coordinates are not set
 * @param {Object} location - Location document
 * @param {string} cityName - City name for geocoding
 * @param {string} provinceName - Province name for geocoding
 * @returns {Promise<{lat: number, lng: number} | null>}
 */
const getLocationCoordinates = async (location, cityName, provinceName) => {
  // Check if location has valid coordinates
  if (
    location.coordinates &&
    location.coordinates.coordinates &&
    location.coordinates.coordinates[0] !== 0 &&
    location.coordinates.coordinates[1] !== 0
  ) {
    return {
      lng: location.coordinates.coordinates[0],
      lat: location.coordinates.coordinates[1]
    };
  }

  // Fall back to geocoding
  return geocodeAddress(location.name, cityName, provinceName);
};

/**
 * Helper function to make Nominatim API requests
 * @param {string} path - API path
 * @returns {Promise<Object|null>}
 */
const nominatimRequest = (path) => {
  return new Promise((resolve) => {
    const options = {
      hostname: 'nominatim.openstreetmap.org',
      path: path,
      method: 'GET',
      headers: {
        'User-Agent': 'P2PBusTrackingSystem/1.0',
        'Accept': 'application/json'
      }
    };

    const req = https.request(options, (res) => {
      let data = '';

      res.on('data', (chunk) => {
        data += chunk;
      });

      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch (err) {
          console.error('Nominatim parse error:', err);
          resolve(null);
        }
      });
    });

    req.on('error', (error) => {
      console.error('Nominatim request error:', error);
      resolve(null);
    });

    req.end();
  });
};

/**
 * Reverse geocode coordinates to get address
 * @param {number} lat - Latitude
 * @param {number} lng - Longitude
 * @returns {Promise<Object|null>}
 */
const reverseGeocode = async (lat, lng) => {
  try {
    const path = `/reverse?format=json&lat=${lat}&lon=${lng}&addressdetails=1&zoom=18`;
    const result = await nominatimRequest(path);
    
    if (result && !result.error) {
      const address = result.address || {};
      return {
        displayName: result.display_name,
        street: address.road || address.pedestrian || address.footway || address.street || '',
        city: address.city || address.town || address.municipality || address.village || '',
        province: address.state || address.province || address.region || '',
        barangay: address.suburb || address.neighbourhood || address.quarter || '',
        country: address.country || 'Philippines',
        lat: parseFloat(result.lat),
        lng: parseFloat(result.lon)
      };
    }
    return null;
  } catch (error) {
    console.error('Reverse geocode error:', error);
    return null;
  }
};

/**
 * Search for places in the Philippines
 * @param {string} query - Search query
 * @param {number} limit - Max results (default: 10)
 * @returns {Promise<Array>}
 */
const searchPlaces = async (query, limit = 10) => {
  try {
    const encodedQuery = encodeURIComponent(query);
    const path = `/search?format=json&q=${encodedQuery}&countrycodes=ph&limit=${limit}&addressdetails=1`;
    const results = await nominatimRequest(path);
    
    if (results && Array.isArray(results)) {
      return results.map(r => ({
        placeId: r.place_id,
        displayName: r.display_name,
        type: r.type,
        lat: parseFloat(r.lat),
        lng: parseFloat(r.lon),
        address: {
          street: r.address?.road || r.address?.pedestrian || '',
          city: r.address?.city || r.address?.town || r.address?.municipality || '',
          province: r.address?.state || r.address?.province || '',
          country: r.address?.country || 'Philippines'
        }
      }));
    }
    return [];
  } catch (error) {
    console.error('Search places error:', error);
    return [];
  }
};

/**
 * Get all Philippines provinces using Nominatim
 * Uses a static list as Nominatim doesn't provide province listings
 * @returns {Array}
 */
const getPhilippinesProvinces = () => {
  // Complete list of Philippines provinces (81 provinces + NCR)
  return [
    'Abra', 'Agusan del Norte', 'Agusan del Sur', 'Aklan', 'Albay',
    'Antique', 'Apayao', 'Aurora', 'Basilan', 'Bataan',
    'Batanes', 'Batangas', 'Benguet', 'Biliran', 'Bohol',
    'Bukidnon', 'Bulacan', 'Cagayan', 'Camarines Norte', 'Camarines Sur',
    'Camiguin', 'Capiz', 'Catanduanes', 'Cavite', 'Cebu',
    'Cotabato', 'Davao de Oro', 'Davao del Norte', 'Davao del Sur', 'Davao Occidental',
    'Davao Oriental', 'Dinagat Islands', 'Eastern Samar', 'Guimaras', 'Ifugao',
    'Ilocos Norte', 'Ilocos Sur', 'Iloilo', 'Isabela', 'Kalinga',
    'La Union', 'Laguna', 'Lanao del Norte', 'Lanao del Sur', 'Leyte',
    'Maguindanao del Norte', 'Maguindanao del Sur', 'Marinduque', 'Masbate', 'Metro Manila',
    'Misamis Occidental', 'Misamis Oriental', 'Mountain Province', 'Negros Occidental', 'Negros Oriental',
    'Northern Samar', 'Nueva Ecija', 'Nueva Vizcaya', 'Occidental Mindoro', 'Oriental Mindoro',
    'Palawan', 'Pampanga', 'Pangasinan', 'Quezon', 'Quirino',
    'Rizal', 'Romblon', 'Samar', 'Sarangani', 'Siquijor',
    'Sorsogon', 'South Cotabato', 'Southern Leyte', 'Sultan Kudarat', 'Sulu',
    'Surigao del Norte', 'Surigao del Sur', 'Tarlac', 'Tawi-Tawi', 'Zambales',
    'Zamboanga del Norte', 'Zamboanga del Sur', 'Zamboanga Sibugay'
  ].sort();
};

/**
 * Search cities/municipalities in a province
 * @param {string} province - Province name
 * @param {number} limit - Max results
 * @returns {Promise<Array>}
 */
const searchCitiesInProvince = async (province, limit = 50) => {
  try {
    const encodedQuery = encodeURIComponent(`city ${province} Philippines`);
    const path = `/search?format=json&q=${encodedQuery}&countrycodes=ph&limit=${limit}&addressdetails=1&featuretype=city`;
    const results = await nominatimRequest(path);
    
    if (results && Array.isArray(results)) {
      // Filter to only include cities/towns in the specified province
      const cities = results
        .filter(r => {
          const state = r.address?.state || r.address?.province || '';
          return state.toLowerCase().includes(province.toLowerCase()) ||
                 province.toLowerCase().includes(state.toLowerCase());
        })
        .map(r => ({
          name: r.address?.city || r.address?.town || r.address?.municipality || r.name,
          displayName: r.display_name,
          lat: parseFloat(r.lat),
          lng: parseFloat(r.lon),
          province: r.address?.state || r.address?.province || province
        }));
      
      // Remove duplicates
      const uniqueCities = [];
      const seen = new Set();
      for (const city of cities) {
        const key = city.name?.toLowerCase();
        if (key && !seen.has(key)) {
          seen.add(key);
          uniqueCities.push(city);
        }
      }
      
      return uniqueCities.sort((a, b) => a.name.localeCompare(b.name));
    }
    return [];
  } catch (error) {
    console.error('Search cities error:', error);
    return [];
  }
};

/**
 * Search streets/places in a city
 * @param {string} query - Search query (street name)
 * @param {string} city - City name
 * @param {string} province - Province name
 * @param {number} limit - Max results
 * @returns {Promise<Array>}
 */
const searchStreetsInCity = async (query, city, province, limit = 20) => {
  try {
    const searchQuery = `${query}, ${city}, ${province}, Philippines`;
    const encodedQuery = encodeURIComponent(searchQuery);
    const path = `/search?format=json&q=${encodedQuery}&countrycodes=ph&limit=${limit}&addressdetails=1`;
    const results = await nominatimRequest(path);
    
    if (results && Array.isArray(results)) {
      return results.map(r => ({
        name: r.address?.road || r.address?.pedestrian || r.name || query,
        displayName: r.display_name,
        lat: parseFloat(r.lat),
        lng: parseFloat(r.lon),
        city: r.address?.city || r.address?.town || r.address?.municipality || city,
        province: r.address?.state || r.address?.province || province
      }));
    }
    return [];
  } catch (error) {
    console.error('Search streets error:', error);
    return [];
  }
};

module.exports = {
  geocodeAddress,
  geocodeFallback,
  getLocationCoordinates,
  reverseGeocode,
  searchPlaces,
  getPhilippinesProvinces,
  searchCitiesInProvince,
  searchStreetsInCity,
  nominatimRequest
};
