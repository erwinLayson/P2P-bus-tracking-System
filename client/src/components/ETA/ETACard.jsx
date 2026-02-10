import { motion } from 'framer-motion';
import { formatETA, formatDistance } from '../../utils/formatters';

// Custom Bus Icon
const BusIcon = ({ className }) => (
  <svg 
    className={className} 
    viewBox="0 0 24 24" 
    fill="currentColor"
  >
    <path d="M4 6a2 2 0 012-2h12a2 2 0 012 2v10a2 2 0 01-2 2H6a2 2 0 01-2-2V6z" fillOpacity="0.2" stroke="currentColor" strokeWidth="1.5" fill="none" />
    <path d="M4 10h16M8 20v-2M16 20v-2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" fill="none" />
    <circle cx="7.5" cy="14.5" r="1.5" fill="currentColor" />
    <circle cx="16.5" cy="14.5" r="1.5" fill="currentColor" />
  </svg>
);

const ETACard = ({
  bus,
  station = null,
  compact = false
}) => {
  const { plateNumber, busName, etaMinutes, distanceKm, currentSpeed } = bus;

  if (compact) {
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex items-center justify-between p-4 bg-[var(--surface-card)] rounded-xl border border-[var(--border-primary)]"
      >
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-brand-500/20 flex items-center justify-center">
            <BusIcon className="w-5 h-5 text-brand-500" />
          </div>
          <span className="text-[var(--text-primary)] font-medium">{busName || plateNumber}</span>
        </div>
        <div className="text-right">
          <span className="text-brand-500 font-bold">{formatETA(etaMinutes)}</span>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.01 }}
      className="bg-[var(--surface-card)] rounded-xl p-5 border border-[var(--border-primary)] transition-all duration-200 hover:border-[var(--border-secondary)] hover:shadow-lg"
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-brand-500/20 rounded-xl flex items-center justify-center">
            <BusIcon className="w-7 h-7 text-brand-500" />
          </div>
          <div>
            <h3 className="text-[var(--text-primary)] font-semibold">{busName || 'Bus'}</h3>
            <p className="text-[var(--text-muted)] text-sm">{plateNumber}</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-2xl font-bold text-brand-500">{formatETA(etaMinutes)}</p>
          <p className="text-[var(--text-muted)] text-sm">{formatDistance(distanceKm)} away</p>
        </div>
      </div>

      {station && (
        <div className="mt-4 pt-4 border-t border-[var(--border-primary)]">
          <p className="text-[var(--text-secondary)] text-sm">
            Arriving at <span className="text-[var(--text-primary)] font-medium">{station.name}</span>
          </p>
        </div>
      )}

      {currentSpeed > 0 && (
        <div className="mt-3 flex items-center gap-2 text-sm">
          <span className="w-2 h-2 rounded-full bg-success-500 animate-pulse"></span>
          <span className="text-[var(--text-secondary)]">Moving at {Math.round(currentSpeed)} km/h</span>
        </div>
      )}
    </motion.div>
  );
};

export default ETACard;
