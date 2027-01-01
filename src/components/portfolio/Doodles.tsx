// Hand-drawn process doodles. Every stroke uses pathLength=1 so CSS can "draw" it.
const P = { pathLength: 1 } as const;

export function DoodleUnderstand() {
  return (
    <svg className="doodle" viewBox="0 0 240 200" aria-hidden="true">
      <path className="fill-blue" d="M74 70 C 92 58, 122 62, 128 88 C 133 112, 112 128, 90 124 C 68 120, 58 96, 74 70 Z" opacity="0.9" />
      <path {...P} className="ink" d="M97 46 C 128 43, 151 66, 149 96 C 147 127, 121 147, 92 143 C 61 139, 43 114, 47 86 C 51 60, 71 49, 99 47" />
      <path {...P} className="ink" d="M68 82 C 72 69, 83 62, 97 61" />
      <path {...P} className="ink" d="M135 127 C 152 143, 168 160, 185 175 C 191 181, 184 190, 177 185 C 160 170, 144 154, 128 137" />
      <path {...P} className="ink ink--red" d="M196 44 L 197 66 M 186 56 L 207 54" />
      <path {...P} className="ink ink--red" d="M28 40 C 30 34, 38 34, 38 41 C 38 47, 31 48, 32 55 M 32 63 L 32 64" />
      <path {...P} className="ink" d="M18 176 C 60 171, 110 179, 150 174 M 196 178 C 208 177, 218 179, 226 177" />
    </svg>
  );
}

export function DoodleDesign() {
  return (
    <svg className="doodle" viewBox="0 0 240 200" aria-hidden="true">
      <path {...P} className="ink" d="M28 38 C 80 35, 150 37, 196 34 C 199 74, 197 118, 200 154 C 146 157, 84 155, 31 158 C 29 118, 31 76, 28 38" />
      <path {...P} className="ink" d="M29 58 C 90 56, 150 58, 197 56" />
      <path className="fill-red" d="M38 44 a4 4 0 1 0 0.1 0 Z M50 44 a4 4 0 1 0 0.1 0 Z" />
      <path className="fill-blue" d="M44 72 C 70 70, 92 71, 112 73 C 113 92, 111 112, 113 128 C 90 129, 66 127, 45 129 C 43 110, 46 90, 44 72 Z" />
      <path {...P} className="ink" d="M126 76 C 145 75, 160 77, 178 75 M 126 92 C 140 91, 152 93, 168 92 M 126 108 C 142 107, 158 109, 174 108" />
      <path {...P} className="ink" d="M46 142 C 70 141, 92 143, 112 141" />
      <path className="fill-red" d="M176 172 L 190 150 L 198 158 Z" />
      <path {...P} className="ink" d="M190 150 C 205 128, 220 104, 232 84 L 240 92 C 228 112, 213 136, 198 158 Z M 176 172 L 190 150 M 176 172 L 198 158" />
      <path {...P} className="ink ink--red" d="M206 26 C 212 22, 220 24, 222 30 M 214 14 L 216 20" />
    </svg>
  );
}

export function DoodleBuild() {
  return (
    <svg className="doodle" viewBox="0 0 240 200" aria-hidden="true">
      <path {...P} className="ink" d="M48 40 C 100 37, 150 39, 192 37 C 194 74, 192 108, 194 140 C 146 142, 98 140, 50 142 C 48 108, 50 72, 48 40" />
      <path {...P} className="ink" d="M24 162 C 30 152, 40 144, 50 142 L 194 140 C 206 144, 214 152, 220 162 C 160 165, 90 163, 24 162 Z" />
      <path {...P} className="ink" d="M104 153 C 116 152, 128 154, 138 153" />
      <path {...P} className="ink ink--blue" d="M86 70 L 68 88 L 86 106" />
      <path {...P} className="ink ink--blue" d="M152 70 L 170 88 L 152 106" />
      <path {...P} className="ink" d="M128 64 L 110 112" />
      <path className="fill-red" d="M134 118 L 150 118 L 150 124 L 134 124 Z" />
      <path {...P} className="ink ink--red" d="M206 28 L 210 46 M 220 34 L 210 46 M 196 44 L 210 46" />
      <path {...P} className="ink" d="M14 182 C 70 178, 160 184, 228 179" />
    </svg>
  );
}
