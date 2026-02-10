import { motion } from 'framer-motion';
import { SunIcon, MoonIcon } from '@heroicons/react/24/outline';
import { useTheme } from '../../context';

const ThemeToggle = ({ size = 'md', showLabel = false, className = '' }) => {
  const { theme, toggleTheme, isDark } = useTheme();

  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-12 h-12'
  };

  const iconSizes = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6'
  };

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <motion.button
        onClick={toggleTheme}
        whileTap={{ scale: 0.9 }}
        className={`
          ${sizeClasses[size]}
          flex items-center justify-center
          rounded-full
          bg-[var(--surface-hover)]
          border border-[var(--border-primary)]
          text-[var(--text-secondary)]
          hover:text-[var(--text-primary)]
          hover:border-[var(--border-secondary)]
          transition-all duration-200
        `}
        aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      >
        <motion.div
          initial={false}
          animate={{ rotate: isDark ? 180 : 0 }}
          transition={{ duration: 0.3 }}
        >
          {isDark ? (
            <SunIcon className={iconSizes[size]} />
          ) : (
            <MoonIcon className={iconSizes[size]} />
          )}
        </motion.div>
      </motion.button>
      
      {showLabel && (
        <span className="text-sm text-[var(--text-secondary)] capitalize">
          {theme} mode
        </span>
      )}
    </div>
  );
};

export default ThemeToggle;
