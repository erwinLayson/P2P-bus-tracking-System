import { motion } from 'framer-motion';
import { MapPinIcon, ChevronRightIcon } from '@heroicons/react/24/outline';
import { formatDistance } from '../../utils/formatters';

const RouteList = ({ 
  routes = [], 
  selectedRouteId = null,
  onSelectRoute,
  loading = false 
}) => {
  if (loading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map(i => (
          <div key={i} className="bg-[var(--surface-hover)] rounded-xl p-4 animate-pulse">
            <div className="h-5 bg-[var(--border-primary)] rounded-full w-3/4 mb-2"></div>
            <div className="h-4 bg-[var(--border-primary)] rounded-full w-1/2"></div>
          </div>
        ))}
      </div>
    );
  }

  if (routes.length === 0) {
    return (
      <div className="text-center py-8 px-4">
        <MapPinIcon className="w-10 h-10 text-[var(--text-muted)] mx-auto mb-2" />
        <p className="text-[var(--text-secondary)]">No routes available</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {routes.map((route, index) => {
        const isSelected = selectedRouteId === route._id;
        
        return (
          <motion.div
            key={route._id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            onClick={() => onSelectRoute?.(route)}
            className={`
              cursor-pointer rounded-xl p-4 transition-all duration-200
              group
              ${isSelected 
                ? 'bg-brand-600 shadow-lg shadow-brand-500/25' 
                : 'bg-[var(--surface-hover)] hover:bg-[var(--surface-active)]'
              }
            `}
          >
            <div className="flex items-start justify-between">
              <div className="flex-1 min-w-0">
                <h3 className={`font-semibold truncate ${isSelected ? 'text-white' : 'text-[var(--text-primary)]'}`}>
                  {route.name}
                </h3>
                {route.description && (
                  <p className={`text-sm mt-1 truncate ${isSelected ? 'text-white/70' : 'text-[var(--text-secondary)]'}`}>
                    {route.description}
                  </p>
                )}
                
                <div className={`flex items-center gap-3 mt-2 text-xs ${isSelected ? 'text-white/60' : 'text-[var(--text-muted)]'}`}>
                  {route.stations && (
                    <span className="flex items-center gap-1">
                      <MapPinIcon className="w-3.5 h-3.5" />
                      {route.stations.length} stops
                    </span>
                  )}
                  {route.totalDistance > 0 && (
                    <span>• {formatDistance(route.totalDistance)}</span>
                  )}
                </div>
              </div>
              
              <ChevronRightIcon className={`
                w-5 h-5 flex-shrink-0 ml-2 transition-transform
                ${isSelected ? 'text-white/70' : 'text-[var(--text-muted)] group-hover:translate-x-0.5'}
              `} />
            </div>
          </motion.div>
        );
      })}
    </div>
  );
};

export default RouteList;
