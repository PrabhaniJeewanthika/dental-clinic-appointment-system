import type { ReactNode } from "react";

const ENAMEL =
  "M80 34c-12-10-42-12-46 16-3 20 8 32 11 50 2 13 4 28 13 28 11 0 8-32 22-32s11 32 22 32c9 0 11-15 13-28 3-18 14-30 11-50-4-28-34-26-46-16z";
const GUM = "M8 118c22-16 40-6 72-6s50-10 72 6v24a8 8 0 0 1-8 8H16a8 8 0 0 1-8-8z";

/** One tooth, drawn in the 160 by 150 space every picture shares. */
export function ToothShape({ face = true, asleep = false }: { face?: boolean; asleep?: boolean }) {
  return (
    <>
      <path className="enamel" d={ENAMEL} />
      <path className="shine" d="M46 52c1-8 6-12 13-12" />
      {face && (
        <>
          {asleep ? (
            <path className="smile" d="M61 66c3 4 9 4 12 0M87 66c3 4 9 4 12 0" />
          ) : (
            <g className="eyes"><circle cx="67" cy="66" r="4" /><circle cx="93" cy="66" r="4" /></g>
          )}
          <path className="smile" d="M70 77c5 6 15 6 20 0" />
          <g className="cheeks"><circle cx="58" cy="76" r="5" /><circle cx="102" cy="76" r="5" /></g>
        </>
      )}
    </>
  );
}

const Brush = () => (
  <g className="brush">
    <rect className="handle" x="98" y="22" width="60" height="9" rx="4.5" />
    <rect className="bristles" x="66" y="31" width="30" height="11" rx="2" />
    <rect className="handle" x="62" y="22" width="40" height="9" rx="4.5" />
  </g>
);

const Sparkle = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <path className="sparkle" transform={`translate(${x} ${y}) scale(${s})`} d="M0-10 2.5-2.5 10 0 2.5 2.5 0 10-2.5 2.5-10 0-2.5-2.5z" />
);

/** The clinic's tooth: brushed while a patient is in the chair, resting when the chair is free. */
export function Tooth({ busy = false, happy = false }: { busy?: boolean; happy?: boolean }) {
  return (
    <svg className="tooth" viewBox="0 0 160 150" aria-hidden="true">
      <path className="gum" d={GUM} />
      <ToothShape asleep={!busy && !happy} />
      {busy && <Brush />}
      {happy && <><Sparkle x={26} y={30} /><Sparkle x={138} y={44} s={1.3} /><Sparkle x={124} y={16} s={0.8} /></>}
    </svg>
  );
}

const Small = ({ x, y, s, children }: { x: number; y: number; s: number; children: ReactNode }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>{children}</g>
);

