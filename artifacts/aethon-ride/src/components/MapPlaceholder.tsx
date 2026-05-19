import { MapPin } from "lucide-react";

interface MapPlaceholderProps {
  className?: string;
  showRoute?: boolean;
}

export function MapPlaceholder({ className = "", showRoute = false }: MapPlaceholderProps) {
  return (
    <div className={`relative overflow-hidden bg-gradient-to-br from-slate-800 via-slate-700 to-slate-900 ${className}`}>
      {/* Grid lines */}
      <svg className="absolute inset-0 w-full h-full opacity-10" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="white" strokeWidth="0.5"/>
          </pattern>
          <pattern id="grid-large" width="200" height="200" patternUnits="userSpaceOnUse">
            <rect width="200" height="200" fill="url(#grid)"/>
            <path d="M 200 0 L 0 0 0 200" fill="none" stroke="white" strokeWidth="1"/>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid-large)" />
      </svg>

      {/* Roads */}
      <svg className="absolute inset-0 w-full h-full opacity-20">
        <line x1="30%" y1="0" x2="30%" y2="100%" stroke="white" strokeWidth="6" strokeLinecap="round"/>
        <line x1="70%" y1="0" x2="70%" y2="100%" stroke="white" strokeWidth="3" strokeLinecap="round"/>
        <line x1="0" y1="40%" x2="100%" y2="40%" stroke="white" strokeWidth="6" strokeLinecap="round"/>
        <line x1="0" y1="70%" x2="100%" y2="70%" stroke="white" strokeWidth="3" strokeLinecap="round"/>
        <line x1="10%" y1="60%" x2="80%" y2="25%" stroke="white" strokeWidth="3.5" strokeLinecap="round"/>
      </svg>

      {/* Route line */}
      {showRoute && (
        <svg className="absolute inset-0 w-full h-full">
          <line x1="25%" y1="75%" x2="50%" y2="40%" stroke="hsl(250 84% 66%)" strokeWidth="3.5" strokeLinecap="round" strokeDasharray="8 4" />
          <line x1="50%" y1="40%" x2="75%" y2="25%" stroke="hsl(250 84% 66%)" strokeWidth="3.5" strokeLinecap="round" strokeDasharray="8 4" />
          <circle cx="25%" cy="75%" r="6" fill="hsl(250 84% 66%)" />
          <circle cx="75%" cy="25%" r="6" fill="hsl(142 72% 50%)" />
        </svg>
      )}

      {/* Center pin */}
      {!showRoute && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="relative">
            <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-primary/20 animate-ping" />
            <MapPin className="relative w-8 h-8 text-primary drop-shadow-lg" fill="hsl(250 84% 66%)" />
          </div>
        </div>
      )}

      {/* Map label */}
      <div className="absolute bottom-2 right-2 text-[10px] text-white/40 font-mono">Map View</div>
    </div>
  );
}
