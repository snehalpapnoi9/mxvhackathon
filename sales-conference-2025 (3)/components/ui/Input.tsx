import React from 'react';

const CheckCircleIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-success-green" viewBox="0 0 20 20" fill="currentColor">
    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
  </svg>
);

const ExclamationCircleIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-error-red" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
    </svg>
);

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: string;
  icon?: React.ReactNode;
  isValid?: boolean;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(({ id, error, className, icon, isValid, ...props }, ref) => {
  return (
    <div className="w-full relative">
      {icon && <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">{icon}</div>}
      <input
        id={id}
        ref={ref}
        className={`w-full h-11 px-3.5 border rounded-lg shadow-sm focus:outline-none bg-gray-200 text-base text-text-primary placeholder-placeholder-text placeholder:text-sm transition-colors duration-200
          ${icon ? 'pl-11' : 'pl-3.5'}
          ${error
            ? 'border-error-red focus:border-error-red focus:shadow-focus focus:shadow-error-red/30 pr-11'
            : isValid
            ? 'border-success-green focus:border-success-green focus:shadow-focus focus:shadow-success-green/30 pr-11'
            : 'border-gray-300 focus:border-primary-blue-light focus:shadow-focus'
          } ${className}`
        }
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : undefined}
        {...props}
      />
      <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none">
        {error && <ExclamationCircleIcon />}
        {isValid && !error && <CheckCircleIcon />}
      </div>
       {error && <p id={`${id}-error`} className="mt-1.5 text-xs text-error-red">{error}</p>}
    </div>
  );
});

Input.displayName = 'Input';
export default Input;