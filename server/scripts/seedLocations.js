const mongoose = require('mongoose');
require('dotenv').config();

const connectDB = require('../config/db');
const { Location } = require('../models');

// Sample PSGC data for Philippines
const locationData = {
  provinces: [
    { name: 'Metro Manila', psgcCode: '130000000', coordinates: { lat: 14.5995, lng: 120.9842 } },
    { name: 'Cavite', psgcCode: '042100000', coordinates: { lat: 14.2456, lng: 120.8789 } },
    { name: 'Laguna', psgcCode: '043400000', coordinates: { lat: 14.2691, lng: 121.4113 } },
    { name: 'Rizal', psgcCode: '045800000', coordinates: { lat: 14.6037, lng: 121.3084 } },
    { name: 'Bulacan', psgcCode: '031400000', coordinates: { lat: 14.7942, lng: 120.8800 } }
  ],
  cities: {
    'Metro Manila': [
      { name: 'Manila', psgcCode: '133900000', coordinates: { lat: 14.5995, lng: 120.9842 } },
      { name: 'Quezon City', psgcCode: '137400000', coordinates: { lat: 14.6760, lng: 121.0437 } },
      { name: 'Makati', psgcCode: '137600000', coordinates: { lat: 14.5547, lng: 121.0244 } },
      { name: 'Pasig', psgcCode: '137400000', coordinates: { lat: 14.5764, lng: 121.0851 } },
      { name: 'Taguig', psgcCode: '137000000', coordinates: { lat: 14.5176, lng: 121.0509 } },
      { name: 'Mandaluyong', psgcCode: '137500000', coordinates: { lat: 14.5794, lng: 121.0359 } },
      { name: 'Parañaque', psgcCode: '137600000', coordinates: { lat: 14.4793, lng: 121.0198 } },
      { name: 'Las Piñas', psgcCode: '137500000', coordinates: { lat: 14.4445, lng: 120.9939 } },
      { name: 'Muntinlupa', psgcCode: '137500000', coordinates: { lat: 14.4081, lng: 121.0415 } },
      { name: 'Pasay', psgcCode: '137600000', coordinates: { lat: 14.5378, lng: 121.0014 } }
    ],
    'Cavite': [
      { name: 'Imus', psgcCode: '042109000', coordinates: { lat: 14.4297, lng: 120.9367 } },
      { name: 'Bacoor', psgcCode: '042102000', coordinates: { lat: 14.4624, lng: 120.9645 } },
      { name: 'Dasmariñas', psgcCode: '042107000', coordinates: { lat: 14.3294, lng: 120.9367 } },
      { name: 'General Trias', psgcCode: '042108000', coordinates: { lat: 14.3833, lng: 120.8833 } },
      { name: 'Cavite City', psgcCode: '042104000', coordinates: { lat: 14.4833, lng: 120.9000 } }
    ],
    'Laguna': [
      { name: 'San Pedro', psgcCode: '043413000', coordinates: { lat: 14.3595, lng: 121.0476 } },
      { name: 'Biñan', psgcCode: '043404000', coordinates: { lat: 14.3412, lng: 121.0804 } },
      { name: 'Santa Rosa', psgcCode: '043415000', coordinates: { lat: 14.3122, lng: 121.1114 } },
      { name: 'Calamba', psgcCode: '043405000', coordinates: { lat: 14.2116, lng: 121.1653 } },
      { name: 'Los Baños', psgcCode: '043409000', coordinates: { lat: 14.1700, lng: 121.2426 } }
    ],
    'Rizal': [
      { name: 'Antipolo', psgcCode: '045801000', coordinates: { lat: 14.5858, lng: 121.1761 } },
      { name: 'Cainta', psgcCode: '045803000', coordinates: { lat: 14.5753, lng: 121.1224 } },
      { name: 'Taytay', psgcCode: '045812000', coordinates: { lat: 14.5622, lng: 121.1347 } },
      { name: 'Angono', psgcCode: '045802000', coordinates: { lat: 14.5219, lng: 121.1531 } },
      { name: 'San Mateo', psgcCode: '045810000', coordinates: { lat: 14.6958, lng: 121.1236 } }
    ],
    'Bulacan': [
      { name: 'Malolos', psgcCode: '031410000', coordinates: { lat: 14.8433, lng: 120.8114 } },
      { name: 'Meycauayan', psgcCode: '031413000', coordinates: { lat: 14.7372, lng: 120.9608 } },
      { name: 'San Jose del Monte', psgcCode: '031427000', coordinates: { lat: 14.8139, lng: 121.0453 } },
      { name: 'Marilao', psgcCode: '031411000', coordinates: { lat: 14.7575, lng: 120.9483 } },
      { name: 'Bocaue', psgcCode: '031405000', coordinates: { lat: 14.7972, lng: 120.9342 } }
    ]
  },
  streets: {
    'Manila': [
      { name: 'Rizal Avenue', coordinates: { lat: 14.6079, lng: 120.9825 } },
      { name: 'Taft Avenue', coordinates: { lat: 14.5636, lng: 120.9946 } },
      { name: 'España Boulevard', coordinates: { lat: 14.6114, lng: 120.9908 } },
      { name: 'Quirino Avenue', coordinates: { lat: 14.5550, lng: 120.9958 } },
      { name: 'Roxas Boulevard', coordinates: { lat: 14.5636, lng: 120.9799 } },
      { name: 'Pedro Gil Street', coordinates: { lat: 14.5772, lng: 120.9908 } },
      { name: 'United Nations Avenue', coordinates: { lat: 14.5769, lng: 120.9853 } },
      { name: 'Padre Faura Street', coordinates: { lat: 14.5822, lng: 120.9844 } }
    ],
    'Quezon City': [
      { name: 'EDSA', coordinates: { lat: 14.6286, lng: 121.0325 } },
      { name: 'Commonwealth Avenue', coordinates: { lat: 14.6758, lng: 121.0667 } },
      { name: 'Quezon Avenue', coordinates: { lat: 14.6297, lng: 121.0142 } },
      { name: 'Katipunan Avenue', coordinates: { lat: 14.6392, lng: 121.0769 } },
      { name: 'Aurora Boulevard', coordinates: { lat: 14.6161, lng: 121.0283 } },
      { name: 'Timog Avenue', coordinates: { lat: 14.6344, lng: 121.0339 } },
      { name: 'Mother Ignacia Street', coordinates: { lat: 14.6331, lng: 121.0319 } },
      { name: 'Congressional Avenue', coordinates: { lat: 14.6675, lng: 121.0389 } }
    ],
    'Makati': [
      { name: 'Ayala Avenue', coordinates: { lat: 14.5548, lng: 121.0230 } },
      { name: 'Makati Avenue', coordinates: { lat: 14.5565, lng: 121.0178 } },
      { name: 'Gil Puyat Avenue', coordinates: { lat: 14.5542, lng: 121.0139 } },
      { name: 'Chino Roces Avenue', coordinates: { lat: 14.5458, lng: 121.0203 } },
      { name: 'Pasong Tamo', coordinates: { lat: 14.5483, lng: 121.0192 } },
      { name: 'Jupiter Street', coordinates: { lat: 14.5633, lng: 121.0272 } },
      { name: 'Kalayaan Avenue', coordinates: { lat: 14.5697, lng: 121.0344 } }
    ],
    'Pasig': [
      { name: 'Ortigas Avenue', coordinates: { lat: 14.5878, lng: 121.0611 } },
      { name: 'C5 Road', coordinates: { lat: 14.5681, lng: 121.0700 } },
      { name: 'Shaw Boulevard', coordinates: { lat: 14.5778, lng: 121.0542 } },
      { name: 'Julia Vargas Avenue', coordinates: { lat: 14.5817, lng: 121.0617 } },
      { name: 'Meralco Avenue', coordinates: { lat: 14.5831, lng: 121.0572 } }
    ],
    'Taguig': [
      { name: 'Bonifacio Global City', coordinates: { lat: 14.5503, lng: 121.0503 } },
      { name: 'McKinley Road', coordinates: { lat: 14.5411, lng: 121.0494 } },
      { name: 'Lawton Avenue', coordinates: { lat: 14.5322, lng: 121.0467 } },
      { name: 'C5 Road Extension', coordinates: { lat: 14.5283, lng: 121.0564 } }
    ],
    'Imus': [
      { name: 'Aguinaldo Highway', coordinates: { lat: 14.4297, lng: 120.9367 } },
      { name: 'Bayan Luma', coordinates: { lat: 14.4264, lng: 120.9356 } },
      { name: 'Anabu', coordinates: { lat: 14.4200, lng: 120.9400 } }
    ],
    'Bacoor': [
      { name: 'Molino Boulevard', coordinates: { lat: 14.4514, lng: 120.9778 } },
      { name: 'Tirona Highway', coordinates: { lat: 14.4624, lng: 120.9645 } },
      { name: 'Zapote Road', coordinates: { lat: 14.4722, lng: 120.9667 } }
    ],
    'San Pedro': [
      { name: 'National Highway', coordinates: { lat: 14.3595, lng: 121.0476 } },
      { name: 'San Antonio', coordinates: { lat: 14.3550, lng: 121.0500 } }
    ],
    'Antipolo': [
      { name: 'Sumulong Highway', coordinates: { lat: 14.5858, lng: 121.1761 } },
      { name: 'Marcos Highway', coordinates: { lat: 14.5900, lng: 121.1200 } },
      { name: 'Circumferential Road', coordinates: { lat: 14.5800, lng: 121.1700 } }
    ]
  }
};

