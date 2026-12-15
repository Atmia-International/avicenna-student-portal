// Scalloped edge of the seal: 14 small arcs around a circle.
const seal = Array.from({ length: 15 }, (_, i) => {
  const angle = (i / 14) * Math.PI * 2;
  const x = (17 * Math.cos(angle)).toFixed(2);
  const y = (17 * Math.sin(angle)).toFixed(2);
  return i ? `A4 4 0 0 1 ${x} ${y}` : `M${x} ${y}`;
}).join("");

// A stamped university receipt, drawn in the same thin line as the campus.
export default function ReceiptArt() {
  return (
    <svg
      className="billArt"
      aria-hidden="true"
      viewBox="0 0 200 150"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.1"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M8 139h184" />
      <g fill="#fff">
        {/* Copy behind */}
        <path d="M62 22l70-9 14 112-70 9z" />
        <path d="M70 34l20-2.500M72 44l12-1.500M74 60l10-1.200M76 74l8-1" />
        {/* Receipt */}
        <g transform="rotate(4 124 75)">
          <path d="M88 10h76v120l-6.330-5-6.330 5-6.340-5-6.330 5-6.330-5-6.340 5-6.330-5-6.330 5-6.340-5-6.330 5-6.330-5-6.340 5z" />
          {/* University letterhead */}
          <path d="M112 25l14-8 14 8zM113 25h26v3h-26zM112 41h28v3h-28z" />
          <path d="M116 28v13m3-13v13m5.500-13v13m3-13v13m5.500-13v13m3-13v13M126 17v-4l5 1.500-5 1.500" />
          <path d="M108 50h36M114 55h24" />
          {/* Lines and total */}
          <path d="M97 66h26m20 0h12M97 75h20m26 0h12M97 84h30m16 0h12" />
          <path d="M97 93h58" strokeDasharray="2.500 3" />
          <path d="M97 103h14" strokeWidth="2" />
        </g>
        {/* Seal */}
        <g transform="translate(160 108)">
          <path d="M-9 12l-5 22 9-5 5 8 4-22M9 12l6 21-9-4-4 8-4-22" />
          <path d={seal} />
          <circle r="12.500" />
          <path d="M-5.500.5l4 4 7.500-8.500" strokeWidth="2" />
        </g>
        {/* Graduation cap */}
        <g transform="translate(40 92)">
          <path d="M-17 3v12q17 10 34 0V3" />
          <path d="M0-12l31 12L0 12-31 0z" />
          <path d="M0 0l23 5v15m-2 0h4l1.500 9h-7z" />
        </g>
        {/* Coins */}
        {[134, 128, 122].map((y) => (
          <path key={y} d={`M22 ${y}v5q15 7 30 0v-5`} />
        ))}
        <ellipse cx="37" cy="122" rx="15" ry="4.500" />
      </g>
      <path d="M24 48q3-9 12-6 6-12 17-4M22 48h28M176 34q5-4 8 1 3-5 8-1M184 20q4-3 6 1 2-4 6-1" />
    </svg>
  );
}
