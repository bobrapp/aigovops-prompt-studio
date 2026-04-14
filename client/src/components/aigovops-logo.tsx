export function AiGovOpsLogo({ className = "w-8 h-8" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      className={className}
      aria-label="AiGovOps Foundation"
    >
      {/* Shield shape — governance */}
      <path
        d="M16 2L4 8v8c0 7.2 5.1 13.9 12 16 6.9-2.1 12-8.8 12-16V8L16 2z"
        stroke="currentColor"
        strokeWidth="1.5"
        fill="none"
      />
      {/* Circuit/node pattern — AI automation */}
      <circle cx="16" cy="12" r="2.5" fill="currentColor" />
      <circle cx="10" cy="18" r="1.5" fill="currentColor" />
      <circle cx="22" cy="18" r="1.5" fill="currentColor" />
      <circle cx="16" cy="23" r="1.5" fill="currentColor" />
      {/* Connecting lines */}
      <line x1="16" y1="14.5" x2="10" y2="18" stroke="currentColor" strokeWidth="1" opacity="0.6" />
      <line x1="16" y1="14.5" x2="22" y2="18" stroke="currentColor" strokeWidth="1" opacity="0.6" />
      <line x1="10" y1="19.5" x2="16" y2="23" stroke="currentColor" strokeWidth="1" opacity="0.6" />
      <line x1="22" y1="19.5" x2="16" y2="23" stroke="currentColor" strokeWidth="1" opacity="0.6" />
    </svg>
  );
}
