import cookie from "@/assets/cookie-play.webp";

const TAIL = "M860 0H1360V335L1170 305L1040 305L950 255L860 200Z";
const art = { href: cookie, width: 1536, height: 1024 };

/** Cookie in a hand-drawn cardboard box. Tail, head and eyelids are layers of the one original drawing. */
export function CookieBox() {
  return (
    <svg
      className="cbox"
      viewBox="0 0 1536 1200"
      role="img"
      aria-label="Cookie, my dog, peeking out of a cardboard box"
    >
      <defs>
        <radialGradient id="cb-soft">
          <stop offset=".8" stopColor="#fff" />
          <stop offset="1" stopColor="#000" />
        </radialGradient>
        <mask
          id="cb-head"
          maskUnits="userSpaceOnUse"
          x="0"
          y="0"
          width="1536"
          height="1024"
        >
          <ellipse cx="610" cy="455" rx="350" ry="285" fill="url(#cb-soft)" />
        </mask>
        <mask
          id="cb-body"
          maskUnits="userSpaceOnUse"
          x="0"
          y="0"
          width="1536"
          height="1024"
        >
          <rect width="1536" height="1024" fill="#fff" />
          <path d={TAIL} fill="#000" />
        </mask>
        <clipPath id="cb-tail">
          <path d={TAIL} />
        </clipPath>
      </defs>
      <path className="cbox__back" d="M190 700L330 590L1250 600L1400 705Z" />
      <image {...art} mask="url(#cb-body)" />
      <g className="cbox__tail">
        <image {...art} clipPath="url(#cb-tail)" />
      </g>
      <g className="cbox__head">
        <image {...art} mask="url(#cb-head)" />
        {[
          [566, 394],
          [748, 449],
        ].map(([x, y]) => (
          <g className="cbox__lid" key={x}>
            <ellipse cx={x} cy={y} rx="36" ry="37" fill="#4b382d" />
            <path
              d={`M${x! - 30} ${y! + 8}q30 22 60 0`}
              fill="none"
              stroke="#17120f"
              strokeWidth="8"
              strokeLinecap="round"
            />
          </g>
        ))}
      </g>
      <path
        className="cbox__front"
        d="M190 700Q800 722 1400 705L1360 1180Q790 1195 235 1172Z"
      />
      <path
        className="cbox__front"
        d="M190 700L60 850L420 838L520 711ZM1400 705L1500 858L1150 846L1070 714Z"
      />
      <path
        className="cbox__line"
        d="M740 716L752 830M835 718L826 830M330 1085v-90m-30 32l30-32 30 32M430 1085v-90m-30 32l30-32 30 32"
      />
      <text className="cbox__text" x="1010" y="1060">
        COOKIE
      </text>
    </svg>
  );
}
