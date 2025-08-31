import React from 'react';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'glass' | 'gradient' | 'bordered' | 'elevated';
  padding?: 'none' | 'sm' | 'md' | 'lg' | 'xl';
  rounded?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl';
  shadow?: 'none' | 'sm' | 'md' | 'lg' | 'xl';
  hover?: boolean;
  interactive?: boolean;
  loading?: boolean;
}

const Card: React.FC<CardProps> = ({
  children,
  variant = 'default',
  padding = 'md',
  rounded = 'xl',
  shadow = 'sm',
  hover = false,
  interactive = false,
  loading = false,
  className = '',
  ...props
}) => {
  const baseClasses = [
    'transition-all duration-300 overflow-hidden',
    interactive || hover ? 'cursor-pointer' : '',
    loading ? 'animate-pulse' : '',
  ].filter(Boolean).join(' ');

  const variantClasses = {
    default: 'bg-white border border-gray-100',
    glass: 'bg-white/10 backdrop-blur-lg border border-white/20',
    gradient: 'bg-gradient-to-br from-white via-white to-gray-50/50 border border-gray-100',
    bordered: 'bg-white border-2 border-gray-200',
    elevated: 'bg-white border border-gray-100',
  };

  const paddingClasses = {
    none: '',
    sm: 'p-4',
    md: 'p-6',
    lg: 'p-8',
    xl: 'p-10',
  };

  const roundedClasses = {
    sm: 'rounded-lg',
    md: 'rounded-xl',
    lg: 'rounded-2xl',
    xl: 'rounded-3xl',
    '2xl': 'rounded-4xl',
    '3xl': 'rounded-5xl',
  };

  const shadowClasses = {
    none: '',
    sm: 'shadow-sm',
    md: 'shadow-md',
    lg: 'shadow-lg',
    xl: 'shadow-xl',
  };

  const hoverClasses = hover ? 'hover:shadow-xl hover:-translate-y-1 hover:border-gray-200' : '';
  const interactiveClasses = interactive ? 'transform hover:-translate-y-0.5 hover:scale-[1.02] active:scale-[0.98]' : '';

  const combinedClasses = [
    baseClasses,
    variantClasses[variant],
    paddingClasses[padding],
    roundedClasses[rounded],
    shadowClasses[shadow],
    hoverClasses,
    interactiveClasses,
    className,
  ].join(' ');

  return (
    <div className={combinedClasses} {...props}>
      {loading ? (
        <div className="space-y-4">
          <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
          <div className="space-y-2">
            <div className="h-3 bg-gray-200 rounded animate-pulse"></div>
            <div className="h-3 bg-gray-200 rounded w-5/6 animate-pulse"></div>
          </div>
        </div>
      ) : (
        children
      )}
    </div>
  );
};

export default Card; 