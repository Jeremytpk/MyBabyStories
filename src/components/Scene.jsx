import { TOKENS } from "../constants";

// Small, reusable flat-vector scenes. One consistent visual language
// (rounded blobs, soft palette, no harsh outlines) used everywhere:
// hero, library covers, and page illustrations.
export function Scene({ kind = "moon", style }) {
  const bgFor = {
    moon: `${TOKENS.bg}`, space: `${TOKENS.bgDeep}`, ocean: "#4A7B93",
    forest: "#3C5C4A", meadow: "#7CA85C", home: "#C9915A",
    friends: "#B77D8E", garden: "#6FA678",
  }[kind] || TOKENS.bg;

  const inner = () => {
    switch (kind) {
      case "moon":
        return (<>
          <circle cx="150" cy="45" r="26" fill={TOKENS.starlight} />
          <circle cx="140" cy="38" r="22" fill={bgFor} />
          {[[30,30],[60,70],[200,25],[230,60],[180,90],[40,90]].map(([x,y],i)=>(
            <circle key={i} cx={x} cy={y} r="2.2" fill={TOKENS.starlight} opacity="0.8" />
          ))}
        </>);
      case "forest":
        return (<>
          <circle cx="235" cy="30" r="18" fill={TOKENS.gold} />
          {[[60,90],[110,80],[170,95],[210,75]].map(([x,y],i)=>(
            <g key={i}>
              <rect x={x-4} y={y+10} width="8" height="22" rx="2" fill="#5C3D2E" />
              <circle cx={x} cy={y} r="24" fill={TOKENS.leaf} />
              <circle cx={x-10} cy={y+8} r="16" fill={TOKENS.leaf} opacity="0.85" />
            </g>
          ))}
        </>);
      case "ocean":
        return (<>
          <circle cx="230" cy="35" r="20" fill={TOKENS.gold} />
          <path d="M0 100 Q 40 85 80 100 T 160 100 T 240 100 T 300 100 V140 H0 Z" fill="#3E6D85" />
          <path d="M0 115 Q 40 100 80 115 T 160 115 T 240 115 T 300 115 V140 H0 Z" fill="#356078" />
          <polygon points="120,60 140,95 100,95" fill={TOKENS.paper} />
          <rect x="118" y="45" width="3" height="30" fill="#5C3D2E" />
        </>);
      case "meadow":
        return (<>
          <circle cx="235" cy="30" r="20" fill={TOKENS.gold} />
          <ellipse cx="150" cy="140" rx="180" ry="50" fill="#5C9048" />
          {[50,90,140,190,230].map((x,i)=>(
            <circle key={i} cx={x} cy={112 - (i%2)*6} r="6" fill={i%2? TOKENS.coral : TOKENS.starlight} />
          ))}
        </>);
      case "space":
        return (<>
          {[[20,20],[50,60],[90,15],[140,40],[190,20],[230,55],[260,90],[70,90],[210,100]].map(([x,y],i)=>(
            <circle key={i} cx={x} cy={y} r="2" fill={TOKENS.starlight} opacity="0.9" />
          ))}
          <circle cx="220" cy="70" r="16" fill={TOKENS.coral} />
          <ellipse cx="220" cy="70" rx="28" ry="6" fill="none" stroke={TOKENS.gold} strokeWidth="2" />
          <polygon points="90,60 105,100 75,100" fill={TOKENS.starlight} />
          <circle cx="90" cy="55" r="10" fill={TOKENS.starlight} />
        </>);
      case "home":
        return (<>
          <circle cx="235" cy="30" r="18" fill={TOKENS.gold} />
          <polygon points="110,60 160,25 210,60" fill="#8C5A3C" />
          <rect x="120" y="60" width="80" height="55" fill={TOKENS.paper} />
          <rect x="150" y="85" width="20" height="30" fill="#5C3D2E" />
          <circle cx="135" cy="85" r="7" fill={TOKENS.gold} opacity="0.8" />
          <circle cx="60" cy="100" r="20" fill={TOKENS.leaf} />
        </>);
      case "friends":
        return (<>
          <circle cx="230" cy="30" r="16" fill={TOKENS.gold} />
          <g>
            <circle cx="110" cy="90" r="30" fill="#C98A5E" />
            <circle cx="92" cy="65" r="10" fill="#C98A5E" />
            <circle cx="128" cy="65" r="10" fill="#C98A5E" />
          </g>
          <g>
            <circle cx="180" cy="95" r="26" fill="#E0B989" />
            <circle cx="164" cy="72" r="9" fill="#E0B989" />
            <circle cx="196" cy="72" r="9" fill="#E0B989" />
          </g>
          <path d="M140 55 q6 -10 12 0 q6 -10 12 0 q0 12 -12 18 q-12 -6 -12 -18 Z" fill={TOKENS.coral} />
        </>);
      case "garden":
        return (<>
          <circle cx="235" cy="28" r="18" fill={TOKENS.gold} />
          <ellipse cx="150" cy="140" rx="180" ry="45" fill="#5C9048" />
          {[70,120,170,210].map((x,i)=>(
            <g key={i}>
              <rect x={x-2} y="95" width="4" height="25" fill={TOKENS.leaf} />
              {[0,72,144,216,288].map((ang,j)=>(
                <ellipse key={j} cx={x + 10*Math.cos(ang*Math.PI/180)} cy={90 + 10*Math.sin(ang*Math.PI/180)} rx="7" ry="4"
                  fill={[TOKENS.coral, TOKENS.starlight, TOKENS.sky][i%3]} transform={`rotate(${ang} ${x} 90)`} />
              ))}
              <circle cx={x} cy="90" r="4" fill={TOKENS.gold} />
            </g>
          ))}
          <ellipse cx="200" cy="55" rx="10" ry="6" fill={TOKENS.sky} transform="rotate(20 200 55)" />
          <ellipse cx="212" cy="50" rx="10" ry="6" fill={TOKENS.coral} transform="rotate(-15 212 50)" />
        </>);
      default:
        return null;
    }
  };

  return (
    <svg viewBox="0 0 300 150" style={{ width: "100%", height: "100%", display: "block", ...style }}>
      <rect width="300" height="150" fill={bgFor} />
      {inner()}
    </svg>
  );
}

