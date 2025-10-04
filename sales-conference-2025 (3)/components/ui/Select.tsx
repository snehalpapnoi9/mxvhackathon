import React from 'react';

const ChevronDownIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
    </svg>
);

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  error?: string;
  options: { value: string, label: string }[] | string[];
  icon?: React.ReactNode;
}

const Select = React.forwardRef<HTMLSelectElement, SelectProps>(({ id, error, options, className, icon, ...props }, ref) => {
  return (
    <div className="w-full">
      <div className="relative">
        {icon && <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">{icon}</div>}
        <select
          id={id}
          ref={ref}
          className={`w-full h-11 border rounded-lg shadow-sm focus:outline-none bg-gray-200 text-base text-text-primary appearance-none transition-colors duration-200
            ${icon ? 'pl-11' : 'pl-3.5'}
            pr-10
            ${ error
              ? 'border-error-red focus:border-error-red focus:shadow-focus focus:shadow-error-red/30'
              : 'border-gray-300 focus:border-primary-blue-light focus:shadow-focus'
            } ${className}`
          }
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
          {...props}
        >
          <option value="" disabled>Select an option</option>
          {options.map(option => {
            const value = typeof option === 'string' ? option : option.value;
            const label = typeof option === 'string' ? option : option.label;
            return <option key={value} value={value}>{label}</option>
          })}
        </select>
        <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
            <ChevronDownIcon />
        </div>
      </div>
      {error && <p id={`${id}-error`} className="mt-1.5 text-xs text-error-red">{error}</p>}
    </div>
  );
});

Select.displayName = 'Select';
export default Select;