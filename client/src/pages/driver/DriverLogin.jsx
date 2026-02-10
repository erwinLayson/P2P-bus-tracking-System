import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LoginForm } from '../../components';
import { useDriverAuth } from '../../hooks';

const DriverLogin = () => {
  const navigate = useNavigate();
  const { login, loading, error, isAuthenticated } = useDriverAuth();

  // Redirect if already authenticated
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/driver/dashboard');
    }
  }, [isAuthenticated, navigate]);

  const handleLogin = async (email, password) => {
    const result = await login(email, password);
    if (result.success) {
      navigate('/driver/dashboard');
    }
  };

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center p-4">
      {/* Background Pattern */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.5 }}
          className="absolute top-1/4 -left-32 w-64 h-64 bg-brand-500/10 rounded-full blur-3xl"
        />
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.5 }}
          transition={{ delay: 0.2 }}
          className="absolute bottom-1/4 -right-32 w-64 h-64 bg-brand-600/10 rounded-full blur-3xl"
        />
      </div>
      
      <LoginForm
        onLogin={handleLogin}
        loading={loading}
        error={error}
      />
    </div>
  );
};

export default DriverLogin;
