export function ReviewDecoration() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden select-none" aria-hidden="true">
      {/* Top-right speech bubbles */}
      <svg
        width="140" height="160" viewBox="0 0 140 160" fill="none"
        className="absolute -right-6 -top-6 text-blue-600/10 dark:text-blue-500/20"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path d="M110 20 Q90 20 90 38 Q90 52 102 55 L110 64 L116 53 Q130 50 130 38 Q130 20 110 20Z" fill="currentColor" opacity="0.5" />
        <circle cx="105" cy="36" r="2" fill="white" opacity="0.4" />
        <circle cx="113" cy="36" r="2" fill="white" opacity="0.4" />
        <circle cx="121" cy="36" r="2" fill="white" opacity="0.4" />
        <path d="M55 10 Q42 10 42 22 Q42 32 50 34 L55 42 L58 33 Q66 30 66 22 Q66 10 55 10Z" fill="currentColor" opacity="0.3" />
        <circle cx="52" cy="20" r="1.5" fill="white" opacity="0.4" />
        <circle cx="58" cy="20" r="1.5" fill="white" opacity="0.4" />
      </svg>

      {/* Bottom-left quote marks / stars */}
      <svg
        width="100" height="120" viewBox="0 0 100 120" fill="none"
        className="absolute -bottom-4 -left-4 text-blue-600/10 dark:text-blue-500/20"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path d="M20 105 Q15 95 18 88 Q12 90 8 85 Q4 80 10 75 Q6 72 8 66 Q10 60 16 62 Q14 56 18 52 Q22 48 26 54 Q28 48 32 46 Q36 44 36 50 Q40 46 42 52 Q44 58 38 58 Q42 62 40 68 Q38 74 32 72 Q34 78 30 84 Q26 90 22 88 Q26 98 20 105Z" fill="currentColor" opacity="0.25" />
        <circle cx="80" cy="15" r="4" fill="currentColor" opacity="0.2" />
        <circle cx="92" cy="35" r="3" fill="currentColor" opacity="0.15" />
        <circle cx="70" cy="45" r="2.5" fill="currentColor" opacity="0.2" />
        <circle cx="95" cy="60" r="3.5" fill="currentColor" opacity="0.15" />
      </svg>
    </div>
  );
}
