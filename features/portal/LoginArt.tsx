import Campus from "./Campus";

export default function LoginArt({ verifying }: { verifying: boolean }) {
  return (
    <div className="authArt" aria-hidden="true">
      <Campus />
      <svg viewBox="0 0 320 220" fill="none" className="authSymbol">
        <defs>
          <linearGradient id="indigo" x2=".8" y2="1">
            <stop stopColor="#8586ed" />
            <stop offset="1" stopColor="#322a90" />
          </linearGradient>
          <linearGradient id="paper" x2=".6" y2="1">
            <stop stopColor="white" />
            <stop offset="1" stopColor="#d8e6ff" />
          </linearGradient>
          <linearGradient id="edge" x2="0" y2="1">
            <stop stopColor="#bfdaff" />
            <stop offset="1" stopColor="#7995ee" />
          </linearGradient>
          <path id="spark" d="M0-11Q1-1 10 0Q1 1 0 11Q-1 1-10 0Q-1-1 0-11" />
        </defs>
        <use href="#spark" x="54" y="74" fill="#767cdd" />
        <use href="#spark" x="264" y="56" fill="white" />
        <use href="#spark" transform="translate(232 21) scale(.6)" fill="#8586ed" />
        <ellipse cx="160" cy="195" rx="100" ry="8" fill="#292475" opacity=".09" />
        {verifying ? (
          <g>
            <path d="M75 91L151 33Q160 26 169 33L245 91V174Q245 190 229 190H91Q75 190 75 174Z" fill="url(#indigo)" />
            <rect x="97" y="49" width="126" height="119" rx="12" fill="url(#paper)" stroke="white" />
            <path d="M160 62L184 70V86Q184 105 160 116Q136 105 136 86V70Z" fill="url(#indigo)" />
            <path d="M150 87L157 94L171 79" stroke="white" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M75 91L160 145L245 91V174Q245 190 229 190H91Q75 190 75 174Z" fill="url(#edge)" />
            <path d="M78 184L151 133Q160 127 169 133L242 184Q238 190 229 190H91Q82 190 78 184" fill="url(#indigo)" />
            <rect x="196" y="106" width="86" height="34" rx="12" fill="white" />
            {[0,1,2,3,4,5].map(i => <circle key={i} cx={211+i*11} cy="123" r="3" fill="#5853b7" />)}
          </g>
        ) : (
          <g transform="rotate(-6 160 119)">
            <rect x="68" y="79" width="176" height="106" rx="18" fill="#26216b" />
            <g transform="rotate(16 160 113)">
              <rect x="103" y="39" width="144" height="95" rx="13" fill="url(#edge)" />
              <path d="M103 59H247V75H103Z" fill="#4843a3" />
            </g>
            <rect x="85" y="54" width="141" height="99" rx="12" fill="url(#paper)" stroke="white" />
            <path d="M103 72H172M103 84H148" stroke="#a5b6e2" strokeWidth="5" strokeLinecap="round" />
            <rect x="68" y="94" width="176" height="94" rx="17" fill="url(#indigo)" />
            <path d="M95 135L127 122L159 135L127 148Z M107 144V155Q127 168 147 155V144L127 152Z" fill="white" />
            <path d="M155 136V151" stroke="white" strokeWidth="3" strokeLinecap="round" />
            <rect x="196" y="124" width="59" height="37" rx="13" fill="url(#paper)" />
            <circle cx="214" cy="142" r="7" fill="#5552b4" />
          </g>
        )}
      </svg>
    </div>
  );
}
