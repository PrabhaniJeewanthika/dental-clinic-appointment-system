/** The clinic's tooth: brushed while a patient is in the chair, resting when the chair is free. */
export function Tooth({ busy }: { busy: boolean }) {
  return (
    <svg className={busy ? "tooth busy" : "tooth"} viewBox="0 0 160 150" aria-hidden="true">
      <path className="gum" d="M8 118c22-16 40-6 72-6s50-10 72 6v24a8 8 0 0 1-8 8H16a8 8 0 0 1-8-8z" />
      <path
        className="enamel"
        d="M80 34c-12-10-42-12-46 16-3 20 8 32 11 50 2 13 4 28 13 28 11 0 8-32 22-32s11 32 22 32c9 0 11-15 13-28 3-18 14-30 11-50-4-28-34-26-46-16z"
      />
      <path className="shine" d="M46 52c1-8 6-12 13-12" />
      <g className="eyes"><circle cx="67" cy="66" r="4" /><circle cx="93" cy="66" r="4" /></g>
      <path className="smile" d="M70 77c5 6 15 6 20 0" />
      {busy && (
        <g className="brush">
          <rect className="handle" x="98" y="22" width="60" height="9" rx="4.5" />
          <rect className="bristles" x="66" y="31" width="30" height="11" rx="2" />
          <rect className="handle" x="62" y="22" width="40" height="9" rx="4.5" />
        </g>
      )}
    </svg>
  );
}
