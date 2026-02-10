import { motion } from 'framer-motion';

const Badge = ({ 
  children, 
  variant = 'info', 
  pulse = false, 
  size = 'md',
  dot = false,
  icon: Icon,
  className = '' 
}) => {
  const variants = {
    success: 'bg-success-500/15 text-success-600 dark:text-success-500 border border-success-500/20',
    warning: 'bg-warning-500/15 text-warning-600 dark:text-warning-500 border border-warning-500/20',
    error: 'bg-danger-500/15 text-danger-600 dark:text-danger-500 border border-danger-500/20',
    info: 'bg-brand-500/15 text-brand-600 dark:text-brand-400 border border-brand-500/20',
    neutral: 'bg-[var(--surface-hover)] text-[var(--text-secondary)] border border-[var(--border-primary)]'
  };

  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-2.5 py-1 text-xs',
    lg: 'px-3 py-1.5 text-sm'
  };

  const dotColors = {
    success: 'bg-success-500',
    warning: 'bg-warning-500',
    error: 'bg-danger-500',
    info: 'bg-brand-500',
    neutral: 'bg-[var(--text-muted)]'
  };

  return (
    <motion.span 
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className={`
        inline-flex items-center gap-1.5 rounded-full font-medium
        ${sizeClasses[size]}
        ${variants[variant]}
        ${pulse ? 'animate-badge-pulse' : ''}
        ${className}
      `}
    >
      {dot && (
        <span className={`w-1.5 h-1.5 rounded-full ${dotColors[variant]} ${pulse ? 'animate-pulse' : ''}`} />
      )}
      {Icon && <Icon className="w-3.5 h-3.5" />}
      {children}
    </motion.span>
  );
};

export default Badge;
