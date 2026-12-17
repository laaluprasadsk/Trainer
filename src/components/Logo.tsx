/** Trainrr "Lightning T": a T whose stem is a lightning bolt, in an electric-lime outlined tile. */
export const BOLT_T_PATH =
  "M12 14H52V22H38L42 26L26 52L30 32H24L28 22H12Z";

export function LogoMark({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg viewBox="-2 -2 68 68" className={className} aria-hidden="true" focusable="false">
      <rect width="64" height="64" rx="16" fill="#050807" stroke="#c6ff00" strokeWidth="3" />
      <path d={BOLT_T_PATH} fill="#c6ff00" />
    </svg>
  );
}

export function Logo({
  className = "",
  markClassName,
}: {
  className?: string;
  markClassName?: string;
}) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <LogoMark className={markClassName} />
      <span className="font-black tracking-tight">Trainrr</span>
    </span>
  );
}
