import type { JudgeId } from "@/lib/court/types";

/** Eyes and frames. The coat takes the ink of whichever judge's colours surround it. */
const INK = "#17120f";
const FACE = "M136 150C136 88 264 88 264 150C264 214 236 262 200 262C164 262 136 214 136 150Z";

const LOOK: Record<JudgeId, { skin: string; shade: string }> = {
  mummy: { skin: "#c58455", shade: "#8f5630" },
  ca: { skin: "#b37747", shade: "#7d4c28" },
  dost: { skin: "#a3683f", shade: "#6d4022" },
  dadi: { skin: "#cf9a6c", shade: "#9c683f" },
  aunty: { skin: "#d19c6b", shade: "#9b653a" },
  vakil: { skin: "#ac7044", shade: "#744526" },
};

/** Each judge, in the black coat and white bands of an Indian court. */
export function JudgePortrait({ judge, talking = false, className = "" }: { judge: JudgeId; talking?: boolean; className?: string }) {
  const { skin, shade } = LOOK[judge];
  return (
    <svg viewBox="0 0 400 420" aria-hidden="true" className={`${talking ? "talking" : ""} ${className}`}>
      {judge === "mummy" && <MummyBack />}
      {judge === "dadi" && <DadiBack />}
      {judge === "aunty" && <path d="M104 232C76 196 98 150 104 128C112 66 152 40 204 40C258 40 290 70 298 130C304 152 324 196 296 232C280 250 262 246 256 240H144C138 246 120 250 104 232Z" fill="#4a2a1c" />}
      {judge === "vakil" && <path d="M124 190C104 104 138 42 210 40C276 40 296 108 276 190C274 200 266 206 260 204H140C134 206 126 200 124 190Z" fill="#1d1613" />}
      {judge === "dost" && <path d="M126 300C112 236 150 226 200 226S288 236 274 300" fill="none" stroke="#3d4fb8" strokeWidth="16" />}
      {judge === "ca" && (
        <g fill={skin}>
          <ellipse cx="134" cy="176" rx="13" ry="20" />
          <ellipse cx="266" cy="176" rx="13" ry="20" />
        </g>
      )}

      <path d="M168 228h64v66l-32 34-32-34z" fill={shade} />
      <path d="M14 420C18 338 70 308 146 286L200 344L254 286C330 308 382 338 386 420Z" fill="var(--ink)" />
      <path d="M184 320H216L252 420H148Z" fill="var(--ink-2)" />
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
      {judge === "dadi" && <Dadi shade={shade} />}
      {judge === "aunty" && <Aunty shade={shade} />}
      {judge === "vakil" && <Vakil shade={shade} />}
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
      <path d="M292 356h38v30h-38z" fill="var(--ink-2)" />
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

/** The pallu over her head, behind everything else. */
function DadiBack() {
  return (
    <g>
      <path d="M84 312C104 250 92 40 200 38C308 40 296 250 316 312Z" fill="#fff4e4" />
      <path d="M84 312C104 250 92 40 200 38C308 40 296 250 316 312" fill="none" stroke="#c2255c" strokeWidth="11" />
    </g>
  );
}

function Dadi({ shade }: { shade: string }) {
  return (
    <g>
      <path d="M200 92C160 90 140 122 134 186C116 130 134 78 200 76C266 78 284 130 266 186C260 122 240 90 200 92Z" fill="#e9e6e1" />
      <circle cx="200" cy="138" r="5" fill="#c2255c" />
      <g fill="none" stroke="#bdb8b0" strokeWidth="6" strokeLinecap="round">
        <path d="M156 148C164 141 177 141 187 147" />
        <path d="M213 147C223 141 236 141 244 148" />
      </g>
      <Eyes look={0} />
      <g fill="#fff" fillOpacity="0.18" stroke="#b98a2b" strokeWidth="4">
        <circle cx="172" cy="171" r="25" />
        <circle cx="228" cy="171" r="25" />
        <path d="M197 168C199 165 201 165 203 168M147 167L136 163M253 167L264 163" fill="none" />
      </g>
      <Nose shade={shade} />
      <circle cx="211" cy="203" r="3.5" fill="#ffd257" />
      <g fill="none" stroke={shade} strokeWidth="3" strokeLinecap="round" opacity="0.75">
        <path d="M172 212C166 218 164 226 167 233" />
        <path d="M228 212C234 218 236 226 233 233" />
        <path d="M184 118C194 115 206 115 216 118" />
      </g>
      <path className="lips" d="M180 228C190 236 210 236 220 228C216 242 184 242 180 228Z" fill="#a13f45" />
      {/* Front fall of the pallu */}
      <path d="M310 280C344 304 382 336 386 420H288C322 380 324 330 310 280Z" fill="#fff4e4" />
      <path d="M311 284C324 332 322 380 288 420" fill="none" stroke="#c2255c" strokeWidth="11" />
    </g>
  );
}

function Aunty({ shade }: { shade: string }) {
  return (
    <g>
      <path d="M130 184C120 116 142 74 210 74C264 76 280 124 270 184C262 152 250 130 226 112C202 132 164 134 146 132C138 146 134 164 130 184Z" fill="#4a2a1c" />
      {/* Sunglasses, parked */}
      <g fill={INK}>
        <rect x="134" y="66" width="60" height="37" rx="17" transform="rotate(-6 164 84)" />
        <rect x="206" y="62" width="60" height="37" rx="17" transform="rotate(6 236 80)" />
        <path d="M190 76H210V84H190Z" />
      </g>
      <g stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity="0.5">
        <path d="M150 92L162 76" />
        <path d="M222 88L234 72" />
      </g>
      <g fill="none" stroke="#38200f" strokeWidth="6" strokeLinecap="round">
        <path d="M154 146C162 132 178 130 188 141" />
        <path d="M213 146C223 140 236 141 246 150" />
      </g>
      <path d="M155 165C164 154 180 154 189 166M211 166C220 154 236 154 245 165" fill="none" stroke="#5b4bd6" strokeWidth="7" opacity="0.65" />
      <Eyes look={-5} />
      <Nose shade={shade} />
      <circle cx="222" cy="219" r="2.8" fill="#38200f" />
      <ellipse className="lips" cx="200" cy="233" rx="14" ry="9" fill="#c2185b" />
      <ellipse cx="200" cy="233" rx="5.5" ry="3" fill="#5c0c2c" />
      <g fill="none" stroke="#ffd257" strokeWidth="6">
        <circle cx="132" cy="222" r="17" />
        <circle cx="268" cy="222" r="17" />
      </g>
      <g fill="#fff">
        {[
          [152, 268],
          [163, 284],
          [178, 297],
          [200, 303],
          [222, 297],
          [237, 284],
          [248, 268],
        ].map(([x, y]) => (
          <circle key={x} cx={x} cy={y} r="8" stroke={shade} strokeWidth="1.5" />
        ))}
      </g>
    </g>
  );
}

function Vakil({ shade }: { shade: string }) {
  return (
    <g>
      <path d="M130 172C112 96 146 54 214 54C276 56 288 112 270 172C268 144 258 122 236 108C226 130 178 134 150 124C140 138 134 154 130 172Z" fill="#1d1613" />
      <path d="M130 160L148 164L146 216L134 200ZM270 160L252 164L254 216L266 200Z" fill="#1d1613" />
      <g fill="none" stroke="#1d1613" strokeWidth="9" strokeLinecap="round">
        <path d="M152 140L188 150" />
        <path d="M212 150L248 134" />
      </g>
      {/* Indoors, at night, always */}
      <g fill={INK} stroke="#ffd257" strokeWidth="4">
        <path d="M145 158H193C196 180 186 200 168 200C150 200 142 180 145 158Z" />
        <path d="M207 158H255C258 180 250 200 232 200C214 200 204 180 207 158Z" />
        <path d="M193 162H207" />
      </g>
      <g stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity="0.55">
        <path d="M158 188L174 168" />
        <path d="M221 188L237 168" />
      </g>
      <path d="M202 200C201 204 194 206 194 209C198 213 206 212 210 209" fill="none" stroke={shade} strokeWidth="4" strokeLinecap="round" />
      <path className="lips" d="M184 236C194 232 206 232 216 236C212 248 188 248 184 236Z" fill="#6e2323" />
      <path d="M200 219C188 210 170 218 158 230C150 236 142 230 142 222C134 236 146 248 162 242C178 238 192 236 200 229C208 236 222 238 238 242C254 248 266 236 258 222C258 230 250 236 242 230C230 218 212 210 200 219Z" fill="#1d1613" />
      {/* Collar up, for effect */}
      <path d="M118 300L128 236L170 300L142 330ZM282 300L272 236L230 300L258 330Z" fill="var(--ink-2)" />
    </g>
  );
}
