import React from 'react';
import type { DiceSpec, IconKind, ShapeSpec } from '../../types/bilsem';

const STROKE_DARK = '#162447';

export const IconSvg: React.FC<{ icon: IconKind; size?: number }> = ({ icon, size = 40 }) => {
  switch (icon) {
    case 'apple':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" aria-label="elma">
          <path d="M24 12 C24 8, 28 5, 31 6" fill="none" stroke="#5C3A21" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M25 11 C29 6, 36 8, 34 13 C31 15, 27 14, 25 11 Z" fill="#2EA043" stroke={STROKE_DARK} strokeWidth="1.5" />
          <path
            d="M24 15 C18 11, 9 14, 9 24 C9 34, 16 42, 22 41 C23.3 40.8, 24.7 40.8, 26 41 C32 42, 39 34, 39 24 C39 14, 30 11, 24 15 Z"
            fill="#E63946"
            stroke={STROKE_DARK}
            strokeWidth="2"
          />
          <ellipse cx="16.5" cy="22" rx="2.5" ry="4.5" fill="rgba(255,255,255,0.35)" transform="rotate(-18 16.5 22)" />
        </svg>
      );
    case 'strawberry':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" aria-label="çilek">
          <path
            d="M12 18 C11 12, 37 12, 36 18 C35 30, 28 42, 24 42 C20 42, 13 30, 12 18 Z"
            fill="#EF4444"
            stroke={STROKE_DARK}
            strokeWidth="2"
          />
          <path d="M16 14 L20 17 L24 12 L28 17 L32 14 L29 10 L24 11 L19 10 Z" fill="#2EA043" stroke={STROKE_DARK} strokeWidth="1.4" strokeLinejoin="round" />
          <circle cx="19" cy="23" r="1.4" fill="#FEF08A" />
          <circle cx="29" cy="23" r="1.4" fill="#FEF08A" />
          <circle cx="24" cy="28" r="1.4" fill="#FEF08A" />
          <circle cx="20" cy="33" r="1.4" fill="#FEF08A" />
          <circle cx="28" cy="33" r="1.4" fill="#FEF08A" />
        </svg>
      );
    case 'pear':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" aria-label="armut">
          <path d="M24 11 L25 5" stroke="#5C3A21" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M25 9 C29 6, 34 8, 32 12 C29 13, 26 11, 25 9 Z" fill="#22C55E" stroke={STROKE_DARK} strokeWidth="1.4" />
          <path
            d="M24 12 C29 12, 30 19, 33 24 C37 30, 36 42, 24 42 C12 42, 11 30, 15 24 C18 19, 19 12, 24 12 Z"
            fill="#84CC16"
            stroke={STROKE_DARK}
            strokeWidth="2"
          />
          <ellipse cx="18.5" cy="30" rx="2.2" ry="4" fill="rgba(255,255,255,0.32)" transform="rotate(-12 18.5 30)" />
        </svg>
      );
    case 'orange':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" aria-label="portakal">
          <circle cx="24" cy="26" r="15" fill="#F97316" stroke={STROKE_DARK} strokeWidth="2" />
          <path d="M24 11 L24 7" stroke="#5C3A21" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M24 10 C28 6, 34 8, 32 12 C29 13, 26 12, 24 10 Z" fill="#2EA043" stroke={STROKE_DARK} strokeWidth="1.4" />
          <circle cx="18" cy="22" r="1.2" fill="#FED7AA" />
          <circle cx="29" cy="24" r="1.2" fill="#FED7AA" />
          <circle cx="23" cy="31" r="1.2" fill="#FED7AA" />
        </svg>
      );
    case 'flower':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" aria-label="çiçek">
          {[0, 60, 120, 180, 240, 300].map((deg) => (
            <ellipse
              key={deg}
              cx="24"
              cy="13"
              rx="6"
              ry="8"
              fill="#A855F7"
              stroke={STROKE_DARK}
              strokeWidth="1.6"
              transform={`rotate(${deg} 24 24)`}
            />
          ))}
          <circle cx="24" cy="24" r="6.5" fill="#FACC15" stroke={STROKE_DARK} strokeWidth="1.8" />
        </svg>
      );
    case 'mushroom':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" aria-label="mantar">
          <path d="M18 27 L17 40 C17 42, 31 42, 31 40 L30 27 Z" fill="#FDE68A" stroke={STROKE_DARK} strokeWidth="2" />
          <path d="M8 28 C8 14, 40 14, 40 28 Z" fill="#DC2626" stroke={STROKE_DARK} strokeWidth="2" strokeLinejoin="round" />
          <circle cx="17" cy="22" r="2.4" fill="#fff" />
          <circle cx="26" cy="18" r="2.6" fill="#fff" />
          <circle cx="33" cy="23" r="2" fill="#fff" />
        </svg>
      );
    case 'plane':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" aria-label="uçak">
          <path
            d="M41 9 L31 19 L40 33 L36 36 L25 25 L17 33 L18 39 L15 41 L12 35 L6 32 L8 29 L14 30 L22 22 L11 11 L14 7 L28 16 L38 6 C40 5, 42 7, 41 9 Z"
            fill="#3B82F6"
            stroke={STROKE_DARK}
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'helicopter':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" aria-label="helikopter">
          <line x1="12" y1="11" x2="38" y2="11" stroke={STROKE_DARK} strokeWidth="2.8" strokeLinecap="round" />
          <line x1="25" y1="11" x2="25" y2="18" stroke={STROKE_DARK} strokeWidth="2.4" />
          <path d="M16 24 L8 24 L6 19 M18 18 H32 C37 18, 41 22, 41 27 C41 31, 37 33, 31 33 H20 C17 33, 16 30, 16 24 Z" fill="#0EA5E9" stroke={STROKE_DARK} strokeWidth="2" strokeLinejoin="round" />
          <path d="M27 20 H32 C35 20, 38 23, 38 26 H27 Z" fill="#E0F2FE" stroke={STROKE_DARK} strokeWidth="1.4" />
          <path d="M18 38 H38 M23 33 V38 M33 33 V38" stroke={STROKE_DARK} strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case 'balloon':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" aria-label="sıcak hava balonu">
          <path d="M24 6 C14 6, 10 14, 12 22 C14 29, 19 32, 20 34 H28 C29 32, 34 29, 36 22 C38 14, 34 6, 24 6 Z" fill="#F97316" stroke={STROKE_DARK} strokeWidth="2" />
          <path d="M24 6 C19 10, 19 26, 22 34 M24 6 C29 10, 29 26, 26 34" fill="none" stroke="#FEF08A" strokeWidth="2" />
          <rect x="20" y="37" width="8" height="6" rx="1.5" fill="#9A5B25" stroke={STROKE_DARK} strokeWidth="1.8" />
          <line x1="21" y1="34" x2="21" y2="37" stroke={STROKE_DARK} strokeWidth="1.6" />
          <line x1="27" y1="34" x2="27" y2="37" stroke={STROKE_DARK} strokeWidth="1.6" />
        </svg>
      );
    case 'rocket':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" aria-label="roket">
          <path d="M24 6 C30 12, 32 22, 31 32 H17 C16 22, 18 12, 24 6 Z" fill="#E2E8F0" stroke={STROKE_DARK} strokeWidth="2" strokeLinejoin="round" />
          <path d="M17 25 L10 33 L17 32 Z M31 25 L38 33 L31 32 Z" fill="#EF4444" stroke={STROKE_DARK} strokeWidth="1.8" strokeLinejoin="round" />
          <circle cx="24" cy="19" r="3.5" fill="#38BDF8" stroke={STROKE_DARK} strokeWidth="1.8" />
          <path d="M20 34 L24 43 L28 34 Z" fill="#F59E0B" stroke={STROKE_DARK} strokeWidth="1.6" strokeLinejoin="round" />
        </svg>
      );
    case 'ship':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" aria-label="gemi">
          <rect x="16" y="13" width="16" height="11" rx="2" fill="#F8FAFC" stroke={STROKE_DARK} strokeWidth="2" />
          <rect x="21" y="7" width="6" height="6" fill="#EF4444" stroke={STROKE_DARK} strokeWidth="1.8" />
          <path d="M8 24 H40 L36 35 H12 Z" fill="#1D6FE2" stroke={STROKE_DARK} strokeWidth="2" strokeLinejoin="round" />
          <path d="M6 39 Q12 35, 18 39 T30 39 T42 39" fill="none" stroke="#0EA5E9" strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      );
    case 'car':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" aria-label="araba">
          <path d="M10 25 L14 16 H33 L38 25 H42 V33 H6 V25 Z" fill="#EF4444" stroke={STROKE_DARK} strokeWidth="2" strokeLinejoin="round" />
          <path d="M16 18 H31 L34 24 H13 Z" fill="#DBEAFE" stroke={STROKE_DARK} strokeWidth="1.5" />
          <circle cx="15" cy="34" r="4.5" fill="#334155" stroke={STROKE_DARK} strokeWidth="2" />
          <circle cx="34" cy="34" r="4.5" fill="#334155" stroke={STROKE_DARK} strokeWidth="2" />
        </svg>
      );
    case 'cow':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" aria-label="inek">
          <rect x="10" y="18" width="24" height="14" rx="4" fill="#F8FAFC" stroke={STROKE_DARK} strokeWidth="2" />
          <circle cx="19" cy="24" r="3.5" fill="#334155" />
          <rect x="31" y="14" width="10" height="10" rx="3" fill="#F8FAFC" stroke={STROKE_DARK} strokeWidth="2" />
          <path d="M33 14 L31 10 M39 14 L41 10" stroke={STROKE_DARK} strokeWidth="2" strokeLinecap="round" />
          <line x1="14" y1="32" x2="14" y2="41" stroke={STROKE_DARK} strokeWidth="2.8" strokeLinecap="round" />
          <line x1="20" y1="32" x2="20" y2="41" stroke={STROKE_DARK} strokeWidth="2.8" strokeLinecap="round" />
          <line x1="29" y1="32" x2="29" y2="41" stroke={STROKE_DARK} strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="37" cy="18" r="1.2" fill={STROKE_DARK} />
        </svg>
      );
    case 'horse':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" aria-label="at">
          <rect x="10" y="21" width="21" height="11" rx="4" fill="#B45309" stroke={STROKE_DARK} strokeWidth="2" />
          <path d="M27 22 L33 10 L40 14 L38 19 L31 24 Z" fill="#B45309" stroke={STROKE_DARK} strokeWidth="2" strokeLinejoin="round" />
          <path d="M10 23 Q5 26, 7 33" fill="none" stroke={STROKE_DARK} strokeWidth="2.4" strokeLinecap="round" />
          <line x1="14" y1="32" x2="14" y2="41" stroke={STROKE_DARK} strokeWidth="2.6" strokeLinecap="round" />
          <line x1="27" y1="32" x2="27" y2="41" stroke={STROKE_DARK} strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      );
    case 'dog':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" aria-label="köpek">
          <rect x="12" y="22" width="20" height="11" rx="4" fill="#D97706" stroke={STROKE_DARK} strokeWidth="2" />
          <circle cx="34" cy="19" r="6" fill="#D97706" stroke={STROKE_DARK} strokeWidth="2" />
          <ellipse cx="30" cy="20" rx="2.5" ry="4.5" fill="#92400E" stroke={STROKE_DARK} strokeWidth="1.5" />
          <path d="M12 24 L7 18" stroke={STROKE_DARK} strokeWidth="2.6" strokeLinecap="round" />
          <line x1="16" y1="33" x2="16" y2="41" stroke={STROKE_DARK} strokeWidth="2.6" strokeLinecap="round" />
          <line x1="28" y1="33" x2="28" y2="41" stroke={STROKE_DARK} strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="36" cy="18" r="1.2" fill={STROKE_DARK} />
        </svg>
      );
    case 'cat':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" aria-label="kedi">
          <circle cx="24" cy="26" r="11" fill="#F59E0B" stroke={STROKE_DARK} strokeWidth="2" />
          <path d="M15 20 L14 10 L21 16 Z M33 20 L34 10 L27 16 Z" fill="#F59E0B" stroke={STROKE_DARK} strokeWidth="2" strokeLinejoin="round" />
          <circle cx="20" cy="25" r="1.6" fill={STROKE_DARK} />
          <circle cx="28" cy="25" r="1.6" fill={STROKE_DARK} />
          <path d="M22 29 L24 31 L26 29" fill="none" stroke={STROKE_DARK} strokeWidth="1.6" strokeLinecap="round" />
          <path d="M10 26 H16 M10 29 H16 M32 26 H38 M32 29 H38" stroke={STROKE_DARK} strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      );
    case 'fish':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" aria-label="balık">
          <path d="M10 24 C14 14, 29 14, 35 24 C29 34, 14 34, 10 24 Z" fill="#06B6D4" stroke={STROKE_DARK} strokeWidth="2" />
          <path d="M34 24 L42 16 V32 Z" fill="#0891B2" stroke={STROKE_DARK} strokeWidth="2" strokeLinejoin="round" />
          <circle cx="17" cy="22" r="2" fill={STROKE_DARK} />
        </svg>
      );
    case 'bird':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" aria-label="kuş">
          <path d="M10 28 C12 18, 22 14, 30 18 C34 20, 35 28, 27 33 C20 36, 12 34, 10 28 Z" fill="#38BDF8" stroke={STROKE_DARK} strokeWidth="2" />
          <path d="M33 21 L41 23 L33 26 Z" fill="#F59E0B" stroke={STROKE_DARK} strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M17 24 Q24 19, 27 27 Q21 29, 17 24 Z" fill="#0284C7" stroke={STROKE_DARK} strokeWidth="1.5" />
          <circle cx="30" cy="21" r="1.4" fill={STROKE_DARK} />
        </svg>
      );
    case 'hammer':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" aria-label="çekiç">
          <rect x="21" y="18" width="6" height="24" rx="2" fill="#F59E0B" stroke={STROKE_DARK} strokeWidth="2" />
          <path d="M12 10 H33 L38 14 L33 18 H12 Z" fill="#64748B" stroke={STROKE_DARK} strokeWidth="2" strokeLinejoin="round" />
        </svg>
      );
    case 'saw':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" aria-label="testere">
          <path d="M14 28 L38 10 L42 16 L38 19 L39 22 L35 23 L36 26 L31 27 L32 30 L27 31 L20 34 Z" fill="#CBD5E1" stroke={STROKE_DARK} strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M7 33 L14 27 L20 34 L13 40 Z" fill="#2563EB" stroke={STROKE_DARK} strokeWidth="2" strokeLinejoin="round" />
        </svg>
      );
    case 'pliers':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" aria-label="pense">
          <path d="M21 8 L18 20 L24 23 L30 20 L27 8 L24 15 Z" fill="#94A3B8" stroke={STROKE_DARK} strokeWidth="2" strokeLinejoin="round" />
          <path d="M22 23 C17 29, 15 35, 16 41" fill="none" stroke="#EF4444" strokeWidth="4" strokeLinecap="round" />
          <path d="M26 23 C31 29, 33 35, 32 41" fill="none" stroke="#EF4444" strokeWidth="4" strokeLinecap="round" />
          <circle cx="24" cy="22" r="2.2" fill={STROKE_DARK} />
        </svg>
      );
    case 'pot':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" aria-label="tencere">
          <rect x="11" y="19" width="26" height="19" rx="5" fill="#EF4444" stroke={STROKE_DARK} strokeWidth="2" />
          <path d="M10 19 H38 C36 13, 12 13, 10 19 Z" fill="#E2E8F0" stroke={STROKE_DARK} strokeWidth="2" />
          <circle cx="24" cy="11" r="2.5" fill={STROKE_DARK} />
          <path d="M7 24 H11 M37 24 H41" stroke={STROKE_DARK} strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="18" cy="27" r="1.8" fill="#fff" />
          <circle cx="26" cy="31" r="1.8" fill="#fff" />
          <circle cx="31" cy="25" r="1.8" fill="#fff" />
        </svg>
      );
    case 'fork':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" aria-label="çatal">
          <path d="M18 8 V20 C18 23, 30 23, 30 20 V8 M22 8 V19 M26 8 V19" fill="none" stroke="#64748B" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="24" y1="22" x2="24" y2="42" stroke="#EF4444" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );
    case 'spoon':
      return (
        <svg width={size} height={size} viewBox="0 0 48 48" aria-label="kaşık">
          <ellipse cx="24" cy="15" rx="6" ry="8" fill="#94A3B8" stroke={STROKE_DARK} strokeWidth="2" />
          <line x1="24" y1="23" x2="24" y2="42" stroke="#EF4444" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );
  }
};

