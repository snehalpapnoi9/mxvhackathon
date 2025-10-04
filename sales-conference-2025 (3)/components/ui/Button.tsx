import React from 'react';
import { motion } from 'framer-motion';

// FIX: Use React.ComponentProps<typeof motion.button> to get the correct props for a motion.button.
// This resolves a type conflict because framer-motion's event handlers (like onDrag) have different signatures
// than the default React.ButtonHTMLAttributes.
interface ButtonProps extends React.ComponentProps<typeof motion.button> {
  variant?: 'primary' | 'secondary' | 'ghost';
  children: React.ReactNode;
}

const Button: React.FC<ButtonProps> = ({ variant = 'primary', children, className, ...props }) => {
  const baseClasses = 'h-12 px-6 rounded-xl font-semibold focus:outline-none focus:ring-4 focus:ring-primary-blue/30 transition-all duration-200 ease-in-out inline-flex items-center justify-center disabled:bg-gray-400 disabled:shadow-none disabled:cursor-not-allowed text-base';

  const variantClasses = {
    primary: 'bg-gradient-to-r from-primary-blue-dark to-primary-blue-light text-white hover:shadow-lg',
    secondary: 'bg-warning-amber text-primary-blue hover:bg-amber-500',
    ghost: 'bg-transparent text-primary-blue hover:bg-primary-blue/10',
  };

  return (
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      className={`${baseClasses} ${variantClasses[variant]} ${className}`}
      {...props}
    >
      {children}
    </motion.button>
  );
};

export default Button;