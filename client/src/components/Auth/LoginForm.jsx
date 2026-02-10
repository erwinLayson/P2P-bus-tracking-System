import { useState } from 'react';
import { motion } from 'framer-motion';
import { EnvelopeIcon, LockClosedIcon, ExclamationCircleIcon } from '@heroicons/react/24/outline';
import { Button, Input, Card } from '../common';

// Custom Bus Icon
const BusIcon = ({ className }) => (
  <svg 
    className={className} 
    viewBox="0 0 24 24" 
    fill="currentColor"
  >
    <path d="M4 6a2 2 0 012-2h12a2 2 0 012 2v10a2 2 0 01-2 2H6a2 2 0 01-2-2V6z" />
    <path d="M4 10h16" stroke="white" strokeWidth="1.5" />
    <path d="M8 20v-2M16 20v-2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    <circle cx="7.5" cy="14.5" r="1.5" fill="white" />
    <circle cx="16.5" cy="14.5" r="1.5" fill="white" />
  </svg>
);

const LoginForm = ({ 
  onLogin, 
  loading = false, 
  error = null,
  title = "Driver Login",
  subtitle = "Sign in to start driving"
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [formError, setFormError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!email || !password) {
      setFormError('Email and password are required');
      return;
    }

    await onLogin(email, password);
  };

  const displayError = error || formError;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="w-full max-w-md"
    >
      <Card padding="lg" className="shadow-2xl">
        {/* Header */}
        <div className="text-center mb-8">
          <motion.div 
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.1 }}
            className="w-16 h-16 bg-brand-600 rounded-2xl flex items-center justify-center mx-auto mb-4"
          >
            <BusIcon className="w-9 h-9 text-white" />
          </motion.div>
          <h2 className="text-2xl font-bold text-[var(--text-primary)]">{title}</h2>
          <p className="text-[var(--text-secondary)] mt-1">{subtitle}</p>
        </div>

        {/* Error Message */}
        {displayError && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="mb-6 p-4 bg-danger-500/10 border border-danger-500/20 rounded-xl flex items-start gap-3"
          >
            <ExclamationCircleIcon className="w-5 h-5 text-danger-500 flex-shrink-0 mt-0.5" />
            <p className="text-danger-500 text-sm">{displayError}</p>
          </motion.div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          <Input
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="driver@example.com"
            icon={EnvelopeIcon}
            autoComplete="email"
          />

          <Input
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            icon={LockClosedIcon}
            autoComplete="current-password"
          />

          <div className="pt-2">
            <Button
              type="submit"
              loading={loading}
              fullWidth
              size="lg"
            >
              Sign In
            </Button>
          </div>
        </form>

        {/* Footer */}
        <div className="mt-6 text-center">
          <p className="text-[var(--text-muted)] text-sm">
            Contact your administrator to get driver credentials
          </p>
        </div>
      </Card>
    </motion.div>
  );
};

export default LoginForm;
