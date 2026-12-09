import React, { useMemo } from 'react';

function createRng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

interface BranchSpec {
  from: [number, number];
  c1: [number, number];
  c2: [number, number];
  to: [number, number];
  leaves?: number;
  blooms?: number;
  scale?: number;
}

function generateBranchElements(seed: number, spec: BranchSpec) {
  const { from, c1, c2, to, leaves = 9, blooms = 0, scale = 1 } = spec;
  const r = createRng(seed);

  const at = (t: number): [number, number, number] => {
    const u = 1 - t;
    const x =
      u * u * u * from[0] +
      3 * u * u * t * c1[0] +
      3 * u * t * t * c2[0] +
      t * t * t * to[0];
    const y =
      u * u * u * from[1] +
      3 * u * u * t * c1[1] +
      3 * u * t * t * c2[1] +
      t * t * t * to[1];
    const dx =
      3 * u * u * (c1[0] - from[0]) +
      6 * u * t * (c2[0] - c1[0]) +
      3 * t * t * (to[0] - c2[0]);
    const dy =
      3 * u * u * (c1[1] - from[1]) +
      6 * u * t * (c2[1] - c1[1]) +
      3 * t * t * (to[1] - c2[1]);
    return [x, y, (Math.atan2(dy, dx) * 180) / Math.PI + 90];
  };

  const leafItems: { x: number; y: number; rot: number; L: number; W: number; tone: string; i: number }[] = [];
  for (let i = 0; i < leaves; i++) {
    const t = 0.08 + (i / leaves) * 0.88;
    const [x, y, ang] = at(t);
    const side = i % 2 ? 1 : -1;
    const L = (78 - t * 38 + r() * 14) * scale;
    const tone = ['a', 'b', 'c'][Math.floor(r() * 3)];
    leafItems.push({
      x,
      y,
      rot: ang + side * (38 + r() * 18),
      L,
      W: L * 0.3,
      tone,
      i,
    });
  }
  const [tx, ty, ta] = at(1);
  leafItems.push({ x: tx, y: ty, rot: ta, L: 46 * scale, W: 13 * scale, tone: 'a', i: leaves });

  const bloomItems: { x: number; y: number; rot: number; R: number; j: number }[] = [];
  for (let i = 0; i < blooms; i++) {
    const [x, y] = at(0.25 + i * (0.6 / Math.max(1, blooms - 1)));
    const off = (i % 2 ? 1 : -1) * 22 * scale;
    bloomItems.push({
      x: x + off,
      y: y - 10 * scale,
      rot: r() * 70,
      R: (16 + r() * 7) * scale,
      j: i,
    });
  }

  return {
    stemPath: `M${from[0]} ${from[1]}C${c1[0]} ${c1[1]} ${c2[0]} ${c2[1]} ${to[0]} ${to[1]}`,
    strokeWidth: 2.6 * scale,
    leafItems,
    bloomItems,
  };
}

const LeafShape: React.FC<{ L: number; W: number; tone: string }> = ({ L, W, tone }) => (
  <>
    <path
      d={`M0 0C${W * 0.95} ${-L * 0.22} ${W * 0.85} ${-L * 0.72} 0 ${-L}C${-W * 0.85} ${-L * 0.72} ${-W * 0.95} ${-L * 0.22} 0 0Z`}
      fill={`url(#lf-${tone})`}
    />
    <path
      d={`M0 0Q${W * 0.1} ${-L * 0.5} 0 ${-L * 0.96}`}
      stroke="#E4ECD6"
      strokeOpacity={0.55}
      strokeWidth={1.1}
      fill="none"
    />
    {[0.28, 0.48, 0.68].map((t) => (
      <path
        key={t}
        d={`M0 ${-L * t}q${W * 0.45} ${-L * 0.06} ${W * 0.66} ${-L * 0.17}M0 ${-L * t}q${-W * 0.45} ${-L * 0.06} ${-W * 0.66} ${-L * 0.17}`}
        stroke="#E4ECD6"
        strokeOpacity={0.28}
        strokeWidth={0.7}
        fill="none"
      />
    ))}
  </>
);

const FlowerShape: React.FC<{ R: number }> = ({ R }) => (
  <>
    {[0, 72, 144, 216, 288].map((a) => (
      <path
        key={a}
        transform={`rotate(${a})`}
        d={`M0 0C${R * 0.62} ${-R * 0.18} ${R * 0.72} ${-R * 0.92} 0 ${-R}C${-R * 0.72} ${-R * 0.92} ${-R * 0.62} ${-R * 0.18} 0 0Z`}
        fill="url(#petal)"
      />
    ))}
    <circle r={R * 0.2} fill="#E7C46E" />
    {[0, 60, 120, 180, 240, 300].map((a) => (
      <circle key={a} transform={`rotate(${a})`} cx={0} cy={-R * 0.3} r={1.3} fill="#C99A3E" />
    ))}
  </>
);

