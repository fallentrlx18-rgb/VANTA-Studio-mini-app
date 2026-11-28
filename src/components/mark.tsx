export function Mark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
      <rect width="36" height="36" rx="10" fill="var(--color-ink)" />
      <path
        d="M10 26.5 L18 9.5 L26 26.5"
        fill="none"
        stroke="var(--color-canvas)"
        strokeWidth="2.2"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <circle cx="26.5" cy="10" r="2" fill="var(--color-accent)" />
    </svg>
  );
}
