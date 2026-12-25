/** The hook and cord that hold a bag on the rail. Sits behind the bag. */
export function Hook({ cord = "h-[42%]" }: { cord?: string }) {
  return (
    <span aria-hidden className={`pointer-events-none absolute top-0 left-1/2 flex -translate-x-1/2 flex-col items-center ${cord}`}>
      <svg viewBox="0 0 24 44" className="h-9 w-5 shrink-0" fill="none" stroke="var(--brand-ink)" strokeWidth="3" strokeLinecap="round"><path d="M5 9C5 3 19 3 19 9C19 14 12 15 12 22V30C12 41 22 40 21 32" /></svg>
      <span className="-mt-1 w-px flex-1 bg-ink/70" />
    </span>
  );
}
