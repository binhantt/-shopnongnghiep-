export function SupportDecoration() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden select-none" aria-hidden="true">
      {/* Top-left - Chat bubbles */}
      <svg
        width="120" height="140" viewBox="0 0 120 140" fill="none"
        className="absolute -left-6 -top-6 text-blue-600/10 dark:text-blue-500/20"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Bubble 1 */}
        <path d="M25 20 Q5 20 5 40 Q5 55 18 58 L25 68 L30 56 Q45 52 45 40 Q45 20 25 20Z" fill="currentColor" opacity="0.4" />
        <circle cx="20" cy="38" r="2" fill="white" opacity="0.3" />
        <circle cx="28" cy="38" r="2" fill="white" opacity="0.3" />
        <circle cx="36" cy="38" r="2" fill="white" opacity="0.3" />
        {/* Bubble 2 */}
        <path d="M90 50 Q70 50 70 68 Q70 82 83 85 L90 94 L95 83 Q108 80 108 68 Q108 50 90 50Z" fill="currentColor" opacity="0.3" />
        <circle cx="86" cy="66" r="2" fill="white" opacity="0.3" />
        <circle cx="94" cy="66" r="2" fill="white" opacity="0.3" />
        <circle cx="102" cy="66" r="2" fill="white" opacity="0.3" />
        {/* Bubble 3 (small) */}
        <path d="M55 10 Q42 10 42 20 Q42 28 50 30 L55 36 L58 29 Q65 27 65 20 Q65 10 55 10Z" fill="currentColor" opacity="0.25" />
        <circle cx="52" cy="19" r="1.5" fill="white" opacity="0.3" />
        <circle cx="58" cy="19" r="1.5" fill="white" opacity="0.3" />
      </svg>

      {/* Bottom-right - Contact dots */}
      <svg
        width="140" height="120" viewBox="0 0 140 120" fill="none"
        className="absolute -bottom-4 -right-6 text-blue-600/10 dark:text-blue-500/20"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Phone receiver */}
        <path d="M100 25 Q95 15 88 10" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" fill="none" opacity="0.4" />
        <path d="M115 30 Q120 20 118 14" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" fill="none" opacity="0.3" />
        <circle cx="20" cy="95" r="8" fill="currentColor" opacity="0.3" />
        <circle cx="20" cy="95" r="3" fill="white" opacity="0.3" />
        <circle cx="55" cy="105" r="6" fill="currentColor" opacity="0.2" />
        <circle cx="90" cy="95" r="5" fill="currentColor" opacity="0.25" />
        <circle cx="125" cy="100" r="7" fill="currentColor" opacity="0.2" />
        <circle cx="125" cy="100" r="2.5" fill="white" opacity="0.3" />
        {/* Connecting lines */}
        <line x1="28" y1="92" x2="50" y2="100" stroke="currentColor" strokeWidth="1" opacity="0.15" />
        <line x1="60" y1="102" x2="86" y2="96" stroke="currentColor" strokeWidth="1" opacity="0.15" />
        <line x1="95" y1="93" x2="120" y2="97" stroke="currentColor" strokeWidth="1" opacity="0.15" />
      </svg>

      {/* Center-right - Signal waves */}
      <svg
        width="60" height="60" viewBox="0 0 60 60" fill="none"
        className="absolute -right-4 top-1/3 text-blue-600/8 dark:text-blue-500/15"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path d="M5 50 Q15 30 30 30" stroke="currentColor" strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.4" />
        <path d="M5 42 Q18 25 30 25" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" fill="none" opacity="0.3" />
        <path d="M5 34 Q20 20 30 20" stroke="currentColor" strokeWidth="1" strokeLinecap="round" fill="none" opacity="0.2" />
      </svg>
    </div>
  );
}
