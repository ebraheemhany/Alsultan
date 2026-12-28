/** خيال مصر ورا العربية: طبقتين بيتحركوا بسرعتين مختلفتين، والشبابيك بتنوّر بالليل */

const BASE = 300;

const pyramids = [
  [250, 300, 190],
  [500, 200, 125],
  [1190, 340, 215],
  [1460, 260, 165],
  [1660, 150, 90],
  [2480, 320, 200],
  [2740, 220, 140],
  [3180, 300, 185],
];

/** [x, العرض, الارتفاع] */
const buildings = [
  [40, 70, 90], [118, 54, 130], [178, 90, 75], [274, 60, 150], [340, 80, 100],
  [700, 66, 120], [772, 50, 175], [828, 84, 96], [918, 58, 140],
  [1310, 74, 84], [1390, 52, 128], [1448, 88, 70],
  [1990, 60, 138], [2056, 82, 92], [2144, 50, 186], [2200, 70, 118], [2276, 92, 80],
  [2640, 64, 110], [2710, 54, 160], [2770, 86, 88],
  [3120, 58, 146], [3184, 80, 100], [3270, 54, 170], [3330, 90, 84], [3426, 66, 124], [3498, 70, 96],
];

const palms = [430, 470, 1010, 1050, 1250, 1570, 1610, 1930, 2400, 2440, 2590, 2890, 3070];

const windows = buildings.flatMap(([x, width, height]) =>
  Array.from({ length: Math.floor((width - 14) / 13) * Math.floor((height - 30) / 18) }, (_, i) => {
    const perRow = Math.floor((width - 14) / 13);
    return { x: x + 10 + (i % perRow) * 13, y: BASE - height + 12 + Math.floor(i / perRow) * 18, seed: x + i * i * 3 + i };
  }).filter(({ seed }) => seed % 11 < 4),
);

export function FarSkyline() {
  return (
    <svg viewBox={`0 0 3600 ${BASE}`} width="3600" height={BASE} className="block">
      <path
        d="M0 300 V262 Q240 226 520 256 T1080 250 T1700 258 T2300 244 T2960 258 T3600 246 V300 Z"
        fill="#2b5f66"
      />
      {pyramids.map(([x, width, height]) => (
        <g key={x}>
          <path d={`M${x} ${BASE} L${x + width / 2} ${BASE - height} L${x + width} ${BASE} Z`} fill="#24565f" />
          <path
            d={`M${x + width / 2} ${BASE - height} L${x + width} ${BASE} H${x + width * 0.62} Z`}
            fill="#1a4650"
          />
        </g>
      ))}
    </svg>
  );
}

export function NearSkyline() {
  return (
    <svg viewBox={`0 0 3600 ${BASE}`} width="3600" height={BASE} className="block overflow-visible">
      <g fill="#0d3540">
        {buildings.map(([x, width, height]) => (
          <rect key={x} x={x} y={BASE - height} width={width} height={height} />
        ))}
        <Mosque x={560} />
        <Mosque x={1700} />
        <Mosque x={2950} />
        <Tower x={1130} />
        <Tower x={2350} />
        {palms.map((x, i) => (
          <Palm key={x} x={x} height={74 + ((i * 17) % 34)} />
        ))}
        <rect y={BASE - 14} width="3600" height="14" />
      </g>
      <g fill="#f3cf87" className="journey-night">
        {windows.map(({ x, y }) => (
          <rect key={`${x}-${y}`} x={x} y={y} width="5" height="8" rx="1" />
        ))}
      </g>
    </svg>
  );
}

/** قبة ومئذنتين */
function Mosque({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <rect x="18" y="222" width="104" height="78" />
      <path d="M30 224 C22 176 58 168 70 146 C82 168 118 176 110 224 Z" />
      <rect x="69" y="130" width="2" height="18" />
      {[0, 126].map((left) => (
        <g key={left} transform={`translate(${left} 0)`}>
          <path d="M2 300 V150 H12 V300 Z M-1 176 H15 V182 H-1 Z M-1 146 H15 V152 H-1 Z M3 146 V122 H11 V146 Z M2 122 Q7 96 12 122 Z" />
          <rect x="6.4" y="94" width="1.2" height="14" />
        </g>
      ))}
    </g>
  );
}

/** برج القاهرة */
function Tower({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <path d="M-15 300 L-7 82 L-14 54 H14 L7 82 L15 300 Z M-10 54 V44 H10 V54 Z M-6 44 V34 H6 V44 Z" />
      <rect x="-1.2" y="0" width="2.4" height="36" />
    </g>
  );
}

function Palm({ x, height }: { x: number; height: number }) {
  return (
    <g transform={`translate(${x} ${BASE - height})`} fill="none" stroke="#0d3540" strokeLinecap="round">
      <path d={`M0 0 Q5 ${height / 2} 1 ${height}`} strokeWidth="4.5" />
      <path
        d="M0 0 Q-16 -15 -31 3 M0 0 Q-11 -23 -25 -17 M0 0 Q0 -22 -7 -29 M0 0 Q16 -15 31 3 M0 0 Q11 -23 25 -17 M0 0 Q2 -22 10 -29 M0 0 Q-13 1 -20 17 M0 0 Q13 1 20 17"
        strokeWidth="4"
      />
    </g>
  );
}
