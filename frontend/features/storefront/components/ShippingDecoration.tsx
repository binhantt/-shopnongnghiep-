export function ShippingDecoration() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden select-none" aria-hidden="true">
      {/* Left wave */}
      <svg
        width="120" height="200" viewBox="0 0 120 200" fill="none"
        className="absolute -bottom-4 -left-6 text-blue-600/10 dark:text-blue-500/20"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path d="M0 140 Q20 120 40 140 Q60 160 80 140 Q100 120 120 140" stroke="currentColor" strokeWidth="2" fill="none" opacity="0.6" />
        <path d="M0 115 Q20 95 40 115 Q60 135 80 115 Q100 95 120 115" stroke="currentColor" strokeWidth="1.5" fill="none" opacity="0.4" />
        <path d="M0 165 Q20 145 40 165 Q60 185 80 165 Q100 145 120 165" stroke="currentColor" strokeWidth="1.5" fill="none" opacity="0.3" />
        <path d="M0 90 Q20 70 40 90 Q60 110 80 90 Q100 70 120 90" stroke="currentColor" strokeWidth="1" fill="none" opacity="0.2" />
        {/* Road dash */}
        <line x1="5" y1="30" x2="5" y2="70" stroke="currentColor" strokeWidth="2" strokeDasharray="4 6" opacity="0.25" />
        <line x1="115" y1="30" x2="115" y2="70" stroke="currentColor" strokeWidth="2" strokeDasharray="4 6" opacity="0.25" />
      </svg>

      {/* Right wave */}
      <svg
        width="120" height="200" viewBox="0 0 120 200" fill="none"
        className="absolute -bottom-4 -right-6 text-blue-600/10 dark:text-blue-500/20"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path d="M0 140 Q20 120 40 140 Q60 160 80 140 Q100 120 120 140" stroke="currentColor" strokeWidth="2" fill="none" opacity="0.6" />
        <path d="M0 115 Q20 95 40 115 Q60 135 80 115 Q100 95 120 115" stroke="currentColor" strokeWidth="1.5" fill="none" opacity="0.4" />
        <path d="M0 165 Q20 145 40 165 Q60 185 80 165 Q100 145 120 165" stroke="currentColor" strokeWidth="1.5" fill="none" opacity="0.3" />
        <path d="M0 90 Q20 70 40 90 Q60 110 80 90 Q100 70 120 90" stroke="currentColor" strokeWidth="1" fill="none" opacity="0.2" />
        {/* Road dash */}
        <line x1="5" y1="130" x2="5" y2="170" stroke="currentColor" strokeWidth="2" strokeDasharray="4 6" opacity="0.25" />
        <line x1="115" y1="130" x2="115" y2="170" stroke="currentColor" strokeWidth="2" strokeDasharray="4 6" opacity="0.25" />
      </svg>

      {/* Bottom center road line */}
      <svg
        width="200" height="40" viewBox="0 0 200 40" fill="none"
        className="absolute -bottom-2 left-1/2 -translate-x-1/2 text-blue-600/8 dark:text-blue-500/15"
        xmlns="http://www.w3.org/2000/svg"
      >
        <line x1="20" y1="20" x2="180" y2="20" stroke="currentColor" strokeWidth="3" strokeDasharray="10 12" opacity="0.5" />
      </svg>
    </div>
  );
}
