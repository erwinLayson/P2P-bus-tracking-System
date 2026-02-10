import { motion } from 'framer-motion';

const Card = ({ 
  children, 
  variant = 'default', 
  className = '', 
  onClick,
  padding = 'default',
  animate = false,
  hover = false
}) => {
  const baseClasses = `
    rounded-2xl transition-all duration-200
    bg-[var(--surface-card)] border border-[var(--border-primary)]
  `;

  const variants = {
    default: '',
    elevated: 'shadow-lg dark:shadow-black/40',
    interactive: 'cursor-pointer',
    flat: 'border-none bg-transparent'
  };

  const paddingClasses = {
    none: '',
    sm: 'p-4',
    default: 'p-6',
    lg: 'p-8'
  };

  const hoverClasses = hover ? `
    hover:border-[var(--border-secondary)] 
    hover:shadow-xl hover:shadow-black/10
    dark:hover:shadow-black/40
    hover:-translate-y-0.5
  ` : '';

  const Component = animate ? motion.div : 'div';
  
  const motionProps = animate ? {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.3 }
  } : {};

  return (
    <Component
      className={`${baseClasses} ${variants[variant]} ${paddingClasses[padding]} ${hoverClasses} ${className}`}
      onClick={onClick}
      {...motionProps}
    >
      {children}
    </Component>
  );
};

export default Card;
