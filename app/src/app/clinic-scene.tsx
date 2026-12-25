import { ToothShape } from "./tooth";

/** The home page picture: a tooth relaxed in the dentist's chair, with its real time on a phone. */
export function ClinicScene() {
  return (
    <svg className="scene" viewBox="0 0 640 440" aria-hidden="true">
      {/* Window */}
      <g>
        <rect x="60" y="46" width="150" height="150" rx="6" fill="#fff" />
        <rect x="70" y="56" width="130" height="130" fill="#bfe0f5" />
        <circle className="sun" cx="164" cy="92" r="19" fill="#ffd36b" />
        <path d="M70 160c22-22 40-20 58-4 20-20 46-18 72 4v26H70z" fill="#7cc4a0" />
        <path className="cloud" d="M84 108a10 10 0 0 1 4-19 14 14 0 0 1 27 2 9 9 0 0 1 1 17z" fill="#fff" />
        <path d="M135 56v130M70 121h130" stroke="#fff" strokeWidth="6" />
      </g>
      {/* Clock */}
      <g>
        <circle cx="288" cy="88" r="38" fill="#fff" stroke="#1d4fa3" strokeWidth="7" />
        <path d="M288 60v5M288 111v5M260 88h5M311 88h5" stroke="#8590a6" strokeWidth="4" strokeLinecap="round" />
        <path d="M288 88 274 103" stroke="#1b2640" strokeWidth="6" strokeLinecap="round" />
        <path className="minute" d="M288 88V67" stroke="#1b2640" strokeWidth="4" strokeLinecap="round" />
        <circle cx="288" cy="88" r="4" fill="#ec9c98" />
      </g>
      {/* Floor */}
      <path d="M0 392h640" stroke="#a9c1e4" strokeWidth="6" strokeLinecap="round" />
      {/* Plant */}
      <g>
        <path d="M62 340c-34-22-34-62-20-86 22 18 28 52 20 86zM66 340c-4-46 12-76 34-90 10 34-4 70-34 90zM64 342c-6-30-4-70 4-100 14 34 12 70-4 100z" fill="#3f9a72" />
        <path d="M34 336h62l-8 53H42z" fill="#ec9c98" />
      </g>
      {/* Lamp */}
      <g className="lamp">
        <path d="M470 0v36l-76 44" fill="none" stroke="#8590a6" strokeWidth="9" strokeLinejoin="round" strokeLinecap="round" />
        <path d="M372 66l40 30-22 22c-20-6-32-22-34-38z" fill="#1d4fa3" />
        <path d="M356 80c2 16 14 32 34 38l-74 84-46-34z" fill="#ffe9a8" opacity=".55" />
      </g>
      {/* Chair */}
      <g>
        <path d="M268 388h134" stroke="#153c7e" strokeWidth="12" strokeLinecap="round" />
        <path d="M322 326h28v58h-28z" fill="#8590a6" />
        <path d="M160 180c-14-12 2-34 20-24l22 14c16 10 52 84 66 104h128c26 0 30 38 4 40H262c-18 0-28-6-36-20z" fill="#1d4fa3" />
        <path d="M172 178c-6-6 2-14 10-10l14 10c14 12 48 80 64 104h134c10 0 12 14 0 16H264c-12 0-18-4-24-14z" fill="#3f74cc" />
      </g>
      {/* Patient */}
      <g transform="translate(186 128) scale(1.12) rotate(-8 80 80)"><ToothShape /></g>
      {/* Phone with the live time */}
      <g className="phone">
        <rect x="446" y="122" width="150" height="256" rx="22" fill="#1b2640" />
        <rect x="456" y="134" width="130" height="232" rx="13" fill="#fff" />
        <rect x="468" y="150" width="106" height="70" rx="8" fill="#153c7e" />
        <g transform="translate(494 153) scale(.34)"><ToothShape /></g>
        <text x="521" y="263" textAnchor="middle" className="phone-time">6:10</text>
        <rect x="486" y="278" width="70" height="8" rx="4" fill="#d5dbe6" />
        <g className="dots"><circle cx="497" cy="318" r="10" /><circle cx="521" cy="318" r="10" /><circle className="me" cx="545" cy="318" r="12" /></g>
        <rect x="496" y="346" width="50" height="6" rx="3" fill="#d5dbe6" />
      </g>
    </svg>
  );
}
