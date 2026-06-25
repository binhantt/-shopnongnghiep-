export function MissionDecoration() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden select-none" aria-hidden="true">
      {/* Left - Growing tree */}
      <svg
        width="130" height="200" viewBox="0 0 130 200" fill="none"
        className="absolute -bottom-4 -left-8 text-green-600/15 dark:text-green-500/25"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Trunk */}
        <path d="M60 200 L60 130 Q58 120 60 110" stroke="currentColor" strokeWidth="4" strokeLinecap="round" fill="none" opacity="0.5" />
        <path d="M62 200 L62 135 Q64 125 62 115" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.3" />
        {/* Canopy layers */}
        <ellipse cx="60" cy="90" rx="35" ry="28" fill="currentColor" opacity="0.35" />
        <ellipse cx="45" cy="75" rx="25" ry="20" fill="currentColor" opacity="0.25" />
        <ellipse cx="75" cy="78" rx="20" ry="22" fill="currentColor" opacity="0.2" />
        <ellipse cx="60" cy="62" rx="18" ry="15" fill="currentColor" opacity="0.3" />
        {/* Small leaves */}
        <circle cx="30" cy="100" r="6" fill="currentColor" opacity="0.2" />
        <circle cx="90" cy="95" r="5" fill="currentColor" opacity="0.15" />
        <circle cx="50" cy="50" r="4" fill="currentColor" opacity="0.25" />
        {/* Ground */}
        <ellipse cx="60" cy="200" rx="45" ry="4" fill="currentColor" opacity="0.2" />
      </svg>

      {/* Right - Small plant / seedling */}
      <svg
        width="100" height="160" viewBox="0 0 100 160" fill="none"
        className="absolute -bottom-4 -right-6 text-green-600/15 dark:text-green-500/25"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Pot */}
        <path d="M30 155 L35 130 L65 130 L70 155Z" fill="currentColor" opacity="0.2" stroke="currentColor" strokeWidth="1.5" opacity-stroke="0.3" />
        <line x1="30" y1="155" x2="70" y2="155" stroke="currentColor" strokeWidth="2" opacity="0.3" />
        {/* Stem */}
        <path d="M50 130 Q50 110 55 95 Q58 85 55 75" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.5" />
        {/* Leaves */}
        <ellipse cx="42" cy="95" rx="15" ry="7" transform="rotate(-30 42 95)" fill="currentColor" opacity="0.35" />
        <ellipse cx="62" cy="110" rx="12" ry="6" transform="rotate(25 62 110)" fill="currentColor" opacity="0.25" />
        <ellipse cx="52" cy="78" rx="10" ry="5" transform="rotate(-20 52 78)" fill="currentColor" opacity="0.3" />
        <circle cx="55" cy="72" r="3" fill="currentColor" opacity="0.2" />
        {/* Soil */}
        <ellipse cx="50" cy="132" rx="16" ry="3" fill="currentColor" opacity="0.15" />
      </svg>
    </div>
  );
}