const BranchGroup: React.FC<{ seed: number; spec: BranchSpec }> = ({ seed, spec }) => {
  const data = useMemo(() => generateBranchElements(seed, spec), [seed, spec]);
  return (
    <>
      <path
        className="stem"
        pathLength={1}
        d={data.stemPath}
        stroke="#5E6F45"
        strokeWidth={data.strokeWidth}
        fill="none"
        strokeLinecap="round"
      />
      {data.leafItems.map((lf) => (
        <g key={`lf-${lf.i}`} transform={`translate(${lf.x.toFixed(1)} ${lf.y.toFixed(1)}) rotate(${lf.rot.toFixed(1)})`}>
          <g className="lf" style={{ '--i': lf.i } as React.CSSProperties}>
            <LeafShape L={lf.L} W={lf.W} tone={lf.tone} />
          </g>
        </g>
      ))}
      {data.bloomItems.map((bl) => (
        <g key={`bl-${bl.j}`} transform={`translate(${bl.x.toFixed(1)} ${bl.y.toFixed(1)}) rotate(${bl.rot.toFixed(0)})`}>
          <g className="bl" style={{ '--j': bl.j } as React.CSSProperties}>
            <FlowerShape R={bl.R} />
          </g>
        </g>
      ))}
    </>
  );
};

export const GlobalLeafDefs: React.FC = () => (
  <svg className="absolute h-0 w-0 pointer-events-none" aria-hidden="true">
    <defs>
      <linearGradient id="lf-a" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#8DA57A" />
        <stop offset="0.5" stopColor="#728B5F" />
        <stop offset="1" stopColor="#566D45" />
      </linearGradient>
      <linearGradient id="lf-b" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#9DB288" />
        <stop offset="0.5" stopColor="#7E976B" />
        <stop offset="1" stopColor="#60784E" />
      </linearGradient>
      <linearGradient id="lf-c" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#7F9A6E" />
        <stop offset="0.5" stopColor="#647F53" />
        <stop offset="1" stopColor="#46603A" />
      </linearGradient>
      <radialGradient id="petal" cx="50%" cy="85%" r="90%">
        <stop offset="0" stopColor="#FFFFFF" />
        <stop offset="0.55" stopColor="#FBE6E8" />
        <stop offset="1" stopColor="#EDBDC5" />
      </radialGradient>
      <filter id="leaf-shadow" x="-10%" y="-10%" width="120%" height="120%">
        <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#3A4A2A" floodOpacity="0.22" />
      </filter>
    </defs>
  </svg>
);

export const BotanicalSprig: React.FC<{
  positionClass: string;
  seed: number;
  blooms?: number;
}> = ({ positionClass, seed, blooms = 2 }) => (
  <div className={`sprig pointer-events-none absolute z-[1] ${positionClass}`} data-sprig aria-hidden="true">
    <svg viewBox="0 0 400 400" className="block h-auto w-full overflow-visible">
      <g
        className="sway"
        filter="url(#leaf-shadow)"
        style={{ animationDelay: `-${(seed % 7) * 0.9}s` }}
      >
        <BranchGroup
          seed={seed}
          spec={{ from: [6, 400], c1: [80, 300], c2: [170, 250], to: [330, 170], leaves: 10, blooms }}
        />
        <BranchGroup
          seed={seed + 3}
          spec={{ from: [0, 336], c1: [60, 300], c2: [120, 300], to: [210, 330], leaves: 5, scale: 0.75 }}
        />
      </g>
    </svg>
  </div>
);

export const StoryFoliage: React.FC<{ flipped?: boolean }> = ({ flipped }) => (
  <>
    <svg
      className={`fg fg-leaves pointer-events-none absolute bottom-[-18%] w-[88%] opacity-95 fg-leaves-mask ${
        flipped ? 'right-[-26%] left-auto -scale-x-100' : 'left-[-26%]'
      }`}
      viewBox="0 0 400 400"
      aria-hidden="true"
    >
      <g className="sway" filter="url(#leaf-shadow)">
        <BranchGroup
          seed={7}
          spec={{ from: [10, 400], c1: [80, 300], c2: [170, 250], to: [330, 170], leaves: 11, blooms: 2 }}
        />
        <BranchGroup
          seed={19}
          spec={{ from: [0, 330], c1: [60, 300], c2: [120, 300], to: [210, 330], leaves: 6, scale: 0.8 }}
        />
      </g>
    </svg>
    <svg
      className={`fg fg-blooms pointer-events-none absolute top-[-14%] w-[72%] opacity-90 fg-blooms-mask ${
        flipped ? 'left-[-20%] right-auto -scale-x-100' : 'right-[-20%]'
      }`}
      viewBox="0 0 400 400"
      aria-hidden="true"
    >
      <g className="sway sway-tr" filter="url(#leaf-shadow)">
        <BranchGroup
          seed={29}
          spec={{ from: [400, 10], c1: [330, 60], c2: [260, 90], to: [150, 170], leaves: 8, blooms: 3, scale: 0.85 }}
        />
      </g>
    </svg>
  </>
);

