export default function PulseLine({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 700 100"
      preserveAspectRatio="none"
      aria-hidden
      className={className}
    >
      <defs>
        <linearGradient id="pl" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#FF5E3A" />
          <stop offset="55%" stopColor="#FFB020" />
          <stop offset="100%" stopColor="#2DD4BF" />
        </linearGradient>
      </defs>
      {/* faint baseline */}
      <path d="M0,50 H700" stroke="#1F2A3C" strokeWidth="2" fill="none" />
      {/* travelling pulse */}
      <path
        d="M0,50 H150 L165,50 176,18 188,82 200,50 H360 L375,50 386,30 396,70 408,50 H700"
        stroke="url(#pl)"
        strokeWidth="2.5"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray="18 660"
        className="animate-ekg"
      />
    </svg>
  );
}
