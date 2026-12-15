// Textbooks, a graduation cap and the due date, in the same thin line as ReceiptArt.
export default function TuitionArt() {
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
        {/* Calendar with the due date ringed */}
        <g transform="rotate(3 140 90)">
          <rect x="101" y="36" width="78" height="100" rx="6" />
          <path d="M101 58h78" />
          <path d="M118 30v12m14-12v12m16-12v12m14-12v12" strokeWidth="2" />
          <path d="M127 50h26" />
          {[70, 85, 100, 115].map((y) =>
            [111, 127, 143, 159].map((x) => (
              <rect key={`${x}-${y}`} x={x} y={y} width="10" height="8" rx="1.5" />
            )),
          )}
          <circle cx="148" cy="104" r="10" fill="none" strokeWidth="2" />
        </g>
        {/* Textbooks */}
        <path d="M20 125h74v14H20q-5-7 0-14zM26 129h68m-68 6h68M34 125v14m5-14v14" />
        <path d="M86 111H18v14h68q5-7 0-14zM80 115H18m62 6H18M72 111v14m-5-14v14" />
        <path d="M28 98h62v13H28q-5-6.500 0-13zM34 102h56m-56 5h56M42 98v13m5-13v13" />
        {/* Graduation cap */}
        <g transform="translate(56 78)">
          <path d="M-19 4v13q19 9 38 0V4" />
          <path d="M0-13l35 13L0 13-35 0z" />
          <path d="M0 0l26 5v14m-2 0h4l1.500 9h-7z" />
        </g>
        {/* Coin */}
        <g transform="translate(174 122)">
          <circle r="17" />
          <circle r="13" />
          <path
            d="M5-4q-1-4-5-4t-5 4 5 4 5 4-5 4-5-4M0-10.500v21"
            strokeWidth="1.600"
          />
        </g>
      </g>
      <path d="M50 36q3-9 12-6 6-12 17-4M48 36h32M178 22q5-4 8 1 3-5 8-1M166 12q4-3 6 1 2-4 6-1" />
    </svg>
  );
}