export function HeroScene() {
  return (
    <svg viewBox="0 0 480 320" style={{ width: "100%", maxWidth: 420, height: "auto", margin: "0 auto", display: "block" }}>
      <defs>
        <radialGradient id="glow" cx="50%" cy="40%" r="60%">
          <stop offset="0%" stopColor={TOKENS.gold} stopOpacity="0.35" />
          <stop offset="100%" stopColor={TOKENS.gold} stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="240" cy="160" r="150" fill="url(#glow)" />
      <circle cx="380" cy="55" r="30" fill={TOKENS.starlight} />
      <circle cx="368" cy="46" r="25" fill={TOKENS.bg} opacity="0" />
      {[[40,40],[90,80],[150,30],[420,120],[60,140],[300,40],[430,190]].map(([x,y],i)=>(
        <circle key={i} cx={x} cy={y} r="2.4" fill={TOKENS.starlight} opacity="0.8" />
      ))}
      {/* open book */}
      <path d="M240 260 L120 245 L120 160 Q180 150 240 168 Z" fill={TOKENS.paper} />
      <path d="M240 260 L360 245 L360 160 Q300 150 240 168 Z" fill="#EFE3C8" />
      <line x1="240" y1="168" x2="240" y2="260" stroke={TOKENS.gold} strokeWidth="2" opacity="0.5" />
      {[0,1,2].map(i=>(
        <line key={i} x1={140+i*14} y1={190+i*4} x2={215} y2={185+i*3} stroke={TOKENS.ink} strokeOpacity="0.15" strokeWidth="2" />
      ))}
      {/* child silhouette */}
      <circle cx="240" cy="120" r="26" fill="#C98A5E" />
      <path d="M205 235 Q210 165 240 160 Q270 165 275 235 Z" fill={TOKENS.coral} />
      {/* cat */}
      <g>
        <ellipse cx="330" cy="245" rx="22" ry="14" fill="#5C4A66" />
        <circle cx="352" cy="235" r="10" fill="#5C4A66" />
        <polygon points="345,226 349,214 352,227" fill="#5C4A66" />
        <polygon points="356,226 360,214 361,228" fill="#5C4A66" />
      </g>
    </svg>
  );
}
