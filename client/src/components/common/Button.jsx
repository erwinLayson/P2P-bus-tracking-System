import { motion } from 'framer-motion';
import { ArrowPathIcon } from '@heroicons/react/24/outline';

const Button = ({
  children,
  onClick,
  type = 'button',
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  fullWidth = false,
  icon: Icon,
  iconPosition = 'left',
  className = ''
}) => {
  const baseClasses = `
    inline-flex items-center justify-center gap-2 font-medium rounded-full
    transition-all duration-200 ease-out
    focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-[var(--bg-primary)]
    disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none
  `;

  const variantClasses = {
    primary: `
      bg-brand-600 text-white 
      hover:bg-brand-700 hover:shadow-lg hover:shadow-brand-500/25
      active:bg-brand-800 active:scale-[0.98]
      focus:ring-brand-500
    `,
    secondary: `
      bg-[var(--surface-card)] text-[var(--text-primary)] border border-[var(--border-secondary)]
      hover:bg-[var(--surface-hover)] hover:border-[var(--border-focus)]
      active:bg-[var(--surface-active)] active:scale-[0.98]
      focus:ring-brand-500
    `,
    success: `
      bg-success-600 text-white
      hover:bg-success-700 hover:shadow-lg hover:shadow-success-500/25
      active:bg-success-700 active:scale-[0.98]
      focus:ring-success-500
    `,
    danger: `
      bg-danger-600 text-white
      hover:bg-danger-700 hover:shadow-lg hover:shadow-danger-500/25
      active:bg-danger-700 active:scale-[0.98]
      focus:ring-danger-500
    `,
    outline: `
      border-2 border-brand-500 text-brand-500 bg-transparent
      hover:bg-brand-500/10 hover:border-brand-400
      active:bg-brand-500/20 active:scale-[0.98]
      focus:ring-brand-500
    `,
    ghost: `
      text-[var(--text-secondary)] bg-transparent
      hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]
      active:bg-[var(--surface-active)] active:scale-[0.98]
      focus:ring-brand-500
    `
  };

  const sizeClasses = {
    xs: 'px-3 py-1.5 text-xs',
    sm: 'px-4 py-2 text-sm',
    md: 'px-5 py-2.5 text-sm',
    lg: 'px-6 py-3 text-base',
    xl: 'px-8 py-4 text-lg'
  };

  const iconSizes = {
    xs: 'w-3.5 h-3.5',
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-5 h-5',
    xl: 'w-6 h-6'
  };

  const isDisabled = disabled || loading;

  return (
    <motion.button
      type={type}
      onClick={onClick}
      disabled={isDisabled}
      whileTap={!isDisabled ? { scale: 0.98 } : {}}
      className={`
        ${baseClasses}
        ${variantClasses[variant]}
        ${sizeClasses[size]}
        ${fullWidth ? 'w-full' : ''}
        ${className}
      `}
    >
      {loading ? (
        <ArrowPathIcon className={`${iconSizes[size]} animate-spin`} />
      ) : (
        Icon && iconPosition === 'left' && <Icon className={iconSizes[size]} />
      )}
      {children}
      {!loading && Icon && iconPosition === 'right' && <Icon className={iconSizes[size]} />}
    </motion.button>
  );
};

export default Button;