const PuffCloudSvg: React.FC<{ seed: number; w: number; h: number }> = ({ seed, w, h }) => {
  const { puffs, clipId } = useMemo(() => {
    const r = createRng(seed);
    const items: { cx: number; cy: number; rad: number }[] = [];
    const n = 9 + Math.floor(r() * 4);
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n;
      const peak = Math.sin(t * Math.PI) ** 0.7;
      const rad = 30 + peak * (50 + r() * 50);
      const x = 50 + t * (w - 100) + (r() - 0.5) * 36;
      const y = h * 0.62 - peak * (40 + r() * 46);
      items.push({ cx: x, cy: y, rad });
      items.push({ cx: x + (r() - 0.5) * 40, cy: h * 0.7 + r() * 14, rad: rad * 0.62 });
    }
    const towers = 2 + Math.floor(r() * 3);
    for (let i = 0; i < towers; i++) {
      const x = w * (0.22 + r() * 0.56);
      const rad = 38 + r() * 46;
      const y = h * 0.62 - (70 + r() * 70);
      items.push({ cx: x, cy: Math.max(rad + 6, y), rad });
      items.push({ cx: x + rad * 0.7, cy: Math.max(rad, y + rad * 0.5), rad: rad * 0.7 });
    }
    return { puffs: items, clipId: `pc-${seed}` };
  }, [seed, w, h]);

  const P = 90;
  return (
    <svg
      className="block w-[118%] max-w-none h-auto -ml-[9%] pointer-events-none select-none"
      viewBox={`${-P} ${-P} ${w + P * 2} ${h + P}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`cb-${seed}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FBF8F4" />
          <stop offset="0.5" stopColor="#EFE8E6" />
          <stop offset="0.8" stopColor="#DCD3DB" />
          <stop offset="1" stopColor="#CBC2D0" />
        </linearGradient>
        <radialGradient id={`pl-${seed}`} cx="40%" cy="32%" r="78%">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity="0.8" />
          <stop offset="0.5" stopColor="#FFFCF7" stopOpacity="0.4" />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`cu-${seed}`} cx="50%" cy="60%" r="60%">
          <stop offset="0" stopColor="#B9AFC4" stopOpacity="0.55" />
          <stop offset="1" stopColor="#B9AFC4" stopOpacity="0" />
        </radialGradient>
        <filter id={`cs-${seed}`} x="-15%" y="-25%" width="130%" height="150%">
          <feTurbulence type="fractalNoise" baseFrequency="0.013" numOctaves="3" seed="8" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="22" xChannelSelector="R" yChannelSelector="G" />
          <feGaussianBlur stdDeviation="3.6" />
        </filter>
        <clipPath id={clipId}>
          {puffs.map((p, idx) => (
            <circle key={idx} cx={p.cx.toFixed(0)} cy={p.cy.toFixed(0)} r={p.rad.toFixed(0)} />
          ))}
        </clipPath>
      </defs>
      <g filter={`url(#cs-${seed})`}>
        <g clipPath={`url(#${clipId})`}>
          <rect x="-60" y="-160" width={w + 120} height={h + 220} fill={`url(#cb-${seed})`} />
          <g fill={`url(#pl-${seed})`}>
            {puffs.map((p, idx) => (
              <circle key={idx} cx={p.cx.toFixed(0)} cy={p.cy.toFixed(0)} r={p.rad.toFixed(0)} />
            ))}
          </g>
          <ellipse cx={w / 2} cy={h * 0.86} rx={w * 0.48} ry={h * 0.2} fill={`url(#cu-${seed})`} />
        </g>
      </g>
    </svg>
  );
};

export const SkyBackdrop: React.FC = () => (
  <div className="cs-wrap absolute inset-x-0 top-0 h-[480px] sm:h-[620px] overflow-hidden">
    <div className="cs-sky absolute inset-0" />
    <div className="cs-far absolute inset-0 will-change-transform">
      <div className="absolute left-[-6%] top-[8%] w-[34%]">
        <PuffCloudSvg seed={3} w={600} h={280} />
      </div>
      <div className="absolute left-[26%] top-[2%] w-[26%]">
        <PuffCloudSvg seed={17} w={520} h={260} />
      </div>
      <div className="absolute left-[52%] top-[10%] w-[24%]">
        <PuffCloudSvg seed={23} w={500} h={250} />
      </div>
      <div className="absolute right-[-8%] top-[4%] w-[34%]">
        <PuffCloudSvg seed={29} w={620} h={280} />
      </div>
    </div>
    <div className="cs-mid absolute inset-0 will-change-transform">
      <div className="absolute left-[-10%] top-[30%] w-[46%]">
        <PuffCloudSvg seed={41} w={720} h={320} />
      </div>
      <div className="absolute left-[30%] top-[36%] w-[40%]">
        <PuffCloudSvg seed={47} w={700} h={300} />
      </div>
      <div className="absolute right-[-10%] top-[28%] w-[46%]">
        <PuffCloudSvg seed={53} w={740} h={320} />
      </div>
    </div>
  </div>
);

