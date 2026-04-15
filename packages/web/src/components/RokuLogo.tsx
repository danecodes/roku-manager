export function RokuLogo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 200 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <rect width="200" height="200" rx="32" fill="#662D91" />
      <text
        x="100"
        y="115"
        textAnchor="middle"
        fontFamily="system-ui, -apple-system, sans-serif"
        fontWeight="700"
        fontSize="64"
        fill="white"
        letterSpacing="-2"
      >
        ROKU
      </text>
    </svg>
  );
}