const PICTURES: Record<string, { tint: string; art: ReactNode }> = {
  checkup: {
    tint: "sky",
    art: (
      <>
        <path className="gum" d={GUM} /><ToothShape />
        <g className="mirror">
          <path className="steel-line" d="M127 72 150 120" />
          <circle className="glass" cx="118" cy="52" r="21" />
          <path className="glint" d="M106 50c1-7 5-10 11-11" />
        </g>
      </>
    ),
  },
  cleaning: {
    tint: "mint",
    art: (
      <>
        <path className="gum" d={GUM} /><ToothShape /><Brush />
        <g className="bubbles"><circle cx="24" cy="52" r="8" /><circle cx="14" cy="32" r="5" /><circle cx="140" cy="70" r="7" /><circle cx="148" cy="52" r="4" /></g>
      </>
    ),
  },
  filling: {
    tint: "butter",
    art: (
      <>
        <path className="gum" d={GUM} /><ToothShape />
        <path className="patch" d="M83 33c8-7 23-9 31-1 4 5-1 12-8 12-6 0-8 5-14 4-7-1-14-10-9-15z" />
        <Sparkle x={134} y={24} s={1.1} />
      </>
    ),
  },
  root_canal: {
    tint: "rose",
    art: (
      <>
        <path className="gum" d={GUM} /><ToothShape face={false} />
        <path className="nerve" d="M62 58c4-9 32-9 36 0M64 58c0 18-6 34-6 56M96 58c0 18 6 34 6 56" />
        <path className="nerve-core" d="M64 58c0 18-6 34-6 56M96 58c0 18 6 34 6 56" />
      </>
    ),
  },
  extraction: {
    tint: "mint",
    art: (
      <>
        <path className="gum" d={GUM} /><ellipse className="socket" cx="80" cy="120" rx="30" ry="8" />
        <g className="lift"><Small x={14} y={-6} s={0.82}><ToothShape /></Small></g>
        <path className="motion" d="M22 88V62M34 98V80M138 88V62M126 98V80" />
      </>
    ),
  },
  plates: {
    tint: "sky",
    art: (
      <>
        <path className="wire" d="M22 72c-14 4-14 24 0 26M138 72c14 4 14 24 0 26" />
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const away = Math.abs(i - 2.5);
          return <rect key={i} className="enamel" x={21 + i * 20} y={66 + away * 2} width="18" height={42 - away * 5} rx="7" />;
        })}
        <path className="gum" d="M14 78C14 28 146 28 146 78c-8 10-14 2-20 0-6 6-14 2-20-3-8 5-16 3-26-2-10 5-18 7-26 2-6 5-14 9-20 3-6 2-12 10-20 0z" />
      </>
    ),
  },
  braces: {
    tint: "rose",
    art: (
      <>
        <path className="gum" d="M4 42C30 24 130 24 156 42V20a8 8 0 0 0-8-8H12a8 8 0 0 0-8 8z" />
        {[0, 1, 2, 3].map((i) => <rect key={i} className="enamel" x={9 + i * 36} y="34" width="33" height="74" rx="13" />)}
        <path className="wire" d="M4 70c50 8 102 8 152 0" />
        {[0, 1, 2, 3].map((i) => <rect key={i} className="bracket" x={18 + i * 36} y="65" width="15" height="15" rx="3" />)}
      </>
    ),
  },
  crown: {
    tint: "butter",
    art: (
      <>
        <path className="gum" d={GUM} /><ToothShape />
        <path className="gold" d="M80 34c-12-10-42-12-46 16 0 3 0 6 .5 8 12-5 22 2 30-3 8-4 20 4 31 0 11-3 21 3 30 0 .5-2 .5-3 .5-5-4-28-34-26-46-16z" />
        <path className="gold-shine" d="M46 46c2-7 7-10 13-10" />
        <Sparkle x={138} y={26} s={1.2} /><Sparkle x={20} y={40} s={0.8} />
      </>
    ),
  },
  children: {
    tint: "mint",
    art: (
      <>
        <Small x={-8} y={18} s={0.86}><ToothShape /></Small>
        <Small x={84} y={70} s={0.48}><ToothShape /></Small>
        <g className="balloon"><path className="string" d="M132 86c8-14-6-22 4-34" /><ellipse cx="137" cy="32" rx="16" ry="20" /><path className="glint" d="M128 28c1-6 4-9 8-10" /></g>
      </>
    ),
  },
};

export function ServicePicture({ id }: { id: string }) {
  const { tint, art } = PICTURES[id] ?? { tint: "sky", art: <ToothShape /> };
  return (
    <span className={`picture ${tint}`}>
      <svg viewBox="0 0 160 150" aria-hidden="true">{art}</svg>
    </span>
  );
}

/** The patients before you as a row of teeth, with you at the end. */
export function QueuePicture({ ahead }: { ahead: number }) {
  const shown = Math.min(ahead, 6);
  return (
    <svg className="line-up" viewBox={`0 0 ${(shown + 1) * 74 + 16} 104`} aria-hidden="true">
      {Array.from({ length: shown }, (_, i) => (
        <g key={i} className="other"><Small x={i * 74 - 4} y={16} s={0.55}><ToothShape face={false} /></Small></g>
      ))}
      <g className="you"><Small x={shown * 74 - 10} y={-10} s={0.76}><ToothShape /></Small></g>
    </svg>
  );
}
