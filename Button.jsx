import { forwardRef } from 'react';
import { Loader2 } from 'lucide-react'; // Icon for loading spinner

// Reusable Button component - simple variants for primary/secondary/danger/ghost
// Why? Consistent styling, loading states, disabled - used everywhere (tables, modals, sidebar toggle)
const Button = forwardRef(({ 
  children, 
  variant = 'primary', // 'primary', 'secondary', 'danger', 'ghost'
  size = 'md', // 'sm', 'md', 'lg'
  loading = false,
  disabled = false,
  className = '',
  ...props 
}, ref) => {
  // Tailwind classes for variants - easy to extend
  const baseClasses = 'inline-flex items-center justify-center rounded-lg font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-md';
  
  const variants = {
    primary: 'bg-indigo-600 text-white hover:bg-indigo-700 focus:ring-indigo-500 shadow-lg',
    secondary: 'bg-slate-700 text-slate-200 hover:bg-slate-600 focus:ring-slate-500',
    danger: 'bg-red-600 text-white hover:bg-red-700 focus:ring-red-500',
    ghost: 'bg-slate-800 text-slate-300 hover:bg-slate-700 focus:ring-slate-500 border border-slate-700'
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-sm',
    lg: 'px-6 py-3 text-base'
  };

  return (
    <button
      ref={ref}
      className={`${baseClasses} ${variants[variant]} ${sizes[size]} ${loading ? 'animate-pulse' : ''} ${className}`}
      disabled={loading || disabled}
      {...props}
    >
      {loading ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          {children || 'Loading...'}
        </>
      ) : (
        children
      )}
    </button>
  );
});

Button.displayName = "Button";

export { Button };
export default Button;

