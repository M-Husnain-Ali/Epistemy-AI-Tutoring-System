import React from 'react';
import { Loader2 } from 'lucide-react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'success' | 'outline';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  loading?: boolean;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
  fullWidth?: boolean;
  gradient?: boolean;
  as?: React.ElementType;
  to?: string;
  href?: string;
  target?: string;
  rel?: string;
}

const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  icon,
  iconPosition = 'left',
  fullWidth = false,
  gradient = false,
  className = '',
  disabled,
  as: Component = 'button',
  ...props
}) => {
  const baseClasses = [
    'inline-flex items-center justify-center font-semibold transition-all duration-200',
    'focus:outline-none focus:ring-2 focus:ring-offset-2',
    'disabled:opacity-50 disabled:cursor-not-allowed',
    'transform hover:-translate-y-0.5 active:translate-y-0',
    fullWidth ? 'w-full' : '',
  ].filter(Boolean).join(' ');

  const sizeClasses = {
    sm: 'px-3 py-1.5 text-xs rounded-lg',
    md: 'px-4 py-2.5 text-sm rounded-xl',
    lg: 'px-6 py-3 text-base rounded-xl',
    xl: 'px-8 py-4 text-lg rounded-2xl',
  };

  const variantClasses = {
    primary: gradient 
      ? 'bg-gradient-to-r from-primary-600 via-secondary-600 to-primary-600 bg-[length:200%_auto] text-white hover:bg-[position:right_center] shadow-lg hover:shadow-xl focus:ring-primary-500'
      : 'bg-primary-600 text-white hover:bg-primary-700 shadow-lg hover:shadow-xl focus:ring-primary-500',
    secondary: 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50 focus:ring-gray-500 shadow-sm hover:shadow-md',
    ghost: 'text-gray-600 hover:text-gray-900 hover:bg-gray-100 focus:ring-gray-500',
    danger: gradient
      ? 'bg-gradient-to-r from-error-500 via-error-600 to-error-500 bg-[length:200%_auto] text-white hover:bg-[position:right_center] shadow-lg hover:shadow-xl focus:ring-error-500'
      : 'bg-error-600 text-white hover:bg-error-700 shadow-lg hover:shadow-xl focus:ring-error-500',
    success: gradient
      ? 'bg-gradient-to-r from-success-500 via-success-600 to-success-500 bg-[length:200%_auto] text-white hover:bg-[position:right_center] shadow-lg hover:shadow-xl focus:ring-success-500'
      : 'bg-success-600 text-white hover:bg-success-700 shadow-lg hover:shadow-xl focus:ring-success-500',
    outline: 'border-2 border-primary-600 text-primary-600 hover:bg-primary-600 hover:text-white focus:ring-primary-500',
  };

  const combinedClasses = [
    baseClasses,
    sizeClasses[size],
    variantClasses[variant],
    className,
  ].join(' ');

  const renderIcon = () => {
    if (loading) {
      return <Loader2 className="w-4 h-4 animate-spin" />;
    }
    return icon;
  };

  const renderContent = () => {
    const iconElement = renderIcon();
    const hasIcon = iconElement || loading;
    const iconSpacing = children ? (size === 'sm' ? 'mx-1' : 'mx-2') : '';

    if (!hasIcon) {
      return children;
    }

    if (iconPosition === 'right') {
      return (
        <>
          {children}
          {iconElement && (
            <span className={`${iconSpacing} ${children ? 'ml-2' : ''}`}>
              {iconElement}
            </span>
          )}
        </>
      );
    }

    return (
      <>
        {iconElement && (
          <span className={`${iconSpacing} ${children ? 'mr-2' : ''}`}>
            {iconElement}
          </span>
        )}
        {children}
      </>
    );
  };

  return (
    <Component
      className={combinedClasses}
      disabled={disabled || loading}
      {...props}
    >
      {renderContent()}
    </Component>
  );
};

export default Button; 