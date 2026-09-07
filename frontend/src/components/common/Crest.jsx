/** Ornamental gold monogram — scroll flourishes flanking an "L" medallion. */
export default function Crest({ className = "" }) {
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="crestGold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#e2caa0" />
          <stop offset="45%" stopColor="#c9a869" />
          <stop offset="100%" stopColor="#a3813a" />
        </linearGradient>
      </defs>

      <g fill="url(#crestGold)">
        {/* top finial */}
        <path d="M100 20c0 7-5 10-5 15 0 4 3 6 5 7 2-1 5-3 5-7 0-5-5-8-5-15z" />
        <circle cx="100" cy="16" r="2.6" />

        {/* left scrollwork */}
        <path d="M70 52c-14 4-24 15-27 29-3 15 4 30 17 37 1 1 3 0 2-2-9-7-14-19-11-31 3-13 13-22 25-25 2 0 2-3 0-3-2 0-4 0-6-5z" />
        <path d="M62 96c-7 2-12 9-11 17 1 7 7 13 14 13 2 0 2-3 0-3-5-1-9-5-10-11-1-6 3-11 8-13 2-1 1-4-1-3z" />
        <path d="M56 140c-6-3-9-10-8-16 0-2-3-3-3-1-2 9 2 18 10 21 2 1 3-3 1-4z" />

        {/* right scrollwork (mirrored) */}
        <path d="M130 52c14 4 24 15 27 29 3 15-4 30-17 37-1 1-3 0-2-2 9-7 14-19 11-31-3-13-13-22-25-25-2 0-2-3 0-3 2 0 4 0 6-5z" />
        <path d="M138 96c7 2 12 9 11 17-1 7-7 13-14 13-2 0-2-3 0-3 5-1 9-5 10-11 1-6-3-11-8-13-2-1-1-4 1-3z" />
        <path d="M144 140c6-3 9-10 8-16 0-2 3-3 3-1 2 9-2 18-10 21-2 1-3-3-1-4z" />

        {/* bottom stem + finial */}
        <path d="M98 168h4v14h-4z" />
        <path d="M100 190c-3-3-7-4-7-4s4-1 7-4c3 3 7 4 7 4s-4 1-7 4z" />
      </g>

      {/* medallion */}
      <circle cx="100" cy="100" r="34" fill="url(#crestGold)" />
      <circle cx="100" cy="100" r="39" fill="none" stroke="url(#crestGold)" strokeWidth="1.4" />

      <text
        x="100"
        y="100"
        textAnchor="middle"
        dominantBaseline="central"
        fontFamily="'Cormorant Garamond', Georgia, serif"
        fontSize="42"
        fontWeight="500"
        fill="#14120f"
      >
        L
      </text>
    </svg>
  );
}
