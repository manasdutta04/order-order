import type { JudgeId } from "@/lib/court/types";

const INK = "#14150f";
const FACE = "M136 150C136 88 264 88 264 150C264 214 236 262 200 262C164 262 136 214 136 150Z";

const LOOK: Record<JudgeId, { skin: string; shade: string }> = {
  mummy: { skin: "#c58455", shade: "#8f5630" },
  ca: { skin: "#b37747", shade: "#7d4c28" },
  dost: { skin: "#a3683f", shade: "#6d4022" },
};

/** Each judge, in the black coat and white bands of an Indian court. */
export function JudgePortrait({ judge, talking = false, className = "" }: { judge: JudgeId; talking?: boolean; className?: string }) {
  const { skin, shade } = LOOK[judge];
  return (
    <svg viewBox="0 0 400 420" aria-hidden="true" className={`${talking ? "talking" : ""} ${className}`}>
      {judge === "mummy" && <MummyBack />}
      {judge === "dost" && <path d="M126 300C112 236 150 226 200 226S288 236 274 300" fill="none" stroke="#3d4fb8" strokeWidth="16" />}
      {judge === "ca" && (
        <g fill={skin}>
          <ellipse cx="134" cy="176" rx="13" ry="20" />
          <ellipse cx="266" cy="176" rx="13" ry="20" />
        </g>
      )}

      <path d="M168 228h64v66l-32 34-32-34z" fill={shade} />
      <path d="M14 420C18 338 70 308 146 286L200 344L254 286C330 308 382 338 386 420Z" fill={INK} />
      <path d="M184 320H216L252 420H148Z" fill="#2c2e26" />
      {/* Collar and bands */}
      <g fill="#fff">
        <path d="M160 274L200 324L178 346L142 288Z" />
        <path d="M240 274L200 324L222 346L258 288Z" />
        <path d="M196 326L176 400L196 404L200 344Z" />
        <path d="M204 326L224 400L204 404L200 344Z" />
      </g>

      <path d={FACE} fill={skin} />
      {judge === "mummy" && <Mummy shade={shade} />}
      {judge === "ca" && <Uncle shade={shade} />}
      {judge === "dost" && <Dost shade={shade} />}
    </svg>
  );
}

/** Eyes that look sideways at you. */
function Eyes({ look }: { look: number }) {
  return (
    <g className="eyes">
      {[172, 228].map((x) => (
        <g key={x}>
          <path d={`M${x - 15} 171C${x - 8} 160 ${x + 8} 160 ${x + 15} 171C${x + 8} 180 ${x - 8} 180 ${x - 15} 171Z`} fill="#fff" />
          <circle cx={x + look} cy="170" r="7.2" fill={INK} />
          <path d={`M${x - 17} 171C${x - 9} 158 ${x + 9} 158 ${x + 17} 171`} fill="none" stroke={INK} strokeWidth="4.5" strokeLinecap="round" />
        </g>
      ))}
    </g>
  );
}

function Nose({ shade }: { shade: string }) {
  return <path d="M202 176C201 190 192 200 194 207C198 212 206 211 210 207" fill="none" stroke={shade} strokeWidth="4" strokeLinecap="round" />;
}

function MummyBack() {
  return (
    <g>
      <ellipse cx="200" cy="58" rx="48" ry="36" fill="#241c18" />
      <path d="M122 166C110 66 290 66 278 166C280 190 272 206 262 212H138C128 206 120 190 122 166Z" fill="#241c18" />
    </g>
  );
}