const seedLocations = async () => {
  try {
    await connectDB();
    
    // Clear existing locations
    await Location.deleteMany({});
    console.log('Cleared existing locations');

    const provinceMap = {};
    const cityMap = {};

    // Seed provinces
    for (const province of locationData.provinces) {
      const newProvince = await Location.create({
        name: province.name,
        type: 'province',
        psgcCode: province.psgcCode,
        coordinates: {
          type: 'Point',
          coordinates: [province.coordinates.lng, province.coordinates.lat]
        }
      });
      provinceMap[province.name] = newProvince._id;
      console.log(`Created province: ${province.name}`);
    }

    // Seed cities
    for (const [provinceName, cities] of Object.entries(locationData.cities)) {
      const provinceId = provinceMap[provinceName];
      if (!provinceId) {
        console.log(`Province not found: ${provinceName}`);
        continue;
      }

      for (const city of cities) {
        const newCity = await Location.create({
          name: city.name,
          type: 'city',
          parentId: provinceId,
          psgcCode: city.psgcCode,
          coordinates: {
            type: 'Point',
            coordinates: [city.coordinates.lng, city.coordinates.lat]
          }
        });
        cityMap[city.name] = newCity._id;
        console.log(`Created city: ${city.name} in ${provinceName}`);
      }
    }

    // Seed streets
    for (const [cityName, streets] of Object.entries(locationData.streets)) {
      const cityId = cityMap[cityName];
      if (!cityId) {
        console.log(`City not found: ${cityName}`);
        continue;
      }

      for (const street of streets) {
        await Location.create({
          name: street.name,
          type: 'street',
          parentId: cityId,
          coordinates: {
            type: 'Point',
            coordinates: [street.coordinates.lng, street.coordinates.lat]
          }
        });
        console.log(`Created street: ${street.name} in ${cityName}`);
      }
    }

    const counts = {
      provinces: await Location.countDocuments({ type: 'province' }),
      cities: await Location.countDocuments({ type: 'city' }),
      streets: await Location.countDocuments({ type: 'street' })
    };

    console.log('\n=== Seeding Complete ===');
    console.log(`Provinces: ${counts.provinces}`);
    console.log(`Cities: ${counts.cities}`);
    console.log(`Streets: ${counts.streets}`);
    console.log(`Total: ${counts.provinces + counts.cities + counts.streets}`);

    process.exit(0);
  } catch (error) {
    console.error('Error seeding locations:', error);
    process.exit(1);
  }
};

seedLocations();
