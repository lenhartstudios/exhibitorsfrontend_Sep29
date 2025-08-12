import React from 'react';

interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const Spinner: React.FC<SpinnerProps> = ({ size = 'md', className = '' }) => {
  const sizeClasses = {
    sm: 'h-4 w-4 border-2',
    md: 'h-6 w-6 border-2',
    lg: 'h-8 w-8 border-4',
  };

  // Explicit border color for visibility
  return (
    <div
      className={`animate-spin rounded-full border-t-primary border-gray-200 border-solid ${sizeClasses[size]} ${className}`}
      style={{
        borderTopColor: 'var(--color-primary, #3b82f6)', // fallback to blue-500
        borderRightColor: 'var(--color-muted, #e5e7eb)', // fallback to gray-200
        borderBottomColor: 'var(--color-muted, #e5e7eb)',
        borderLeftColor: 'var(--color-muted, #e5e7eb)',
      }}
      aria-label="Loading"
    />
  );
};

export default Spinner;