function Mummy({ shade }: { shade: string }) {
  return (
    <g>
      <path d="M200 98C162 98 142 124 135 184C122 140 132 94 200 92C268 94 278 140 265 184C258 124 238 98 200 98Z" fill="#241c18" />
      <g fill="#fff">
        {[
          [148, 78],
          [161, 87],
          [176, 93],
          [192, 96],
          [208, 96],
          [224, 93],
          [239, 87],
          [252, 78],
        ].map(([x, y]) => (
          <circle key={x} cx={x} cy={y} r="8.5" />
        ))}
      </g>
      <circle cx="200" cy="140" r="6.5" fill="#8e1b4c" />
      <g fill="none" stroke="#241c18" strokeWidth="6" strokeLinecap="round">
        <path d="M154 152C162 142 176 141 187 149" />
        <path d="M213 144C224 134 238 136 246 147" />
      </g>
      <Eyes look={5} />
      <Nose shade={shade} />
      <circle cx="190" cy="205" r="3" fill="#ffd257" />
      <path className="lips" d="M182 231C190 226 196 229 200 230C204 229 210 226 218 231C210 239 190 239 182 231Z" fill="#8e2f35" />
      {/* Ears */}
      <ellipse cx="135" cy="188" rx="9" ry="16" fill="#c58455" />
      <ellipse cx="265" cy="188" rx="9" ry="16" fill="#c58455" />
      <g fill="#ffd257">
        <circle cx="137" cy="208" r="5" />
        <path d="M128 216h18l-9 18z" />
        <circle cx="263" cy="208" r="5" />
        <path d="M254 216h18l-9 18z" />
      </g>
      {/* The pallu goes over the coat */}
      <path d="M262 288C334 310 382 338 386 420H262C312 384 306 326 262 288Z" fill="#8e1b4c" />
      <path d="M262 288C306 326 312 384 262 420" fill="none" stroke="#ffd257" strokeWidth="9" />
    </g>
  );
}

function Uncle({ shade }: { shade: string }) {
  return (
    <g>
      <path d="M130 172C116 98 152 66 206 66C262 66 286 104 270 172C268 146 262 126 246 112C214 124 180 118 158 104C142 120 136 142 130 172Z" fill="#8d9089" />
      <g fill="none" stroke="#6d706a" strokeWidth="8" strokeLinecap="round">
        <path d="M154 144L188 146" />
        <path d="M212 146L246 144" />
      </g>
      <Eyes look={0} />
      <g fill="#fff" fillOpacity="0.2" stroke={INK} strokeWidth="6">
        <rect x="146" y="152" width="48" height="37" rx="13" />
        <rect x="206" y="152" width="48" height="37" rx="13" />
        <path d="M194 166C197 162 203 162 206 166M146 164L134 160M254 164L266 160" fill="none" />
      </g>
      <Nose shade={shade} />
      <path className="lips" d="M184 238H216V243H184Z" fill={shade} />
      <path d="M200 215C184 206 160 214 150 234C172 238 190 236 200 228C210 236 228 238 250 234C240 214 216 206 200 215Z" fill="#8d9089" />
      {/* Never without a pen */}
      <path d="M306 334h7v26h-7z" fill="#ffd257" />
      <path d="M292 356h38v30h-38z" fill="#2c2e26" />
    </g>
  );
}

function Dost({ shade }: { shade: string }) {
  return (
    <g>
      <path d="M135 168C136 240 166 276 200 276C234 276 264 240 265 168C258 202 246 214 226 213C212 208 188 208 174 213C154 214 142 202 135 168Z" fill="#1d1917" />
      <path d="M130 162C112 92 140 40 216 36C274 34 296 84 270 162C266 134 256 118 240 112C206 122 170 112 152 116C140 126 134 142 130 162Z" fill="#1d1917" />
      <g fill="none" stroke="#1d1917" strokeWidth="8.5" strokeLinecap="round">
        <path d="M154 151L188 152" />
        <path d="M212 142C224 132 238 133 247 141" />
      </g>
      <Eyes look={-4} />
      <Nose shade={shade} />
      <path className="lips" d="M182 232C196 240 212 238 222 226C220 244 192 250 182 232Z" fill="#fff" />
      <g fill="#3d4fb8">
        <rect x="104" y="280" width="38" height="58" rx="17" />
        <rect x="258" y="280" width="38" height="58" rx="17" />
      </g>
      <g fill="#ffb800">
        <circle cx="123" cy="309" r="8" />
        <circle cx="277" cy="309" r="8" />
      </g>
    </g>
  );
}
