export function TreatWaves({ corner = "bottom", className = "" }: {
  corner?: "top" | "bottom";
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 280 180"
      className={`pointer-events-none absolute -z-10 w-[63%] max-w-[270px] ${corner === "top" ? "top-0 left-0 rotate-180" : "right-0 bottom-0"} ${className}`}
      fill="none"
      aria-hidden="true"
    >
      <path d="M-6 187C37 139 91 176 116 117s73-23 104-58c23-25 11-52 67-61" stroke="var(--coral)" strokeWidth="7" opacity=".74"/>
      <path d="M42 188c28-30 76-13 98-62 25-56 76-22 104-63 15-22 18-34 47-42" stroke="var(--coral)" strokeWidth="7" opacity=".58"/>
      <path d="M96 188c27-24 52-11 75-52 26-47 77-21 101-62 6-11 12-19 20-23" stroke="var(--apricot)" strokeWidth="7" opacity=".72"/>
    </svg>
  );
}
