import { type ButtonHTMLAttributes, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import React from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  icon?: ReactNode;
  loading?: boolean;
  glow?: boolean;
}

const BASE = 'relative inline-flex items-center justify-center gap-2 font-body font-semibold tracking-wide transition-all duration-200 select-none cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed outline-none focus-visible:ring-2 focus-visible:ring-accent/70';

const VARIANTS: Record<string, string> = {
  primary:   'bg-accent hover:bg-accent-bright text-white border border-accent/40 hover:border-accent-glow shadow-glow-accent',
  secondary: 'bg-game-elevated hover:bg-game-hover text-text-primary border border-game-border hover:border-accent/40',
  danger:    'bg-red-900/40 hover:bg-red-800/60 text-red-300 border border-red-800/60 hover:border-red-500',
  ghost:     'bg-transparent hover:bg-game-hover text-text-secondary hover:text-text-primary border border-transparent',
  outline:   'bg-transparent hover:bg-game-hover text-text-primary border border-game-border hover:border-accent/40',
};

const SIZES: Record<string, string> = {
  sm: 'px-3 py-1.5 text-xs rounded-md',
  md: 'px-4 py-2 text-sm rounded-lg',
  lg: 'px-6 py-3 text-base rounded-xl',
};

export function Button({
  variant = 'secondary',
  size = 'md',
  icon,
  loading = false,
  glow = false,
  children,
  className = '',
  ...props
}: ButtonProps) {
  const glowClass = glow ? ' shadow-glow-accent' : '';
  return (
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.97 }}
      className={`${BASE} ${VARIANTS[variant]} ${SIZES[size]}${glowClass} ${className}`}
      disabled={loading || props.disabled}
      {...(props as unknown as React.ComponentPropsWithoutRef<typeof motion.button>)}
    >
      {loading ? (
        <span className="size-4 rounded-full border-2 border-current border-t-transparent animate-spin" />
      ) : (
        icon
      )}
      {children}
    </motion.button>
  );
}
