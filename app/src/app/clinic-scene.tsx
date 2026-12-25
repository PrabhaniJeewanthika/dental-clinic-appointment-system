import { Mark } from "./tooth";

/** The home page picture: the dentist's chair, ready, and the patient's real time on a phone. */
export function ClinicScene() {
  return (
    <svg className="scene" viewBox="0 0 640 440" aria-hidden="true">
      {/* Window with blinds */}
      <g>
        <rect x="70" y="40" width="190" height="170" fill="#f7faf9" />
        <path d="M82 58h166M82 76h166M82 94h166M82 112h166M82 130h166M82 148h166M82 166h166M82 184h166" stroke="#c9d8d6" strokeWidth="9" />
        <rect x="70" y="40" width="190" height="170" fill="none" stroke="#a9bfbd" strokeWidth="5" />
      </g>
      {/* Clock */}
      <g>
        <circle cx="330" cy="86" r="34" fill="#f7faf9" stroke="#0c3f42" strokeWidth="5" />
        <path d="M330 60v5M330 107v5M304 86h5M351 86h5" stroke="#7d9291" strokeWidth="3" />
        <path d="M330 86 317 99" stroke="#16282b" strokeWidth="5" strokeLinecap="round" />
        <path className="minute" d="M330 86V66" stroke="#16282b" strokeWidth="3" strokeLinecap="round" />
      </g>
      <path d="M0 396h640" stroke="#a9bfbd" strokeWidth="4" />
      {/* Cabinet */}
      <g>
        <path d="M24 296h112v96H24z" fill="#cddbd9" />
        <path d="M18 288h124v10H18z" fill="#0c3f42" />
        <path d="M24 328h112M24 360h112" stroke="#a9bfbd" strokeWidth="3" />
        <path d="M70 313h20M70 345h20M70 377h20" stroke="#5f7776" strokeWidth="4" strokeLinecap="round" />
        <path d="M44 288v-26M56 288v-34M68 288v-22" stroke="#7d9291" strokeWidth="4" strokeLinecap="round" />
        <path d="M36 264h40l-4 24H40z" fill="#f7faf9" />
      </g>
      {/* Lamp */}
      <g>
        <path d="M430 0v44l-64 74" fill="none" stroke="#7d9291" strokeWidth="7" strokeLinejoin="round" />
        <path className="light" d="M330 138l52 26-96 112-62-46z" fill="#fff" />
        <path d="M322 128c12-16 34-18 50-8 12 8 18 22 16 34l-66-26z" fill="#0c3f42" />
      </g>
      {/* Chair */}
      <g>
        <path d="M232 392h150" stroke="#0c3f42" strokeWidth="10" strokeLinecap="round" />
        <path d="M290 338h34v50h-34z" fill="#7d9291" />
        <path d="M176 164c10-8 26-6 34 5l12 17c5 8 3 16-4 21s-16 4-21-3l-24-26c-4-5-3-10 3-14z" fill="#12595a" />
        <path d="M200 214c10-8 24-5 31 6l42 72h112c10 0 18 5 23 13l22 38c5 10-10 18-17 9l-20-26H262c-14 0-24-6-31-17l-36-76c-4-8-2-14 5-19z" fill="#12595a" />
        <path d="M212 222c5-3 11-1 14 4l42 72h114" fill="none" stroke="#3b8180" strokeWidth="6" strokeLinecap="round" />
        <path d="M262 268h70" stroke="#0c3f42" strokeWidth="11" strokeLinecap="round" />
      </g>
      {/* Phone with the live time */}
      <g>
        <rect x="462" y="116" width="148" height="262" rx="20" fill="#16282b" />
        <rect x="471" y="126" width="130" height="242" rx="12" fill="#fff" />
        <path d="M471 138a12 12 0 0 1 12-12h106a12 12 0 0 1 12 12v40H471z" fill="#0c3f42" />
        <svg x="520" y="136" width="32" height="34"><Mark /></svg>
        <text x="536" y="236" textAnchor="middle" className="phone-time">6:10</text>
        <path d="M502 256h68" stroke="#d3dddc" strokeWidth="7" strokeLinecap="round" />
        <path d="M490 300h92" stroke="#d3dddc" strokeWidth="6" strokeLinecap="round" />
        <path className="progress" d="M490 300h92" stroke="#b08436" strokeWidth="6" strokeLinecap="round" />
        <rect x="490" y="326" width="92" height="24" rx="4" fill="#12595a" />
      </g>
    </svg>
  );
}
