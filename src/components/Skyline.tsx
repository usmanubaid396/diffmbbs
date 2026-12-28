import frame from "./LandingFrame.module.css";
import styles from "./MBBS.module.css";

const navy = "#103976";
const blue = "#346bc1";
const light = "#95c2ff";

function Lahore() {
  return (
    <g fill={navy}>
      {/* Badshahi Mosque, with three domes and two minarets. */}
      <path d="M0 208v-34h22v-12h130v12h24v34Z" />
      {[40, 87, 134].map((x, i) => (
        <g key={x} transform={`translate(${x} 165) scale(${i === 1 ? 1.22 : 0.8})`}>
          <path d="M-21 0v-9q-9-11 1-20Q-16-34-5-40l5-6 5 6q11 6 15 11 10 9 1 20V0Z" />
          <path d="M0-44v-14" stroke={navy} strokeWidth="2" />
          <circle cy="-51" r="2.3" />
          <path d="M-21-7h42M-21-3h42" stroke={light} strokeWidth="1.5" />
        </g>
      ))}
      {[16, 156].map((x) => (
        <g key={x} transform={`translate(${x} 0)`}>
          <path d="M-8 188l3-80h10l3 80ZM-5 104q-4-8 5-15 9 7 5 15Z" />
          <path d="M0 104v6m0-24v8m-8 16H8m-16 13H8m-17 26H9" stroke={navy} strokeWidth="3" />
          <path d="M-5 125H5m-11 26H6" stroke={light} strokeWidth="2" />
        </g>
      ))}
      {Array.from({ length: 7 }, (_, i) => (
        <path key={i} transform={`translate(${27 + i * 18} 0)`}
          d="M0 195v-14q0-4 6-8 6 4 6 8v14Z" fill={blue} />
      ))}
      {/* Minar-e-Pakistan */}
      <g transform="translate(221 0)">
        <path d="M-57 203q45-29 50-117H7q5 88 50 117Z" />
        <path d="M-7 87V56h14v31M-4 53l4-40 4 40Z" />
        <path d="M-11 52h22m-12 0v8m-11 5h24m-15 18h20m-34 0h14" stroke={navy} strokeWidth="5" />
        <path d="M0 94l-10 91h20Zm-8 42-21 46h12Zm16 0 21 46H17Z" fill={light} />
        <path d="M-58 197H58m-125 7H67" stroke={navy} strokeWidth="5" />
      </g>
    </g>
  );
}

function NewYork() {
  return (
    <g transform="translate(1200 0)" fill={navy}>
      {/* Manhattan skyline behind Liberty Island. */}
      <path fill="#699fe7" d="M-236 211v-58h31v-33h24v20h25V99h34v28h35V84h21v51h43v-23H0v99Z" />
      <path fill={blue} d="M-188 204v-43h16v-52h25v46h33v-35h34v36h20v-51h39v51H0v49Z" />
      <path d="M-140 205l6-139h26l7 139Zm-2-139h42m-21 1V12" stroke={navy} strokeWidth="2.5" />
      <path d="M-133 68h23l-20 116Z" fill={blue} />
      <path d="M-86 212v-72h6v-30h6V95h5V82h5V63h4v19h5v13h6v15h6v30h6v72ZM-29 212v-76H0v76Z" />
      {[-73, -64, -55].map((x) => (
        <path key={x} d={`M${x} 120v65`} stroke={blue} strokeWidth="3" strokeDasharray="5 4" />
      ))}
      <g transform="translate(-221 0)">
        <path d="M-45 213v-8h10l4-17h6v-17h-4v-6h58v6h-4v17h6l4 17h10v8Z" />
        <path d="M-20 174h40m-35 7h30m-37 13h44" stroke={blue} strokeWidth="3" />
        <path d="M-26 166l8-29-2-18-1-20-16-17 2-5-3-27 7-1 6 23 13 9 7-2v-5q-5-3-4-12 7-9 17 0 2 7-3 12v6l10 3 6 10 13-6 5 19-4 8-12 3-3 25 7 24Z" />
        <path d="M-10 70l-3-9-11-3 12-1-8-9 12 5-4-13 9 11 3-16 3 16 9-11-4 13 12-5-8 9 12 1-11 3-4 9Z" />
        <path d="M-8 61Q0 55 8 61" stroke={light} strokeWidth="2" fill="none" strokeDasharray="2 1.4" />
        <path d="M-39 50l-3-8h15l-4 9v6h-8Z" />
        <path d="M-36 40q-9-5-3-13l1 5q6-8 4-15 12 15 2 23Z" fill="#ffae32" />
        <path fill={blue} d="M-15 85l19 11-8-9Zm29 5q-6 20-28 24l-2 7q20-5 30-31ZM0 113l-15 49h8Zm7-4 2 53h8ZM20 97l4 14 9-5-3-13Z" />
      </g>
    </g>
  );
}

