import React from 'react';

/**
 * Crisp Malaysian Form 5 KSSM Textbook Crow's Foot Cardinality SVG (Jadual 2.1.3)
 * direction="right": symbol sits on right side of line pointing toward right entity
 * direction="left": symbol sits on left side of line pointing toward left entity
 */
export function CardinalitySymbol({ type, direction = 'right', width = 88, height = 36, color = '#ef4444' }) {
  const isLeft = direction === 'left';

  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 88 36"
      fill="none"
      aria-label={type}
      style={{ display: 'block', transform: isLeft ? 'scaleX(-1)' : undefined }}
    >
      {/* Base horizontal connector line */}
      <line x1="4" y1="18" x2="84" y2="18" stroke={color} strokeWidth="3.2" strokeLinecap="round" />

      {/* Minimum cardinality (inner symbol, closer to diamond) */}
      {(type === 'mandatory-one' || type === 'mandatory-many') && (
        <line x1="46" y1="7" x2="46" y2="29" stroke={color} strokeWidth="3.2" strokeLinecap="round" />
      )}
      {(type === 'optional-one' || type === 'optional-many') && (
        <circle cx="44" cy="18" r="7" fill="#ffffff" stroke={color} strokeWidth="3.2" />
      )}

      {/* Maximum cardinality (outer symbol, closer to entity rectangle) */}
      {(type === 'mandatory-one' || type === 'optional-one') && (
        <line x1="60" y1="7" x2="60" y2="29" stroke={color} strokeWidth="3.2" strokeLinecap="round" />
      )}
      {(type === 'mandatory-many' || type === 'optional-many') && (
        <>
          <line x1="60" y1="18" x2="82" y2="6" stroke={color} strokeWidth="3.2" strokeLinecap="round" />
          <line x1="60" y1="18" x2="82" y2="30" stroke={color} strokeWidth="3.2" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
}

/**
 * Live ERD Diagram Preview for Mission 2 (Single Entity + Oval Attributes + Underlined PK)
 */
export function SingleEntityErdSvg({ entityName = 'MURID', attributes = [], primaryKey = null }) {
  const count = attributes.length;
  const getPos = (idx) => {
    if (count === 1) return { cx: 280, cy: 52 };
    const t = idx / Math.max(count - 1, 1); // 0..1
    const angle = -Math.PI * 0.94 + t * (Math.PI * 0.88);
    // Stagger radius slightly for middle nodes so ovals never touch even with 5-6 long labels
    const rX = 205;
    const rY = idx % 2 === 1 ? 142 : 112;
    return {
      cx: 280 + Math.cos(angle) * rX,
      cy: 186 + Math.sin(angle) * rY,
    };
  };

  return (
    <svg viewBox="0 0 560 250" style={{ width: '100%', height: 'auto', maxHeight: 220 }}>
      {/* Lines from center entity to each attribute oval */}
      {attributes.map((attr, idx) => {
        const { cx, cy } = getPos(idx);
        return (
          <line
            key={`line-${attr}`}
            x1="280"
            y1="196"
            x2={cx}
            y2={cy}
            stroke="#ef4444"
            strokeWidth="2.5"
          />
        );
      })}

      {/* Entity Rectangle (Pastel Pink like textbook) */}
      <rect
        x="210"
        y="182"
        width="140"
        height="46"
        rx="8"
        fill="#ffe4e6"
        stroke="#fb7185"
        strokeWidth="3"
      />
      <text
        x="280"
        y="211"
        textAnchor="middle"
        fill="#881337"
        fontFamily="Fredoka, sans-serif"
        fontWeight="700"
        fontSize="19"
      >
        {entityName}
      </text>

      {/* Attribute Ovals (Pastel Mint / Gold for PK) */}
      {attributes.map((attr, idx) => {
        const { cx, cy } = getPos(idx);
        const isPk = attr === primaryKey;

        return (
          <g key={attr}>
            <ellipse
              cx={cx}
              cy={cy}
              rx="66"
              ry="23"
              fill={isPk ? '#fef08a' : '#bbf7d0'}
              stroke={isPk ? '#ca8a04' : '#22c55e'}
              strokeWidth="2.8"
            />
            <text
              x={cx}
              y={cy + 4}
              textAnchor="middle"
              fill={isPk ? '#422006' : '#14532d'}
              fontFamily="Nunito, sans-serif"
              fontWeight="800"
              fontSize="11.5"
              textDecoration={isPk ? 'underline' : 'none'}
            >
              {attr}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/**
 * Official Complete Solution ERD Diagram for Mission 5 (shown ONLY after submission or Teacher Answer Key)
 */
export function CompleteSolutionErdSvg() {
  return (
    <svg viewBox="0 0 820 290" style={{ width: '100%', height: 'auto', maxHeight: 270 }}>
      {/* Attribute connector lines — MURID */}
      <line x1="165" y1="150" x2="90" y2="62" stroke="#ef4444" strokeWidth="2.4" />
      <line x1="165" y1="150" x2="215" y2="55" stroke="#ef4444" strokeWidth="2.4" />
      <line x1="165" y1="175" x2="155" y2="242" stroke="#ef4444" strokeWidth="2.4" />

      {/* Attribute connector lines — KELAS */}
      <line x1="655" y1="150" x2="595" y2="55" stroke="#ef4444" strokeWidth="2.4" />
      <line x1="655" y1="150" x2="725" y2="62" stroke="#ef4444" strokeWidth="2.4" />

      {/* Main Relationship Line */}
      <line x1="230" y1="162" x2="590" y2="162" stroke="#ef4444" strokeWidth="3.2" />

      {/* Left Cardinality at MURID side: Mandatori Banyak (|< pointing left to MURID) */}
      <line x1="262" y1="150" x2="262" y2="174" stroke="#ef4444" strokeWidth="3" />
      <line x1="252" y1="162" x2="232" y2="148" stroke="#ef4444" strokeWidth="3" />
      <line x1="252" y1="162" x2="232" y2="176" stroke="#ef4444" strokeWidth="3" />

      {/* Right Cardinality at KELAS side: Mandatori Satu (|| at KELAS) */}
      <line x1="556" y1="150" x2="556" y2="174" stroke="#ef4444" strokeWidth="3" />
      <line x1="570" y1="150" x2="570" y2="174" stroke="#ef4444" strokeWidth="3" />

      {/* Entity MURID */}
      <rect x="100" y="138" width="130" height="48" rx="8" fill="#ffe4e6" stroke="#fb7185" strokeWidth="3" />
      <text x="165" y="168" textAnchor="middle" fill="#881337" fontFamily="Fredoka, sans-serif" fontWeight="700" fontSize="20">
        MURID
      </text>

      {/* Entity KELAS */}
      <rect x="590" y="138" width="130" height="48" rx="8" fill="#ffe4e6" stroke="#fb7185" strokeWidth="3" />
      <text x="655" y="168" textAnchor="middle" fill="#881337" fontFamily="Fredoka, sans-serif" fontWeight="700" fontSize="20">
        KELAS
      </text>

      {/* Diamond Relationship */}
      <polygon points="410,108 504,162 410,216 316,162" fill="#bae6fd" stroke="#0284c7" strokeWidth="3" />
      <text x="410" y="158" textAnchor="middle" fill="#0c4a6e" fontFamily="Fredoka, sans-serif" fontWeight="700" fontSize="14">
        ditempatkan
      </text>
      <text x="410" y="176" textAnchor="middle" fill="#0c4a6e" fontFamily="Fredoka, sans-serif" fontWeight="700" fontSize="14">
        dalam
      </text>

      {/* MURID Attributes */}
      <ellipse cx="90" cy="56" rx="66" ry="25" fill="#fef08a" stroke="#ca8a04" strokeWidth="2.8" />
      <text x="90" y="61" textAnchor="middle" fill="#422006" fontFamily="Nunito, sans-serif" fontWeight="800" fontSize="13" textDecoration="underline">
        ID_Murid
      </text>

      <ellipse cx="220" cy="52" rx="64" ry="24" fill="#bbf7d0" stroke="#22c55e" strokeWidth="2.6" />
      <text x="220" y="57" textAnchor="middle" fill="#14532d" fontFamily="Nunito, sans-serif" fontWeight="800" fontSize="13">
        Nama_Murid
      </text>

      <ellipse cx="155" cy="246" rx="58" ry="24" fill="#bbf7d0" stroke="#22c55e" strokeWidth="2.6" />
      <text x="155" y="251" textAnchor="middle" fill="#14532d" fontFamily="Nunito, sans-serif" fontWeight="800" fontSize="13">
        Kelas
      </text>

      {/* KELAS Attributes */}
      <ellipse cx="595" cy="52" rx="66" ry="25" fill="#fef08a" stroke="#ca8a04" strokeWidth="2.8" />
      <text x="595" y="57" textAnchor="middle" fill="#422006" fontFamily="Nunito, sans-serif" fontWeight="800" fontSize="13" textDecoration="underline">
        Kod_Kelas
      </text>

      <ellipse cx="730" cy="58" rx="64" ry="24" fill="#bbf7d0" stroke="#22c55e" strokeWidth="2.6" />
      <text x="730" y="63" textAnchor="middle" fill="#14532d" fontFamily="Nunito, sans-serif" fontWeight="800" fontSize="13">
        Nama_Kelas
      </text>

      {/* Cardinality captions */}
      <text x="258" y="200" textAnchor="middle" fill="#be123c" fontFamily="Nunito, sans-serif" fontWeight="800" fontSize="11">
        Mandatori Banyak
      </text>
      <text x="562" y="200" textAnchor="middle" fill="#0369a1" fontFamily="Nunito, sans-serif" fontWeight="800" fontSize="11">
        Mandatori Satu
      </text>
    </svg>
  );
}