export const NearPartingClouds: React.FC = () => (
  <div className="pointer-events-none absolute inset-x-0 top-[250px] sm:top-[330px] z-[2] h-[420px] will-change-transform" aria-hidden="true">
    <div className="cs-left absolute bottom-0 left-[-12%] w-[72%] will-change-transform">
      <PuffCloudSvg seed={61} w={900} h={380} />
    </div>
    <div className="cs-right absolute bottom-[10px] right-[-12%] w-[72%] will-change-transform">
      <PuffCloudSvg seed={73} w={900} h={380} />
    </div>
    <div className="cs-centre absolute bottom-[-30px] left-[18%] w-[64%] will-change-transform">
      <PuffCloudSvg seed={87} w={1000} h={340} />
    </div>
  </div>
);

export const DriftingPetals: React.FC<{ count: number }> = ({ count }) => (
  <div className="petals pointer-events-none absolute inset-0 z-0 overflow-hidden" aria-hidden="true">
    {Array.from({ length: count }, (_, i) => (
      <i
        key={i}
        style={{
          left: `${(i * 37 + 9) % 100}%`,
          animationDelay: `-${(i * 2.3).toFixed(1)}s`,
          animationDuration: `${14 + (i % 3) * 4}s`,
        }}
      />
    ))}
  </div>
);

export const WaxSealEmblem: React.FC<{ groomInitial: string; brideInitial?: string }> = ({
  groomInitial,
  brideInitial = '',
}) => (
  <svg viewBox="0 0 200 200" className="seal-svg h-full w-full block" aria-hidden="true">
    <defs>
      <radialGradient id="wax-gold-outer" cx="38%" cy="32%" r="68%">
        <stop offset="0%" stopColor="#E6C988" />
        <stop offset="35%" stopColor="#C89F52" />
        <stop offset="72%" stopColor="#9B7230" />
        <stop offset="100%" stopColor="#6D4D1C" />
      </radialGradient>
      <radialGradient id="wax-gold-inner" cx="62%" cy="66%" r="68%">
        <stop offset="0%" stopColor="#D9B467" />
        <stop offset="55%" stopColor="#A98038" />
        <stop offset="100%" stopColor="#7C5A22" />
      </radialGradient>
      <linearGradient id="wax-rim" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#F7E4B4" stopOpacity="0.8" />
        <stop offset="50%" stopColor="#B88B42" stopOpacity="0.25" />
        <stop offset="100%" stopColor="#583B10" stopOpacity="0.6" />
      </linearGradient>
    </defs>
    {/* Organic scalloped wax rim */}
    <path
      d="M100 10 C114 8, 127 15, 138 14 C150 13, 161 25, 171 33 C181 42, 187 56, 190 70 C193 84, 192 98, 189 112 C186 126, 184 142, 173 153 C163 165, 151 175, 137 181 C124 187, 110 190, 96 189 C82 188, 68 187, 55 180 C43 173, 30 164, 22 151 C14 139, 10 124, 11 109 C12 94, 10 79, 15 65 C20 51, 29 38, 41 29 C53 20, 67 14, 81 12 C88 11, 94 11, 100 10 Z"
      fill="url(#wax-gold-outer)"
    />
    <circle cx="100" cy="100" r="68" fill="url(#wax-gold-inner)" stroke="url(#wax-rim)" strokeWidth="3.5" />
    <circle cx="100" cy="100" r="60" fill="none" stroke="#F4DFA8" strokeOpacity="0.4" strokeWidth="1" />
    <text
      x="100"
      y={brideInitial ? '112' : '117'}
      textAnchor="middle"
      fill="#F7E8C3"
      fillOpacity="0.92"
      style={{
        fontFamily: 'var(--serif)',
        fontStyle: 'italic',
        fontWeight: 500,
        fontSize: brideInitial ? '42px' : '54px',
        letterSpacing: '0.04em',
      }}
    >
      {brideInitial ? (
        <>
          {groomInitial}&amp;{brideInitial}
        </>
      ) : (
        groomInitial
      )}
    </text>
  </svg>
);
