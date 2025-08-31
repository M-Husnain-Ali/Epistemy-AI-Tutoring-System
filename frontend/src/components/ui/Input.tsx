import React, { forwardRef } from 'react';
import { Eye, EyeOff, AlertCircle, CheckCircle } from 'lucide-react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  helperText?: string;
  error?: string;
  success?: string;
  variant?: 'default' | 'dark' | 'glass';
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  showPasswordToggle?: boolean;
  fullWidth?: boolean;
}

const Input = forwardRef<HTMLInputElement, InputProps>(({
  label,
  helperText,
  error,
  success,
  variant = 'default',
  leftIcon,
  rightIcon,
  showPasswordToggle = false,
  fullWidth = true,
  className = '',
  type = 'text',
  id,
  ...props
}, ref) => {
  const [showPassword, setShowPassword] = React.useState(false);
  
  const inputId = id || `input-${Math.random().toString(36).substr(2, 9)}`;
  const isPassword = type === 'password';
  const hasError = !!error;
  const hasSuccess = !!success && !hasError;
  const hasLeftIcon = !!leftIcon;
  const hasRightIcon = !!rightIcon || showPasswordToggle || hasError || hasSuccess;

  const baseClasses = [
    'transition-all duration-200 focus:outline-none',
    fullWidth ? 'w-full' : '',
  ].filter(Boolean).join(' ');

  const variantClasses = {
    default: [
      'px-4 py-3 text-gray-900 placeholder-gray-400 bg-white border rounded-xl',
      'focus:ring-2 focus:ring-primary-500 focus:border-primary-500',
      hasError ? 'border-error-300 focus:ring-error-500 focus:border-error-500' : '',
      hasSuccess ? 'border-success-300 focus:ring-success-500 focus:border-success-500' : '',
      !hasError && !hasSuccess ? 'border-gray-200 hover:border-gray-300' : '',
    ].filter(Boolean).join(' '),
    
    dark: [
      'px-4 py-3 text-white placeholder-gray-400 bg-white/10 border border-white/20 rounded-xl backdrop-blur-sm',
      'focus:ring-2 focus:ring-primary-400 focus:border-primary-400 focus:bg-white/15',
      hasError ? 'border-error-400 focus:ring-error-400 focus:border-error-400' : '',
      hasSuccess ? 'border-success-400 focus:ring-success-400 focus:border-success-400' : '',
    ].filter(Boolean).join(' '),
    
    glass: [
      'px-4 py-3 text-gray-900 placeholder-gray-500 bg-white/20 border border-white/30 rounded-xl backdrop-blur-lg',
      'focus:ring-2 focus:ring-primary-500 focus:border-primary-500 focus:bg-white/30',
      hasError ? 'border-error-300 focus:ring-error-500 focus:border-error-500' : '',
      hasSuccess ? 'border-success-300 focus:ring-success-500 focus:border-success-500' : '',
    ].filter(Boolean).join(' '),
  };

  const leftPadding = hasLeftIcon ? 'pl-11' : '';
  const rightPadding = hasRightIcon ? 'pr-11' : '';

  const inputClasses = [
    baseClasses,
    variantClasses[variant],
    leftPadding,
    rightPadding,
    className,
  ].join(' ');

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const renderIcon = (icon: React.ReactNode, position: 'left' | 'right') => {
    const positionClasses = position === 'left' 
      ? 'left-0 pl-3' 
      : 'right-0 pr-3';
    
    return (
      <div className={`absolute inset-y-0 ${positionClasses} flex items-center pointer-events-none`}>
        <div className="w-5 h-5 text-gray-400">
          {icon}
        </div>
      </div>
    );
  };

  const renderRightIcon = () => {
    if (showPasswordToggle && isPassword) {
      return (
        <button
          type="button"
          className="absolute inset-y-0 right-0 pr-3 flex items-center"
          onClick={togglePasswordVisibility}
        >
          {showPassword ? (
            <EyeOff className="w-5 h-5 text-gray-400 hover:text-gray-600" />
          ) : (
            <Eye className="w-5 h-5 text-gray-400 hover:text-gray-600" />
          )}
        </button>
      );
    }

    if (hasError) {
      return renderIcon(<AlertCircle className="text-error-500" />, 'right');
    }

    if (hasSuccess) {
      return renderIcon(<CheckCircle className="text-success-500" />, 'right');
    }

    if (rightIcon) {
      return renderIcon(rightIcon, 'right');
    }

    return null;
  };

  return (
    <div className={fullWidth ? 'w-full' : ''}>
      {label && (
        <label 
          htmlFor={inputId}
          className={`block text-sm font-medium mb-2 ${
            variant === 'dark' ? 'text-gray-300' : 'text-gray-700'
          }`}
        >
          {label}
        </label>
      )}
      
      <div className="relative">
        {hasLeftIcon && renderIcon(leftIcon, 'left')}
        
        <input
          ref={ref}
          id={inputId}
          type={isPassword && showPassword ? 'text' : type}
          className={inputClasses}

          aria-invalid={hasError}
          aria-describedby={
            error ? `${inputId}-error` : 
            success ? `${inputId}-success` : 
            helperText ? `${inputId}-helper` : undefined
          }
          {...props}
        />
        
        {renderRightIcon()}
      </div>

      {error && (
        <p 
          id={`${inputId}-error`}
          className={`mt-2 text-sm ${
            variant === 'dark' ? 'text-error-400' : 'text-error-600'
          } animate-fade-in-up`}
        >
          {error}
        </p>
      )}

      {success && !error && (
        <p 
          id={`${inputId}-success`}
          className={`mt-2 text-sm ${
            variant === 'dark' ? 'text-success-400' : 'text-success-600'
          } animate-fade-in-up`}
        >
          {success}
        </p>
      )}

      {helperText && !error && !success && (
        <p 
          id={`${inputId}-helper`}
          className={`mt-2 text-sm ${
            variant === 'dark' ? 'text-gray-400' : 'text-gray-500'
          }`}
        >
          {helperText}
        </p>
      )}
    </div>
  );
});

Input.displayName = 'Input';

export default Input; 