export const DiceSvg: React.FC<{ dice: DiceSpec; size?: number }> = ({ dice, size = 46 }) => {
  const fill = dice.color ?? '#E63946';
  const coords: Record<number, [number, number][]> = {
    1: [[24, 24]],
    2: [
      [15, 15],
      [33, 33],
    ],
    3: [
      [14, 14],
      [24, 24],
      [34, 34],
    ],
    4: [
      [15, 15],
      [33, 15],
      [15, 33],
      [33, 33],
    ],
    5: [
      [14, 14],
      [34, 14],
      [24, 24],
      [14, 34],
      [34, 34],
    ],
    6: [
      [15, 13],
      [33, 13],
      [15, 24],
      [33, 24],
      [15, 35],
      [33, 35],
    ],
  };
  const pts = coords[Math.max(1, Math.min(6, dice.dots))] ?? coords[1];
  return (
    <svg width={size} height={size} viewBox="0 0 48 48">
      <rect x="3" y="3" width="42" height="42" rx="9" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2.2" />
      {pts.map(([cx, cy], idx) => (
        <circle key={idx} cx={cx} cy={cy} r="4.2" fill={fill} />
      ))}
    </svg>
  );
};

function renderSingleShapeGeometry(shape: ShapeSpec, patternId: string): React.ReactNode {
  const fill =
    shape.fill === 'outline'
      ? 'none'
      : shape.fill === 'striped'
      ? `url(#${patternId})`
      : shape.color;
  const stroke = shape.fill === 'outline' ? shape.color : STROKE_DARK;
  const strokeWidth = shape.fill === 'outline' ? 3.2 : 2.2;

  switch (shape.kind) {
    case 'circle':
      return <circle cx="32" cy="32" r="22" fill={fill} stroke={stroke} strokeWidth={strokeWidth} />;
    case 'square':
      return <rect x="11" y="11" width="42" height="42" rx="3" fill={fill} stroke={stroke} strokeWidth={strokeWidth} />;
    case 'triangle':
      return <polygon points="32,8 55,52 9,52" fill={fill} stroke={stroke} strokeWidth={strokeWidth} strokeLinejoin="round" />;
    case 'diamond':
      return <polygon points="32,7 55,32 32,57 9,32" fill={fill} stroke={stroke} strokeWidth={strokeWidth} strokeLinejoin="round" />;
    case 'pentagon':
      return <polygon points="32,7 56,25 47,53 17,53 8,25" fill={fill} stroke={stroke} strokeWidth={strokeWidth} strokeLinejoin="round" />;
    case 'hexagon':
      return <polygon points="18,9 46,9 58,32 46,55 18,55 6,32" fill={fill} stroke={stroke} strokeWidth={strokeWidth} strokeLinejoin="round" />;
    case 'star':
      return (
        <polygon
          points="32,6 39,22 57,24 43,36 47,54 32,45 17,54 21,36 7,24 25,22"
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeWidth}
          strokeLinejoin="round"
        />
      );
    case 'arrow':
      return (
        <path
          d="M32 8 L50 26 H39 V55 H25 V26 H14 Z"
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeWidth}
          strokeLinejoin="round"
        />
      );
    case 'crescent':
      return (
        <path
          d="M42 10 A22 22 0 1 0 42 54 A16 16 0 1 1 42 10 Z"
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeWidth}
          strokeLinejoin="round"
        />
      );
    case 'halfCircle':
      return (
        <g>
          <circle cx="32" cy="32" r="22" fill="#FFFFFF" stroke={STROKE_DARK} strokeWidth="2.2" />
          <path d="M10 32 A22 22 0 0 1 54 32 Z" fill={shape.color} stroke={STROKE_DARK} strokeWidth="2.2" />
        </g>
      );
    case 'semicircle':
      return <path d="M10 42 A22 22 0 0 1 54 42 Z" fill={fill} stroke={stroke} strokeWidth={strokeWidth} strokeLinejoin="round" />;
    case 'plus':
      return (
        <path
          d="M24 10 H40 V24 H54 V40 H40 V54 H24 V40 H10 V24 H24 Z"
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeWidth}
          strokeLinejoin="round"
        />
      );
    case 'cross':
      return (
        <path
          d="M16 10 L32 26 L48 10 L54 16 L38 32 L54 48 L48 54 L32 38 L16 54 L10 48 L26 32 L10 16 Z"
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeWidth}
          strokeLinejoin="round"
        />
      );
    case 'heart':
      return (
        <path
          d="M32 54 C14 42, 8 30, 8 21 C8 13, 14 8, 21 8 C26 8, 30 11, 32 15 C34 11, 38 8, 43 8 C50 8, 56 13, 56 21 C56 30, 50 42, 32 54 Z"
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeWidth}
          strokeLinejoin="round"
        />
      );
    case 'lineH':
      return <line x1="10" y1="32" x2="54" y2="32" stroke={shape.color} strokeWidth="5.5" strokeLinecap="round" />;
    case 'lineV':
      return <line x1="32" y1="10" x2="32" y2="54" stroke={shape.color} strokeWidth="5.5" strokeLinecap="round" />;
    case 'lineDiag1':
      return <line x1="13" y1="51" x2="51" y2="13" stroke={shape.color} strokeWidth="5.5" strokeLinecap="round" />;
    case 'lineDiag2':
      return <line x1="13" y1="13" x2="51" y2="51" stroke={shape.color} strokeWidth="5.5" strokeLinecap="round" />;
    case 'linePlus':
      return (
        <g stroke={shape.color} strokeWidth="5.5" strokeLinecap="round">
          <line x1="10" y1="32" x2="54" y2="32" />
          <line x1="32" y1="10" x2="32" y2="54" />
        </g>
      );
    case 'lineX':
      return (
        <g stroke={shape.color} strokeWidth="5.5" strokeLinecap="round">
          <line x1="13" y1="51" x2="51" y2="13" />
          <line x1="13" y1="13" x2="51" y2="51" />
        </g>
      );
    case 'lineT1':
      return (
        <g stroke={shape.color} strokeWidth="5.5" strokeLinecap="round">
          <line x1="32" y1="10" x2="32" y2="54" />
          <line x1="13" y1="51" x2="51" y2="13" />
        </g>
      );
    case 'lineT2':
      return (
        <g stroke={shape.color} strokeWidth="5.5" strokeLinecap="round">
          <line x1="10" y1="32" x2="54" y2="32" />
          <line x1="13" y1="13" x2="51" y2="51" />
        </g>
      );
  }
}

