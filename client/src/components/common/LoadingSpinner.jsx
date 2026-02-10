import { motion } from 'framer-motion';

const LoadingSpinner = ({ size = 'md', text = '', overlay = false }) => {
  const sizeClasses = {
    sm: 'w-4 h-4 border-2',
    md: 'w-8 h-8 border-3',
    lg: 'w-12 h-12 border-4',
    xl: 'w-16 h-16 border-4'
  };

  const spinner = (
    <motion.div 
      className="flex flex-col items-center justify-center gap-3"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <div
        className={`
          ${sizeClasses[size]} 
          border-[var(--border-secondary)] 
          border-t-brand-500 
          rounded-full animate-spin
        `}
      />
      {text && (
        <p className="text-[var(--text-secondary)] text-sm font-medium">{text}</p>
      )}
    </motion.div>
  );

  if (overlay) {
    return (
      <div className="absolute inset-0 flex items-center justify-center bg-[var(--bg-overlay)] backdrop-blur-sm z-50 rounded-2xl">
        {spinner}
      </div>
    );
  }

  return spinner;
};

export default LoadingSpinner;
