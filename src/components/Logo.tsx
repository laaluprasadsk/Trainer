import { useId } from "react";

/** Trainrr mark: a "T" whose crossbar is a loaded barbell, on an emerald-to-lime tile. */
export function LogoMark({ className = "h-9 w-9" }: { className?: string }) {
  const id = useId();
  return (
    <svg
      viewBox="0 0 40 40"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={`${id}-bg`} x1="0" y1="0" x2="40" y2="40">
          <stop offset="0" stopColor="#047857" />
          <stop offset="0.6" stopColor="#10b981" />
          <stop offset="1" stopColor="#a3e635" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="11" fill={`url(#${id}-bg)`} />
      <rect
        x="0.75"
        y="0.75"
        width="38.5"
        height="38.5"
        rx="10.25"
        fill="none"
        stroke="#fff"
        strokeOpacity="0.18"
        strokeWidth="1.5"
      />
      {/* barbell crossbar */}
      <rect x="9" y="12.5" width="22" height="3" rx="1.5" fill="#fff" />
      <rect x="5.5" y="9" width="3.5" height="10" rx="1.6" fill="#fff" />
      <rect x="31" y="9" width="3.5" height="10" rx="1.6" fill="#fff" />
      {/* stem of the T */}
      <rect x="17" y="15" width="6" height="16.5" rx="3" fill="#fff" />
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
