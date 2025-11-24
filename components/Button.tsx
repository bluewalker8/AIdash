import React from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';

interface ButtonProps extends HTMLMotionProps<"button"> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'cta';
  isLoading?: boolean;
}

export const Button: React.FC<ButtonProps> = ({ 
  children, 
  variant = 'primary', 
  isLoading, 
  className = '', 
  ...props 
}) => {
  const baseStyles = "relative px-6 py-3 font-bold tracking-tight text-sm transition-all duration-200 flex items-center justify-center gap-2 rounded-lg overflow-hidden";
  
  const variants = {
    primary: "bg-primary text-white hover:brightness-110 shadow-sm hover:shadow-[0_0_20px_rgba(99,91,255,0.4)]",
    cta: "bg-accent text-accent-foreground hover:brightness-110 shadow-[0_0_15px_rgba(255,225,53,0.4)] hover:shadow-[0_0_30px_rgba(255,225,53,0.6)]",
    secondary: "border border-white/10 bg-white/5 text-white hover:bg-white/10 hover:border-white/20 backdrop-blur-md",
    ghost: "text-zinc-400 hover:text-white"
  };

  return (
    <motion.button
      whileHover={{ scale: 1.02, y: -1 }}
      whileTap={{ scale: 0.98, y: 0 }}
      className={`${baseStyles} ${variants[variant]} ${className}`}
      disabled={isLoading || props.disabled}
      {...props}
    >
      {isLoading ? (
        <span className="animate-spin h-4 w-4 border-2 border-current border-t-transparent rounded-full" />
      ) : children}
    </motion.button>
  );
};