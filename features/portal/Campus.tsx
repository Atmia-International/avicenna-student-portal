const repeat = (n: number, step: number, id: string) =>
  Array.from({ length: n }, (_, i) => (
    <use key={i} href={"#" + id} x={i * step} />
  ));
export default function Campus() {
  return (
    <svg
      className="campus"
      aria-hidden="true"
      viewBox="0 0 400 240"
      fill="none"
      stroke="currentColor"
      strokeWidth=".85"
      strokeLinejoin="round"
    >
      <defs>
        <g id="window">
          <path d="M0 25V5a5 5 0 0110 0v20z M2 25V6a3 3 0 016 0v19M5 3v22M2 8h6m-6 8h6M-2 27h14" />
        </g>
        <g id="bay">
          <use href="#window" />
          <use href="#window" y="37" />
          <path d="M-7 -4v76m3-76v76M-9 31h28m-28 3h28M-9 70h28" />
        </g>
        <g id="wing">
          <path d="M-10 73V-8h180v81M-13 -8v-5h185v5zM-12 -5h184M-6 -13l20-15h137l16 15zM-8 65h175" />
          {repeat(7, 25, "bay")}
        </g>
        <g id="pillar">
          <path d="M0 0h16v4H0zM2 4h12v4H2zM4 8l-2 66h12L12 8M6 9L5 74m3-65v65m2-65 1 65M1 74h14v4H1zM-1 78h18v4H-1z" />
        </g>
        <g id="tree">
          <path d="M0 0v-42m0 22-9-12m9 6 7-11M-2-10Q-21-9-18-23Q-29-34-19-41Q-23-55-12-56Q-3-77 8-61Q19-61 18-45Q29-39 21-26Q23-12 2-10M-14-21q-7-5-2-13m7-17q2-9 10-8m10 36q9-7 4-15" />
        </g>
      </defs>
      <path d="M23 105h97m-83-3q4-7 16-6 6-22 25-8 16-3 24 13M293 72h94m-82-3q4-10 16-8 12-22 32-5 13-1 20 13M138 50q6-2 10 5 2-6 8-7m-43 20q6-2 9 4 3-6 9-6m162-31q6-1 9 4 2-6 10-6" />
      <g transform="translate(42 169) skewY(-7)">
        <use href="#wing" />
      </g>
      <g transform="translate(296 149) skewY(8)">
        <use href="#wing" />
      </g>
      <g fill="var(--stone)">
        <path d="M180 130V86h88v44M176 86h96v-5h-96zM181 81Q185 45 216 40h16q31 5 35 41zM216 40V28h16v12zM214 28l10-7 10 7zM224 21V6l19 5-19 5" />
        <path d="M190 81q3-32 28-41m-16 41q2-32 18-41m-5 41q1-30 7-41m36 41q-3-32-28-41m16 41q-2-32-18-41m5 41q-1-30-7-41M178 77h92M182 90h84" />
        <g transform="translate(187 93)">{repeat(5, 16, "window")}</g>
        <path d="M149 225v-93h150v93z" />
        <g transform="translate(168 147)">{repeat(5, 25, "bay")}</g>
        <path d="M135 130l89-39 89 39v5H135zM149 128l75-32 75 32zM142 135h164v6H142z" />
        <circle cx="224" cy="114" r="10" />
        <circle cx="224" cy="114" r="8" />
        <path d="M224 108v6l5 2" />
        <g transform="translate(146 141)">{repeat(6, 28, "pillar")}</g>
        <path d="M141 223h166v5H141zM135 228h178v5H135zM129 233h190v5H129zM124 238h200v5H124z" />
        <use href="#tree" x="103" y="243" />
        <use href="#tree" transform="translate(53 246) scale(1.4)" />
        <use href="#tree" transform="translate(377 249) scale(1.5)" />
        <use href="#tree" x="341" y="247" />
      </g>
    </svg>
  );
}
