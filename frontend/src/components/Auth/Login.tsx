import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Button, Input, Card } from '../ui';
import { User, Mail, Lock, Sparkles, ArrowRight } from 'lucide-react';

const Login: React.FC = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    // Clear error when user starts typing
    if (error) setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await login(formData.email, formData.password);
      
      // Get user from localStorage after successful login
      const storedUser = localStorage.getItem('user');
      if (storedUser) {
        const userData = JSON.parse(storedUser);
        const dashboardPath = userData.user_type === 'tutor' 
          ? '/tutor/dashboard' 
          : '/student/vault';
        navigate(dashboardPath);
      }
    } catch (err: any) {
      console.log('Login error:', err);
      
      setError(
        err.response?.data?.error || 
        err.response?.data?.message || 
        'Login failed. Please check your credentials.'
      );
    } finally {
      setLoading(false);
    }
  };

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
          {/* Main Card */}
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
                Welcome Back
              </h1>
              <p className="text-gray-600">
                Sign in to continue your learning journey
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
                  label="Email"
                  name="email"
                  type="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  leftIcon={<Mail className="w-5 h-5" />}
                  placeholder="Enter your email"
                  error={error && !formData.email ? 'Email is required' : ''}
                />
              </div>

              <div className="animate-fade-in-up delay-200">
                <Input
                  label="Password"
                  name="password"
                  type="password"
                  required
                  value={formData.password}
                  onChange={handleChange}
                  leftIcon={<Lock className="w-5 h-5" />}
                  placeholder="Enter your password"
                  showPasswordToggle
                  error={error && !formData.password ? 'Password is required' : ''}
                />
              </div>

              <div className="flex items-center justify-between text-sm animate-fade-in-up delay-300">
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    className="w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500 focus:ring-2"
                  />
                  <span className="text-gray-600">Remember me</span>
                </label>
                <Link
                  to="/forgot-password"
                  className="text-primary-600 hover:text-primary-700 font-medium transition-colors duration-200"
                >
                  Forgot password?
                </Link>
              </div>

              <div className="animate-fade-in-up delay-400">
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  fullWidth
                  loading={loading}
                  gradient
                  icon={<ArrowRight className="w-5 h-5" />}
                  iconPosition="right"
                  className="shadow-lg hover:shadow-xl"
                >
                  {loading ? 'Signing In...' : 'Sign In'}
                </Button>
              </div>
            </form>

            {/* Divider */}
            <div className="my-8 animate-fade-in-up delay-500">
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-200"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-4 bg-white text-gray-500">New to Epistemy?</span>
                </div>
              </div>
            </div>

            {/* Sign Up Link */}
            <div className="text-center animate-fade-in-up delay-600">
              <p className="text-gray-600 mb-4">
                Create an account to get started
              </p>
              <Link to="/register">
                <Button
                  variant="secondary"
                  size="lg"
                  fullWidth
                  className="shadow-sm hover:shadow-md"
                >
                  Create Account
                </Button>
              </Link>
            </div>
          </Card>

          {/* Feature Highlights */}
          <div className="mt-8 grid grid-cols-3 gap-4 animate-fade-in-up delay-700">
            {[
              { icon: "🤖", text: "AI Analysis" },
              { icon: "📊", text: "Progress Tracking" },
              { icon: "🎯", text: "Smart Quizzes" }
            ].map((feature, index) => (
              <Card
                key={index}
                variant="glass"
                padding="sm"
                className="text-center hover:scale-105 transition-transform duration-200"
              >
                <div className="text-2xl mb-2">{feature.icon}</div>
                <p className="text-xs text-gray-600 font-medium">{feature.text}</p>
              </Card>
            ))}
          </div>


          {/* Security Badge */}
          <div className="mt-6 text-center animate-fade-in-up delay-900">
            <div className="inline-flex items-center space-x-2 px-4 py-2 bg-success-50 border border-success-200 rounded-full text-success-700 text-sm">
              <div className="w-2 h-2 bg-success-400 rounded-full animate-pulse"></div>
              <span>Secured with enterprise-grade encryption</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login; 