import React, { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { authAPI } from '../../services/api';
import { Button, Input, Card } from '../ui';
import { Lock, ArrowLeft, Sparkles, CheckCircle } from 'lucide-react';

const ResetPassword: React.FC = () => {
  const { uidb64, token } = useParams<{ uidb64: string; token: string }>();
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    password: '',
    password_confirm: '',
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    // Validate that we have the required parameters
    if (!uidb64 || !token) {
      setError('Invalid reset link. Please request a new password reset.');
    }
  }, [uidb64, token]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
    
    // Clear specific field error when user starts typing
    if (errors[name]) {
      setErrors({ ...errors, [name]: '' });
    }
    if (error) setError('');
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters';
    }
    
    if (!formData.password_confirm) {
      newErrors.password_confirm = 'Please confirm your password';
    } else if (formData.password !== formData.password_confirm) {
      newErrors.password_confirm = 'Passwords do not match';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm() || !uidb64 || !token) {
      return;
    }

    setLoading(true);
    setError('');
    
    try {
      await authAPI.resetPassword(uidb64, token, formData.password, formData.password_confirm);
      setSuccess(true);
      
      // Redirect to login after 3 seconds
      setTimeout(() => {
        navigate('/login');
      }, 3000);
    } catch (err: any) {
      console.error('Reset password error:', err);
      setError(
        err.response?.data?.error || 
        err.response?.data?.password?.[0] || 
        'Failed to reset password. Please try again or request a new reset link.'
      );
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-primary-50/30 relative overflow-hidden">
        {/* Animated Background */}
        <div className="absolute inset-0 bg-mesh opacity-20"></div>
        <div className="absolute inset-0">
          <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-gradient-to-r from-primary-400/20 to-secondary-400/20 rounded-full blur-3xl animate-float"></div>
          <div className="absolute bottom-1/4 left-1/4 w-96 h-96 bg-gradient-to-r from-accent-400/20 to-primary-400/20 rounded-full blur-3xl animate-float delay-1000"></div>
        </div>

        <div className="relative z-10 flex items-center justify-center min-h-screen px-4 py-12">
          <div className="max-w-md w-full">
            <Card
              variant="glass"
              padding="xl"
              className="backdrop-blur-xl shadow-2xl animate-fade-in-up text-center"
            >
              {/* Success Icon */}
              <div className="w-20 h-20 bg-gradient-to-br from-success-500 to-emerald-600 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                <CheckCircle className="w-10 h-10 text-white" />
              </div>

              <h1 className="text-3xl font-display font-bold text-gray-900 mb-4">
                Password Reset Successful!
              </h1>
              
              <p className="text-gray-600 mb-8">
                Your password has been successfully reset. You can now login with your new password.
              </p>

              <div className="space-y-4">
                <Link to="/login">
                  <Button
                    variant="primary"
                    size="lg"
                    fullWidth
                    gradient
                    icon={<ArrowLeft className="w-5 h-5" />}
                  >
                    Go to Login
                  </Button>
                </Link>
              </div>
              
              <p className="text-sm text-gray-500 mt-4">
                Redirecting to login in 3 seconds...
              </p>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-primary-50/30 relative overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 bg-mesh opacity-20"></div>
      <div className="absolute inset-0">
        <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-gradient-to-r from-primary-400/20 to-secondary-400/20 rounded-full blur-3xl animate-float"></div>
        <div className="absolute bottom-1/4 left-1/4 w-96 h-96 bg-gradient-to-r from-accent-400/20 to-primary-400/20 rounded-full blur-3xl animate-float delay-1000"></div>
      </div>

      <div className="relative z-10 flex items-center justify-center min-h-screen px-4 py-12">
        <div className="max-w-md w-full">
          <Card
            variant="glass"
            padding="xl"
            className="backdrop-blur-xl shadow-2xl animate-fade-in-up"
          >
            {/* Logo & Header */}
            <div className="text-center mb-8">
              <div className="w-20 h-20 bg-gradient-to-br from-primary-500 to-secondary-600 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-lg animate-pulse-gentle">
                <Sparkles className="w-10 h-10 text-white" />
              </div>
              <h1 className="text-3xl font-display font-bold text-gray-900 mb-2">
                Reset Your Password
              </h1>
              <p className="text-gray-600">
                Enter your new password below
              </p>
            </div>

            {/* Error Message */}
            {error && (
              <div className="mb-6 p-4 bg-error-50 border border-error-200 rounded-xl text-error-700 text-sm animate-fade-in-up">
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-error-500 rounded-full"></div>
                  <span>{error}</span>
                </div>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="animate-fade-in-up delay-100">
                <Input
                  label="New Password"
                  name="password"
                  type="password"
                  required
                  value={formData.password}
                  onChange={handleChange}
                  leftIcon={<Lock className="w-5 h-5" />}
                  placeholder="Enter your new password"
                  showPasswordToggle
                  error={errors.password}
                />
              </div>

              <div className="animate-fade-in-up delay-200">
                <Input
                  label="Confirm New Password"
                  name="password_confirm"
                  type="password"
                  required
                  value={formData.password_confirm}
                  onChange={handleChange}
                  leftIcon={<Lock className="w-5 h-5" />}
                  placeholder="Confirm your new password"
                  showPasswordToggle
                  error={errors.password_confirm}
                />
              </div>

              <div className="animate-fade-in-up delay-300">
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  fullWidth
                  loading={loading}
                  gradient
                  disabled={!uidb64 || !token}
                  className="shadow-lg hover:shadow-xl"
                >
                  {loading ? 'Resetting Password...' : 'Reset Password'}
                </Button>
              </div>
            </form>

            {/* Back to Login */}
            <div className="mt-8 text-center animate-fade-in-up delay-400">
              <Link
                to="/login"
                className="inline-flex items-center space-x-2 text-primary-600 hover:text-primary-700 font-medium transition-colors duration-200"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to Login</span>
              </Link>
            </div>
          </Card>

          {/* Security Note */}
          <div className="mt-8 text-center animate-fade-in-up delay-500">
            <div className="inline-flex items-center space-x-2 px-4 py-2 bg-info-50 border border-info-200 rounded-full text-info-700 text-sm">
              <div className="w-2 h-2 bg-info-400 rounded-full"></div>
              <span>Your new password must be at least 8 characters long</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResetPassword; 