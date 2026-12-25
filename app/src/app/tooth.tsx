import type { ReactNode } from "react";

const ENAMEL =
  "M80 34c-12-10-42-12-46 16-3 20 8 32 11 50 2 13 4 28 13 28 11 0 8-32 22-32s11 32 22 32c9 0 11-15 13-28 3-18 14-30 11-50-4-28-34-26-46-16z";
const SHADE =
  "M102 128c9 0 11-15 13-28 3-18 14-30 11-50-1-6-4-11-8-15 2 8 2 16-2 26-6 16-8 26-9 39-1 14-2 22-5 28z";
const GUM = "M8 118c22-16 40-6 72-6s50-10 72 6v24a8 8 0 0 1-8 8H16a8 8 0 0 1-8-8z";

/** One tooth, drawn in the 160 by 150 space every picture shares. */
export function ToothShape() {
  return (
    <>
      <path className="enamel" d={ENAMEL} />
      <path className="tooth-shade" d={SHADE} />
      <path className="groove" d="M66 50c5 5 9 6 14 6s9-1 14-6" />
    </>
  );
}

const Mirror = () => (
  <g className="mirror">
    <path className="steel-line" d="M126 70 150 118" />
    <circle className="glass" cx="118" cy="52" r="20" />
    <path className="glint" d="M107 50c1-6 5-9 10-10" />
  </g>
);

/** The clinic's tooth: examined with a mirror while a patient is in the chair. */
export function Tooth({ busy = false }: { busy?: boolean }) {
  return (
    <svg className={busy ? "tooth busy" : "tooth"} viewBox="0 0 160 150" aria-hidden="true">
      <path className="gum" d={GUM} />
      <ToothShape />
      {busy && <Mirror />}
    </svg>
  );
}

/** Small mark beside the clinic name. */
export function Mark() {
  return <svg className="mark" viewBox="28 20 104 114" aria-hidden="true"><path d={ENAMEL} /></svg>;
}

const Small = ({ x, y, s, children }: { x: number; y: number; s: number; children: ReactNode }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>{children}</g>
);

const inGum = (extra: ReactNode) => <><path className="gum" d={GUM} /><ToothShape />{extra}</>;

const PICTURES: Record<string, ReactNode> = {
  checkup: inGum(<Mirror />),
  cleaning: inGum(
    <>
      <path className="deposit" d="M41 96c10 7 20 4 27 3M92 99c9 2 18 3 26-3" />
      <path className="steel-line thin" d="M152 34 122 66c-6 7-6 14-13 20" />
    </>,
  ),
  filling: inGum(<path className="patch" d="M60 40c8-7 30-8 39 0 5 6-3 12-10 11-6-1-8 4-15 3-8-1-20-7-14-14z" />),
  root_canal: inGum(
    <>
      <path className="nerve" d="M64 62c4-7 28-7 32 0M65 62c0 18-6 32-6 52M95 62c0 18 6 32 6 52" />
      <path className="nerve-core" d="M65 62c0 18-6 32-6 52M95 62c0 18 6 32 6 52" />
    </>,
  ),
  extraction: (
    <>
      <path className="gum" d={GUM} /><ellipse className="socket" cx="80" cy="120" rx="28" ry="7" />
      <Small x={14} y={-8} s={0.82}><ToothShape /></Small>
      <path className="motion" d="M136 92V56m-9 10 9-10 9 10" />
    </>
  ),
  plates: (
    <>
      <path className="wire" d="M22 72c-14 4-14 24 0 26M138 72c14 4 14 24 0 26" />
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const away = Math.abs(i - 2.5);
        return <rect key={i} className="enamel" x={21 + i * 20} y={66 + away * 2} width="18" height={42 - away * 5} rx="6" />;
      })}
      <path className="gum" d="M14 78C14 28 146 28 146 78c-8 10-14 2-20 0-6 6-14 2-20-3-8 5-16 3-26-2-10 5-18 7-26 2-6 5-14 9-20 3-6 2-12 10-20 0z" />
    </>
  ),
  braces: (
    <>
      <path className="gum" d="M4 46C30 28 130 28 156 46V30a8 8 0 0 0-8-8H12a8 8 0 0 0-8 8z" />
      {[0, 1, 2, 3].map((i) => <rect key={i} className="enamel" x={9 + i * 36} y="38" width="33" height="74" rx="11" />)}
      <path className="wire" d="M4 74c50 6 102 6 152 0" />
      {[0, 1, 2, 3].map((i) => <rect key={i} className="bracket" x={18 + i * 36} y="69" width="15" height="14" rx="2" />)}
    </>
  ),
  crown: inGum(
    <path className="gold" d="M80 34c-12-10-42-12-46 16 0 4 0 7 .7 10 13 5 28 7 45.3 7s32-2 45.3-7c.7-3 .7-6 .7-10-4-28-34-26-46-16z" />,
  ),
  children: (
    <>
      <path className="gum" d={GUM} />
      <Small x={-6} y={18} s={0.82}><ToothShape /></Small>
      <Small x={76} y={62} s={0.5}><ToothShape /></Small>
    </>
  ),
};

export function ServicePicture({ id }: { id: string }) {
  return (
    <span className="picture">
      <svg viewBox="0 0 160 150" aria-hidden="true">{PICTURES[id] ?? <ToothShape />}</svg>
    </span>
  );
}

/** The patients before you as a row of teeth, with you at the end. */
export function QueuePicture({ ahead }: { ahead: number }) {
  const shown = Math.min(ahead, 6);
  return (
    <svg className="line-up" viewBox={`0 0 ${(shown + 1) * 74 + 16} 104`} aria-hidden="true">
      {Array.from({ length: shown }, (_, i) => (
        <Small key={i} x={i * 74 - 4} y={24} s={0.55}><path className="other" d={ENAMEL} /></Small>
      ))}
      <Small x={shown * 74 - 10} y={-4} s={0.76}><path className="you" d={ENAMEL} /></Small>
    </svg>
  );
}
