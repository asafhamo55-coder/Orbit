/** The ORBIT brand mark — luminous core, orbital ring, one orbiting dot (§12). */
export function OrbitMark({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden>
      <defs>
        <linearGradient id="orbit-signal" x1="0" y1="0" x2="32" y2="32">
          <stop offset="0%" stopColor="var(--orbit-color-magenta)" />
          <stop offset="50%" stopColor="var(--orbit-color-violet)" />
          <stop offset="100%" stopColor="var(--orbit-color-cyan)" />
        </linearGradient>
      </defs>
      <ellipse
        cx="16"
        cy="16"
        rx="13"
        ry="6.5"
        transform="rotate(-28 16 16)"
        stroke="url(#orbit-signal)"
        strokeWidth="1.6"
        fill="none"
        opacity="0.8"
      />
      <circle cx="16" cy="16" r="4.5" fill="url(#orbit-signal)" />
      <circle cx="27" cy="11" r="2.1" fill="var(--orbit-color-cyan)" />
    </svg>
  );
}
