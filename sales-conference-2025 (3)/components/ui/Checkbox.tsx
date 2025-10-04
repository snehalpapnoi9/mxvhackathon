import React from 'react';

interface CheckboxProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
}

const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(({ label, id, ...props }, ref) => {
  return (
    <label htmlFor={id} className="flex items-center space-x-3 cursor-pointer p-2 rounded-md hover:bg-primary-blue/10 transition-colors">
      <input
        type="checkbox"
        id={id}
        ref={ref}
        className="h-5 w-5 rounded border-border-default text-primary-blue focus:ring-primary-blue/30"
        {...props}
      />
      <span className="text-text-secondary">{label}</span>
    </label>
  );
});

Checkbox.displayName = 'Checkbox';
export default Checkbox;