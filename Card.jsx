import { forwardRef } from 'react';
// Reusable stat card for dashboard — icon, title, value, optional change %
// Why? Clean summary cards with visual hierarchy, responsive, hover effects
const Card = forwardRef(({
  title,           // e.g. "Total Patients"
  value,           // e.g. 245
  icon: Icon,      // Lucide icon component
  change = 0,      // % change (positive green, negative red)
  className = '',
  ...props
}, ref) => {
  const changeColor = change >= 0 ? 'text-emerald-400' : 'text-red-400';
  const changeIcon = change >= 0 ? '↑' : '↓';

  return (
    <div
      ref={ref}
      className={`
        group relative rounded-2xl border border-slate-800/50 bg-gradient-to-br 
        from-slate-900/50 to-slate-800/50 p-6 shadow-xl transition-all 
        hover:shadow-2xl hover:-translate-y-1 hover:border-slate-700/70
        ${className}
      `}
      {...props}
    >
      {/* Background icon shimmer effect */}
      <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-indigo-500/10 to-purple-500/10 opacity-0 group-hover:opacity-100 transition-opacity" />
      
      <div className="relative flex items-center space-x-4">
        {/* Icon with glow */}
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 p-3 shadow-lg backdrop-blur-sm">
          {Icon ? <Icon className="h-6 w-6 text-indigo-300 drop-shadow-lg" /> : null}
        </div>
        
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-slate-400 truncate">{title}</p>
          <p className="mt-1 text-3xl font-bold text-slate-100 tracking-tight">{value}</p>
        </div>
        
        {change !== undefined && (
          <div className={`flex flex-col items-end text-sm ${changeColor}`}>
            <span className="font-semibold">{Math.abs(change)}%</span>
            <span className="text-xs opacity-75">{changeIcon}</span>
          </div>
        )}
      </div>
    </div>
  );
});

Card.displayName = 'Card';

export default Card;

