import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { Button, Input, Card, StaggerContainer, StaggerItem, HoverScale } from '../ui';
import { User, Mail, Lock, Sparkles, ArrowRight, GraduationCap, BookOpen, CheckCircle } from 'lucide-react';

const Register: React.FC = () => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    password_confirm: '',
    first_name: '',
    last_name: '',
    user_type: 'student' as 'tutor' | 'student',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);
  
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
    // Clear specific field error when user starts typing
    if (errors[name]) {
      setErrors({ ...errors, [name]: '' });
    }
  };

  const validateStep1 = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.user_type) {
      newErrors.user_type = 'Please select your role';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep2 = () => {
    const newErrors: Record<string, string> = {};
    
    if (!formData.first_name.trim()) {
      newErrors.first_name = 'First name is required';
    }
    if (!formData.last_name.trim()) {
      newErrors.last_name = 'Last name is required';
    }
    if (!formData.username.trim()) {
      newErrors.username = 'Username is required';
    } else if (formData.username.length < 3) {
      newErrors.username = 'Username must be at least 3 characters';
    }
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep3 = () => {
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

  const handleNext = () => {
    if (step === 1 && validateStep1()) {
      setStep(2);
    } else if (step === 2 && validateStep2()) {
      setStep(3);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateStep3()) {
      return;
    }

    setLoading(true);

    try {
      await register(formData);
      navigate('/dashboard');
    } catch (err: any) {
      setErrors({ general: err.message || 'Registration failed. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  const userTypes = [
    {
      type: 'student' as const,
      icon: BookOpen,
      title: 'Student',
      description: 'Learn and grow with AI-powered insights',
      color: 'primary',
      gradient: 'from-primary-500 to-accent-500'
    },
    {
      type: 'tutor' as const,
      icon: GraduationCap,
      title: 'Tutor',
      description: 'Teach and inspire with advanced analytics',
      color: 'secondary',
      gradient: 'from-secondary-500 to-primary-500'
    }
  ];

  const renderStep1 = () => (
    <StaggerContainer className="space-y-6">
      <StaggerItem>
        <div className="text-center mb-8">
          <h2 className="text-2xl font-display font-bold text-gray-900 mb-2">
            Choose Your Role
          </h2>
          <p className="text-gray-600">
            Select how you'll be using Epistemy Sessions
          </p>
        </div>
      </StaggerItem>

      <StaggerItem>
        <div className="grid grid-cols-1 gap-4">
          {userTypes.map((userType) => (
            <HoverScale key={userType.type} scale={1.02}>
              <button
                type="button"
                onClick={() => setFormData({ ...formData, user_type: userType.type })}
                                 className={`p-6 rounded-2xl border-2 transition-all duration-300 text-left w-full ${
                   formData.user_type === userType.type
                     ? userType.type === 'student' 
                       ? 'border-primary-500 bg-primary-50 shadow-lg'
                       : 'border-secondary-500 bg-secondary-50 shadow-lg'
                     : 'border-gray-200 bg-white hover:border-gray-300 hover:shadow-md'
                 }`}
              >
                <div className="flex items-center space-x-4">
                  <div className={`w-12 h-12 bg-gradient-to-r ${userType.gradient} rounded-xl flex items-center justify-center shadow-lg`}>
                    <userType.icon className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <div className="font-semibold text-gray-900 text-lg">{userType.title}</div>
                    <div className="text-sm text-gray-600 mt-1">{userType.description}</div>
                  </div>
                  {formData.user_type === userType.type && (
                    <CheckCircle className="w-6 h-6 text-success-500" />
                  )}
                </div>
              </button>
            </HoverScale>
          ))}
        </div>
      </StaggerItem>

      {errors.user_type && (
        <StaggerItem>
          <div className="text-error-600 text-sm">{errors.user_type}</div>
        </StaggerItem>
      )}

      <StaggerItem>
        <Button
          onClick={handleNext}
          variant="primary"
          size="lg"
          fullWidth
          gradient
          icon={<ArrowRight className="w-5 h-5" />}
          iconPosition="right"
          disabled={!formData.user_type}
          className="shadow-lg hover:shadow-xl"
        >
          Continue
        </Button>
      </StaggerItem>
    </StaggerContainer>
  );

  const renderStep2 = () => (
    <StaggerContainer className="space-y-6">
      <StaggerItem>
        <div className="text-center mb-8">
          <h2 className="text-2xl font-display font-bold text-gray-900 mb-2">
            Personal Information
          </h2>
          <p className="text-gray-600">
            Tell us a bit about yourself
          </p>
        </div>
      </StaggerItem>

      <div className="grid grid-cols-2 gap-4">
        <StaggerItem>
          <Input
            label="First Name"
            name="first_name"
            type="text"
            required
            value={formData.first_name}
            onChange={handleChange}
            placeholder="John"
            error={errors.first_name}
          />
        </StaggerItem>

        <StaggerItem>
          <Input
            label="Last Name"
            name="last_name"
            type="text"
            required
            value={formData.last_name}
            onChange={handleChange}
            placeholder="Doe"
            error={errors.last_name}
          />
        </StaggerItem>
      </div>

      <StaggerItem>
        <Input
          label="Username"
          name="username"
          type="text"
          required
          value={formData.username}
          onChange={handleChange}
          leftIcon={<User className="w-5 h-5" />}
          placeholder="johndoe"
          helperText="Choose a unique username (minimum 3 characters)"
          error={errors.username}
        />
      </StaggerItem>

      <StaggerItem>
        <Input
          label="Email Address"
          name="email"
          type="email"
          required
          value={formData.email}
          onChange={handleChange}
          leftIcon={<Mail className="w-5 h-5" />}
          placeholder="john@example.com"
          error={errors.email}
        />
      </StaggerItem>

      <div className="flex space-x-4">
        <StaggerItem className="flex-1">
          <Button
            onClick={() => setStep(1)}
            variant="secondary"
            size="lg"
            fullWidth
          >
            Back
          </Button>
        </StaggerItem>
        
        <StaggerItem className="flex-1">
          <Button
            onClick={handleNext}
            variant="primary"
            size="lg"
            fullWidth
            gradient
            icon={<ArrowRight className="w-5 h-5" />}
            iconPosition="right"
            className="shadow-lg hover:shadow-xl"
          >
            Continue
          </Button>
        </StaggerItem>
      </div>
    </StaggerContainer>
  );

  const renderStep3 = () => (
    <StaggerContainer className="space-y-6">
      <StaggerItem>
        <div className="text-center mb-8">
          <h2 className="text-2xl font-display font-bold text-gray-900 mb-2">
            Secure Your Account
          </h2>
          <p className="text-gray-600">
            Create a strong password to protect your account
          </p>
        </div>
      </StaggerItem>

      <StaggerItem>
        <Input
          label="Password"
          name="password"
          type="password"
          required
          value={formData.password}
          onChange={handleChange}
          leftIcon={<Lock className="w-5 h-5" />}
          placeholder="Create a strong password"
          showPasswordToggle
          helperText="Must be at least 8 characters long"
          error={errors.password}
        />
      </StaggerItem>

      <StaggerItem>
        <Input
          label="Confirm Password"
          name="password_confirm"
          type="password"
          required
          value={formData.password_confirm}
          onChange={handleChange}
          leftIcon={<Lock className="w-5 h-5" />}
          placeholder="Confirm your password"
          showPasswordToggle
          error={errors.password_confirm}
        />
      </StaggerItem>

      {errors.general && (
        <StaggerItem>
          <div className="p-4 bg-error-50 border border-error-200 rounded-xl text-error-700 text-sm">
            {errors.general}
          </div>
        </StaggerItem>
      )}

      <div className="flex space-x-4">
        <StaggerItem className="flex-1">
          <Button
            onClick={() => setStep(2)}
            variant="secondary"
            size="lg"
            fullWidth
          >
            Back
          </Button>
        </StaggerItem>
        
        <StaggerItem className="flex-1">
          <Button
            onClick={handleSubmit}
            variant="primary"
            size="lg"
            fullWidth
            loading={loading}
            gradient
            icon={<CheckCircle className="w-5 h-5" />}
            iconPosition="right"
            className="shadow-lg hover:shadow-xl"
          >
            {loading ? 'Creating Account...' : 'Create Account'}
          </Button>
        </StaggerItem>
      </div>
    </StaggerContainer>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-secondary-50/30 relative overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0 bg-mesh opacity-20"></div>
      <div className="absolute inset-0">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-gradient-to-r from-secondary-400/20 to-primary-400/20 rounded-full blur-3xl animate-float"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-gradient-to-r from-accent-400/20 to-secondary-400/20 rounded-full blur-3xl animate-float delay-1000"></div>
      </div>

      <div className="relative z-10 flex items-center justify-center min-h-screen px-4 py-12">
        <div className="max-w-lg w-full">
          {/* Main Card */}
          <Card
            variant="glass"
            padding="xl"
            className="backdrop-blur-xl shadow-2xl"
          >
            {/* Logo & Header */}
            <div className="text-center mb-8">
              <div className="w-20 h-20 bg-gradient-to-br from-secondary-500 to-primary-600 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-lg animate-pulse-gentle">
                <Sparkles className="w-10 h-10 text-white" />
              </div>
              <h1 className="text-3xl font-display font-bold text-gray-900 mb-2">
                Join Epistemy
              </h1>
              <p className="text-gray-600">
                Create your account and start your learning journey
              </p>
            </div>

            {/* Progress Indicator */}
            <div className="mb-8">
              <div className="flex items-center justify-between text-sm text-gray-500 mb-2">
                <span>Step {step} of 3</span>
                <span>{Math.round((step / 3) * 100)}% Complete</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-gradient-to-r from-secondary-500 to-primary-500 h-2 rounded-full transition-all duration-500"
                  style={{ width: `${(step / 3) * 100}%` }}
                ></div>
              </div>
            </div>

            {/* Form Steps */}
            {step === 1 && renderStep1()}
            {step === 2 && renderStep2()}
            {step === 3 && renderStep3()}
          </Card>

          {/* Sign In Link */}
          <div className="mt-8 text-center">
            <Card variant="glass" padding="md" className="inline-block">
              <p className="text-gray-600 text-sm">
                Already have an account?{' '}
                <Link
                  to="/login"
                  className="text-primary-600 hover:text-primary-700 font-semibold transition-colors duration-200"
                >
                  Sign in
                </Link>
              </p>
            </Card>
          </div>

          {/* Security Badge */}
          <div className="mt-6 text-center">
            <div className="inline-flex items-center space-x-2 px-4 py-2 bg-success-50 border border-success-200 rounded-full text-success-700 text-sm">
              <div className="w-2 h-2 bg-success-400 rounded-full animate-pulse"></div>
              <span>Your data is protected with enterprise-grade security</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register; 