export const ShapeSvg: React.FC<{ shape: ShapeSpec; size?: number }> = ({ shape, size = 54 }) => {
  const reactId = React.useId().replace(/:/g, '');
  const scale = shape.size === 'sm' ? 0.62 : shape.size === 'lg' ? 1.06 : 0.86;
  const rot = shape.rotation ?? 0;

  // Special case: dot in one corner of a square frame
  if (shape.dotCorner !== undefined) {
    const pos: Record<number, [number, number]> = {
      0: [19, 19],
      1: [45, 19],
      2: [45, 45],
      3: [19, 45],
    };
    const [cx, cy] = pos[shape.dotCorner];
    return (
      <svg width={size} height={size} viewBox="0 0 64 64">
        <rect x="8" y="8" width="48" height="48" rx="6" fill="#FFFFFF" stroke={STROKE_DARK} strokeWidth="2.5" />
        <circle cx={cx} cy={cy} r="6.5" fill={shape.color} />
      </svg>
    );
  }

  // Special case: multiple small shapes (count = 2 or 3)
  if (shape.count && shape.count > 1) {
    const layouts: Record<number, [number, number][]> = {
      2: [
        [18, 32],
        [46, 32],
      ],
      3: [
        [32, 17],
        [17, 45],
        [47, 45],
      ],
      4: [
        [18, 18],
        [46, 18],
        [18, 46],
        [46, 46],
      ],
    };
    const positions = layouts[Math.min(4, shape.count)] ?? layouts[2];
    const single: ShapeSpec = { ...shape, count: 1 };
    return (
      <svg width={size} height={size} viewBox="0 0 64 64">
        {positions.map(([tx, ty], i) => (
          <g key={i} transform={`translate(${tx - 14}, ${ty - 14}) scale(0.44)`}>
            {renderSingleShapeGeometry(single, `${reactId}_${i}`)}
          </g>
        ))}
      </svg>
    );
  }

  return (
    <svg width={size} height={size} viewBox="0 0 64 64">
      <defs>
        <pattern
          id={`stripe_${reactId}`}
          width="8"
          height="8"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <rect width="8" height="8" fill="#FFFFFF" />
          <line x1="0" y1="0" x2="0" y2="8" stroke={shape.color} strokeWidth="3" />
        </pattern>
      </defs>
      {shape.outerFrame && (
        <rect x="4" y="4" width="56" height="56" rx="8" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
      )}
      <g transform={`translate(32,32) rotate(${rot}) scale(${scale}) translate(-32,-32)`}>
        {renderSingleShapeGeometry(shape, `stripe_${reactId}`)}
      </g>
      {shape.inner && (
        <g transform="translate(32,32) scale(0.44) translate(-32,-32)">
          {renderSingleShapeGeometry(shape.inner, `stripe_in_${reactId}`)}
        </g>
      )}
    </svg>
  );
};
