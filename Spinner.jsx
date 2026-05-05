import { Loader2 } from 'lucide-react';

// Simple spinner component - rotating Loader2 icon with Tailwind variants
// Usage: <Spinner className="h-6 w-6 text-indigo-400" />
const Spinner = ({ className = 'h-8 w-8', ...props }) => (
  <div className="flex items-center justify-center">
    <Loader2 className={`animate-spin ${className}`} {...props} />
  </div>
);

export { Spinner };
export default Spinner;

