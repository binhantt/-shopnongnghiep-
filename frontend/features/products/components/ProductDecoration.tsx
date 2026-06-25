export function ProductDecoration() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden select-none" aria-hidden="true">
      {/* Top-left seeds / dots */}
      <svg
        width="140" height="140" viewBox="0 0 140 140" fill="none"
        className="absolute -left-8 -top-8 text-orange-500/10 dark:text-orange-400/20"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Seed 1 */}
        <ellipse cx="30" cy="30" rx="14" ry="10" transform="rotate(-30 30 30)" fill="currentColor" opacity="0.5" />
        <ellipse cx="30" cy="30" rx="6" ry="4" transform="rotate(-30 30 30)" fill="white" opacity="0.3" />
        {/* Seed 2 */}
        <ellipse cx="80" cy="20" rx="12" ry="8" transform="rotate(15 80 20)" fill="currentColor" opacity="0.4" />
        <ellipse cx="80" cy="20" rx="5" ry="3" transform="rotate(15 80 20)" fill="white" opacity="0.3" />
        {/* Seed 3 */}
        <ellipse cx="15" cy="80" rx="10" ry="7" transform="rotate(-45 15 80)" fill="currentColor" opacity="0.35" />
        <ellipse cx="15" cy="80" rx="4" ry="2.5" transform="rotate(-45 15 80)" fill="white" opacity="0.3" />
        {/* Seed 4 */}
        <ellipse cx="120" cy="110" rx="13" ry="9" transform="rotate(20 120 110)" fill="currentColor" opacity="0.45" />
        <ellipse cx="120" cy="110" rx="5" ry="3" transform="rotate(20 120 110)" fill="white" opacity="0.3" />
        {/* Sprout line */}
        <path d="M30 20 Q38 8 50 4" stroke="currentColor" strokeWidth="1.5" fill="none" opacity="0.3" />
        <path d="M80 12 Q90 2 100 0" stroke="currentColor" strokeWidth="1.5" fill="none" opacity="0.25" />
        <circle cx="50" cy="4" r="2" fill="currentColor" opacity="0.3" />
        <circle cx="100" cy="0" r="2" fill="currentColor" opacity="0.25" />
      </svg>

      {/* Bottom-right dots/sparkles */}
      <svg
        width="120" height="120" viewBox="0 0 120 120" fill="none"
        className="absolute -bottom-6 -right-6 text-orange-500/10 dark:text-orange-400/20"
        xmlns="http://www.w3.org/2000/svg"
      >
        <circle cx="20" cy="20" r="6" fill="currentColor" opacity="0.3" />
        <circle cx="25" cy="15" r="2" fill="white" opacity="0.4" />
        <circle cx="70" cy="10" r="4" fill="currentColor" opacity="0.2" />
        <circle cx="100" cy="40" r="5" fill="currentColor" opacity="0.25" />
        <circle cx="95" cy="90" r="7" fill="currentColor" opacity="0.3" />
        <circle cx="100" cy="85" r="2.5" fill="white" opacity="0.4" />
        <circle cx="15" cy="60" r="3.5" fill="currentColor" opacity="0.2" />
        <circle cx="50" cy="100" r="4.5" fill="currentColor" opacity="0.25" />
        <circle cx="40" cy="50" r="3" fill="currentColor" opacity="0.15" />
        <circle cx="85" cy="60" r="2.5" fill="currentColor" opacity="0.2" />
      </svg>
    </div>
  );
}
