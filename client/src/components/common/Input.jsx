import { forwardRef } from 'react';
import { ExclamationCircleIcon } from '@heroicons/react/24/outline';

const Input = forwardRef(({
  label,
  type = 'text',
  placeholder,
  value,
  onChange,
  onBlur,
  name,
  id,
  error,
  helperText,
  disabled = false,
  required = false,
  icon: Icon,
  iconPosition = 'left',
  className = '',
  inputClassName = '',
  ...props
}, ref) => {
  const inputId = id || name;

  const baseInputClasses = `
    w-full rounded-xl px-4 py-3 text-sm
    bg-[var(--surface-input)] 
    border border-[var(--border-primary)]
    text-[var(--text-primary)]
    placeholder:text-[var(--text-muted)]
    transition-all duration-200
    focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500
    disabled:opacity-50 disabled:cursor-not-allowed
  `;

  const errorClasses = error ? `
    border-danger-500 
    focus:ring-danger-500/50 focus:border-danger-500
  ` : '';

  const iconClasses = Icon ? (iconPosition === 'left' ? 'pl-11' : 'pr-11') : '';

  return (
    <div className={`space-y-1.5 ${className}`}>
      {label && (
        <label 
          htmlFor={inputId} 
          className="block text-sm font-medium text-[var(--text-primary)]"
        >
          {label}
          {required && <span className="text-danger-500 ml-1">*</span>}
        </label>
      )}
      
      <div className="relative">
        {Icon && iconPosition === 'left' && (
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--text-muted)]">
            <Icon className="w-5 h-5" />
          </div>
        )}
        
        <input
          ref={ref}
          type={type}
          id={inputId}
          name={name}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          placeholder={placeholder}
          disabled={disabled}
          required={required}
          className={`${baseInputClasses} ${errorClasses} ${iconClasses} ${inputClassName}`}
          {...props}
        />
        
        {Icon && iconPosition === 'right' && !error && (
          <div className="absolute right-4 top-1/2 -translate-y-1/2 text-[var(--text-muted)]">
            <Icon className="w-5 h-5" />
          </div>
        )}
        
        {error && (
          <div className="absolute right-4 top-1/2 -translate-y-1/2 text-danger-500">
            <ExclamationCircleIcon className="w-5 h-5" />
          </div>
        )}
      </div>
      
      {(error || helperText) && (
        <p className={`text-xs ${error ? 'text-danger-500' : 'text-[var(--text-muted)]'}`}>
          {error || helperText}
        </p>
      )}
    </div>
  );
});

Input.displayName = 'Input';

export default Input;
