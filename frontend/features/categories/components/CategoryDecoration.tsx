export function CategoryDecoration() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden select-none" aria-hidden="true">
      {/* Top-right leaf cluster */}
      <svg
        width="160" height="180" viewBox="0 0 160 180" fill="none"
        className="absolute -right-12 -top-8 text-green-600/15 dark:text-green-600/25"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path d="M140 20 Q110 30 95 55 Q80 80 90 105 Q75 90 60 95 Q45 100 40 75 Q35 50 55 35 Q70 22 90 18 Q110 14 140 20Z" fill="currentColor" opacity="0.7" />
        <path d="M155 60 Q130 55 115 70 Q100 85 105 110 Q95 100 82 108 Q69 116 68 95 Q67 74 82 62 Q97 50 120 52 Q140 54 155 60Z" fill="currentColor" opacity="0.4" />
        <path d="M125 140 Q105 125 95 145 Q85 165 105 172 Q125 178 130 160 Q135 148 125 140Z" fill="currentColor" opacity="0.5" />
        <circle cx="48" cy="30" r="4" fill="currentColor" opacity="0.3" />
        <circle cx="28" cy="60" r="3" fill="currentColor" opacity="0.25" />
        <circle cx="162" cy="100" r="3.5" fill="currentColor" opacity="0.3" />
      </svg>

      {/* Bottom-left leaf cluster */}
      <svg
        width="140" height="160" viewBox="0 0 140 160" fill="none"
        className="absolute -bottom-8 -left-10 text-green-600/15 dark:text-green-600/25"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path d="M20 140 Q45 130 55 108 Q65 85 52 65 Q70 78 82 72 Q94 66 90 45 Q86 25 65 20 Q45 16 30 32 Q18 48 16 72 Q14 95 20 140Z" fill="currentColor" opacity="0.7" />
        <path d="M5 100 Q25 90 35 75 Q45 60 38 42 Q52 52 62 46 Q72 40 68 22 Q64 8 48 4 Q32 0 22 14 Q14 28 12 48 Q8 72 5 100Z" fill="currentColor" opacity="0.4" />
        <circle cx="120" cy="130" r="4" fill="currentColor" opacity="0.3" />
        <circle cx="132" cy="100" r="3" fill="currentColor" opacity="0.25" />
      </svg>
    </div>
  );
}