function Jet() {
  return (
    <g transform="rotate(-14)" stroke={navy} strokeWidth="2.5" strokeLinejoin="round">
      <path d="M-10 0-29-31h11L14-4Z" fill={light} />
      <path d="M-43 2-53-14h10l16 10 55-1Q40-5 46 3q-4 5-22 5h-60Z" fill="white" />
      <path d="M-4 4-26 34h11L17 4" fill="#4987e8" />
      <path d="M-33 3-46 11h8l15-8" fill={light} />
      <path d="M30-2l5 1m-59 2H20" strokeDasharray="3 3" />
    </g>
  );
}

// A shorter route on phones keeps both landmarks and the aeroplane legible.
export function Skyline() {
  return (
    <div className={styles.panorama} role="img" aria-label="A flight from Lahore, Pakistan to New York, USA. Its trail follows a heartbeat between Minar-e-Pakistan and the Statue of Liberty.">
      <svg width="0" height="0" aria-hidden="true" className="absolute">
        <defs>
          <g id="lahore"><Lahore /></g>
          <g id="new-york"><NewYork /></g>
          <g id="flight"><Jet /></g>
          <g id="hills">
            <circle cx="603" cy="168" r="61" fill="#ffb443" />
            <path d="M0 142Q125 98 263 150T509 148T776 153T1038 151T1200 159V230H0Z" fill="#bedbff" />
            <path d="M0 170Q98 201 244 155T535 165T825 162T1200 158V230H0Z" fill="#75a7e9" />
            <path d="M0 182Q134 161 336 184T682 185T1009 174T1200 170V230H0Z" fill={blue} />
          </g>
        </defs>
      </svg>
      {[false, true].map((compact) => {
        const width = compact ? 790 : 1200;
        const x = width / 2;
        return (
          <svg key={width} className={frame.sky} viewBox={`0 0 ${width} 230`} fill="none" aria-hidden="true">
            <use href="#hills" transform={`translate(${x - 600} 0)`} />
            <use href="#lahore" />
            <use href="#new-york" x={width - 1200} />
            <g stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path className={styles.trail} strokeDasharray="3 7"
                d={`M268 113Q${x - 102} 69 ${x - 48} 76 M${x + 49} 76Q${x + (compact ? 62 : 112)} 76 ${x + (compact ? 49 : 146)} 47`} />
              <path d={`M${x - 48} 76h19l9-13 13 33 14-59 12 45 9-13 6 7h15`} />
              {!compact && <path d="M338 69q12-4 19 5 4-11 15-13m-7 19q8-2 14 5 2-8 12-10M845 70q12-4 19 5 4-11 15-13" />}
            </g>
            <use href="#flight" transform={`translate(${x + (compact ? 75 : 187)} 40) scale(${compact ? 0.76 : 1})`} />
            <g fill={navy}>
              {[302, 324, width - 313, width - 287, width - 270].map((pos, index) => (
                <path key={pos} d={`M${pos} 212q-18-11 0 -${index % 2 ? 57 : 40}q18 ${index % 2 ? 46 : 29} 0 ${index % 2 ? 57 : 40}`} />
              ))}
              <path d={`M0 188Q145 174 300 201T${width - 300} 197Q${width - 167} 187 ${width} 172V230H0Z`} />
            </g>
          </svg>
        );
      })}
    </div>
  );
}
