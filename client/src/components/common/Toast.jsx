import { motion, AnimatePresence } from 'framer-motion';
import { 
  CheckCircleIcon, 
  XCircleIcon, 
  ExclamationTriangleIcon, 
  InformationCircleIcon,
  XMarkIcon 
} from '@heroicons/react/24/outline';

const Toast = ({ 
  id,
  type = 'info', 
  title, 
  message, 
  onClose,
  action
}) => {
  const types = {
    success: {
      icon: CheckCircleIcon,
      iconClass: 'text-success-500',
      bgClass: 'bg-success-500/10 border-success-500/20'
    },
    error: {
      icon: XCircleIcon,
      iconClass: 'text-danger-500',
      bgClass: 'bg-danger-500/10 border-danger-500/20'
    },
    warning: {
      icon: ExclamationTriangleIcon,
      iconClass: 'text-warning-500',
      bgClass: 'bg-warning-500/10 border-warning-500/20'
    },
    info: {
      icon: InformationCircleIcon,
      iconClass: 'text-brand-500',
      bgClass: 'bg-brand-500/10 border-brand-500/20'
    }
  };

  const { icon: Icon, iconClass, bgClass } = types[type];

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 50, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 20, scale: 0.9 }}
      transition={{ duration: 0.2 }}
      className={`
        flex items-start gap-3 p-4 pr-10
        bg-[var(--surface-card)] 
        border border-[var(--border-primary)]
        rounded-xl shadow-lg
        min-w-[320px] max-w-[420px]
        relative
      `}
    >
      <div className={`flex-shrink-0 p-1 rounded-lg ${bgClass}`}>
        <Icon className={`w-5 h-5 ${iconClass}`} />
      </div>
      
      <div className="flex-1 min-w-0">
        {title && (
          <p className="text-sm font-semibold text-[var(--text-primary)]">
            {title}
          </p>
        )}
        {message && (
          <p className="text-sm text-[var(--text-secondary)] mt-0.5">
            {message}
          </p>
        )}
        {action && (
          <button
            onClick={action.onClick}
            className="mt-2 text-sm font-medium text-brand-500 hover:text-brand-400 transition-colors"
          >
            {action.label}
          </button>
        )}
      </div>

      <button
        onClick={() => onClose(id)}
        className="
          absolute top-3 right-3
          p-1 rounded-full
          text-[var(--text-muted)] hover:text-[var(--text-primary)]
          hover:bg-[var(--surface-hover)]
          transition-colors
        "
      >
        <XMarkIcon className="w-4 h-4" />
      </button>
    </motion.div>
  );
};

// Toast Container component
export const ToastContainer = ({ toasts, removeToast }) => {
  return (
    <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2">
      <AnimatePresence mode="popLayout">
        {toasts.map((toast) => (
          <Toast key={toast.id} {...toast} onClose={removeToast} />
        ))}
      </AnimatePresence>
    </div>
  );
};

export default Toast;
