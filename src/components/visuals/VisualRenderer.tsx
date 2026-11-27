import React from 'react';
import type { CellItem, VisualSpec } from '../../types/bilsem';
import { DiceSvg, IconSvg, ShapeSvg } from './ShapeSvg';

const STROKE = '#162447';

const CellRenderer: React.FC<{ item: CellItem; size?: number }> = ({ item, size = 50 }) => {
  switch (item.type) {
    case 'shape':
      return <ShapeSvg shape={item.shape} size={size} />;
    case 'dice':
      return <DiceSvg dice={item.dice} size={size} />;
    case 'icon':
      return <IconSvg icon={item.icon} size={size * 0.85} />;
    case 'number':
      return (
        <span
          className="font-display"
          style={{
            fontSize: size * 0.48,
            fontWeight: 700,
            color: item.color ?? STROKE,
            lineHeight: 1,
          }}
        >
          {item.value}
        </span>
      );
    case 'question':
      return (
        <span
          className="font-display"
          style={{
            fontSize: size * 0.56,
            fontWeight: 700,
            color: '#F97316',
            lineHeight: 1,
          }}
        >
          ?
        </span>
      );
    case 'empty':
      return null;
  }
};

const StarCrossSvg: React.FC<{
  center: string;
  corners: [string, string, string, string];
  size?: number;
}> = ({ center, corners, size = 84 }) => {
  const [tl, tr, br, bl] = corners;
  return (
    <svg width={size} height={size} viewBox="0 0 90 90">
      <rect x="6" y="6" width="26" height="26" rx="3" fill={tl} stroke={STROKE} strokeWidth="2" />
      <rect x="58" y="6" width="26" height="26" rx="3" fill={tr} stroke={STROKE} strokeWidth="2" />
      <rect x="32" y="32" width="26" height="26" rx="3" fill={center} stroke={STROKE} strokeWidth="2" />
      <rect x="6" y="58" width="26" height="26" rx="3" fill={bl} stroke={STROKE} strokeWidth="2" />
      <rect x="58" y="58" width="26" height="26" rx="3" fill={br} stroke={STROKE} strokeWidth="2" />
    </svg>
  );
};

const IsoCubeSvg: React.FC<{
  top: string;
  front: string;
  right: string;
  size?: number;
  labels?: { top?: string; front?: string; right?: string };
}> = ({ top, front, right, size = 88, labels }) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    {/* Top face */}
    <polygon points="15,34 38,14 86,14 63,34" fill={top} stroke={STROKE} strokeWidth="2.4" strokeLinejoin="round" />
    {/* Front face */}
    <polygon points="15,34 63,34 63,84 15,84" fill={front} stroke={STROKE} strokeWidth="2.4" strokeLinejoin="round" />
    {/* Right face */}
    <polygon points="63,34 86,14 86,64 63,84" fill={right} stroke={STROKE} strokeWidth="2.4" strokeLinejoin="round" />
    {labels?.top && (
      <text x="50" y="27" textAnchor="middle" fontSize="14" fontWeight="800" fill={STROKE}>
        {labels.top}
      </text>
    )}
    {labels?.front && (
      <text x="39" y="64" textAnchor="middle" fontSize="18" fontWeight="800" fill={STROKE}>
        {labels.front}
      </text>
    )}
    {labels?.right && (
      <text x="74" y="53" textAnchor="middle" fontSize="16" fontWeight="800" fill={STROKE}>
        {labels.right}
      </text>
    )}
  </svg>
);

const GearSvg: React.FC<{
  cx: number;
  cy: number;
  r: number;
  color: string;
  arrow: 'cw' | 'ccw' | 'question';
}> = ({ cx, cy, r, color, arrow }) => {
  const teeth = 8;
  const pts: string[] = [];
  for (let i = 0; i < teeth * 2; i++) {
    const ang = (i * Math.PI) / teeth;
    const rad = i % 2 === 0 ? r + 6 : r - 1;
    pts.push(`${cx + Math.cos(ang) * rad},${cy + Math.sin(ang) * rad}`);
  }
  return (
    <g>
      <polygon points={pts.join(' ')} fill={color} stroke={STROKE} strokeWidth="2" strokeLinejoin="round" />
      <circle cx={cx} cy={cy} r={r * 0.4} fill="#FFFFFF" stroke={STROKE} strokeWidth="2" />
      {arrow === 'cw' && (
        <g>
          <path
            d={`M ${cx - 16} ${cy - r - 14} Q ${cx} ${cy - r - 26}, ${cx + 15} ${cy - r - 15}`}
            fill="none"
            stroke="#E63946"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <polygon points={`${cx + 18},${cy - r - 13} ${cx + 9},${cy - r - 20} ${cx + 11},${cy - r - 10}`} fill="#E63946" />
        </g>
      )}
      {arrow === 'ccw' && (
        <g>
          <path
            d={`M ${cx + 16} ${cy - r - 14} Q ${cx} ${cy - r - 26}, ${cx - 15} ${cy - r - 15}`}
            fill="none"
            stroke="#E63946"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <polygon points={`${cx - 18},${cy - r - 13} ${cx - 9},${cy - r - 20} ${cx - 11},${cy - r - 10}`} fill="#E63946" />
        </g>
      )}
      {arrow === 'question' && (
        <text x={cx} y={cy - r - 14} textAnchor="middle" fontSize="22" fontWeight="800" fill="#F97316">
          ?
        </text>
      )}
    </g>
  );
};

export const VisualRenderer: React.FC<{
  spec: VisualSpec;
  compact?: boolean;
}> = ({ spec, compact = false }) => {
  const reactId = React.useId().replace(/:/g, '');

  switch (spec.type) {
    case 'none':
      return null;

    case 'text':
      return (
        <div style={{ textAlign: 'center', padding: compact ? '4px 6px' : '12px 16px' }}>
          <div
            className="font-display"
            style={{
              fontSize:
                spec.size === 'lg'
                  ? compact
                    ? '1.65rem'
                    : '2.2rem'
                  : spec.size === 'sm'
                  ? '1rem'
                  : compact
                  ? '1.25rem'
                  : '1.5rem',
              fontWeight: 700,
              color: spec.color ?? STROKE,
              lineHeight: 1.25,
            }}
          >
            {spec.text}
          </div>
          {spec.subtext && (
            <div style={{ fontSize: '0.88rem', color: '#64748B', fontWeight: 700, marginTop: 4 }}>
              {spec.subtext}
            </div>
          )}
        </div>
      );

    case 'shape':
      return <ShapeSvg shape={spec.shape} size={compact ? 58 : 84} />;

    case 'dice':
      return <DiceSvg dice={spec.dice} size={compact ? 54 : 74} />;

    case 'sequence': {
      const boxSize = compact ? 42 : spec.compact ? 52 : 64;
      return (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: compact ? 6 : 10,
            flexWrap: 'wrap',
          }}
        >
          {spec.items.map((item, idx) => (
            <div
              key={idx}
              style={{
                width: boxSize,
                height: boxSize,
                borderRadius: 12,
                border: item.type === 'question' ? '2.5px dashed #F97316' : '2px solid #CBD5E1',
                background: item.type === 'question' ? '#FFF7ED' : '#FFFFFF',
                display: 'grid',
                placeItems: 'center',
              }}
            >
              <CellRenderer item={item} size={boxSize * 0.78} />
            </div>
          ))}
        </div>
      );
    }

    case 'matrix': {
      const cellSize = compact ? 38 : spec.cols === 3 ? 64 : 76;
      return (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${spec.cols}, ${cellSize}px)`,
            border: `2.5px solid ${STROKE}`,
            borderRadius: 12,
            overflow: 'hidden',
            background: '#FFFFFF',
          }}
        >
          {spec.cells.map((cell, idx) => (
            <div
              key={idx}
              style={{
                width: cellSize,
                height: cellSize,
                borderRight: (idx + 1) % spec.cols === 0 ? 'none' : '1.5px solid #CBD5E1',
                borderBottom: idx >= (spec.rows - 1) * spec.cols ? 'none' : '1.5px solid #CBD5E1',
                background: cell.type === 'question' ? '#FFF7ED' : '#FFFFFF',
                display: 'grid',
                placeItems: 'center',
              }}
            >
              <CellRenderer item={cell} size={cellSize * 0.78} />
            </div>
          ))}
        </div>
      );
    }

    case 'starCross':
      return <StarCrossSvg center={spec.center} corners={spec.corners} size={compact ? 74 : 96} />;

    case 'starCrossSequence':
      return (
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
          {spec.steps.map((st, idx) => (
            <React.Fragment key={idx}>
              <StarCrossSvg center={st.center} corners={st.corners} size={78} />
              {(idx < spec.steps.length - 1 || spec.showQuestion) && (
                <span style={{ fontSize: 24, fontWeight: 900, color: '#64748B' }}>→</span>
              )}
            </React.Fragment>
          ))}
          {spec.showQuestion && (
            <div
              className="font-display"
              style={{
                width: 72,
                height: 72,
                borderRadius: 16,
                border: '2.5px dashed #F97316',
                background: '#FFF7ED',
                color: '#F97316',
                fontSize: 34,
                fontWeight: 700,
                display: 'grid',
                placeItems: 'center',
              }}
            >
              ?
            </div>
          )}
        </div>
      );

    case 'analogy':
      return (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 12,
            flexWrap: 'wrap',
          }}
        >
          <VisualRenderer spec={spec.a} compact />
          <span style={{ fontSize: 24, fontWeight: 900, color: '#1D6FE2' }}>→</span>
          <VisualRenderer spec={spec.b} compact />
          <span
            className="font-display"
            style={{
              padding: '4px 12px',
              borderRadius: 10,
              background: '#F1F5F9',
              fontWeight: 700,
              fontSize: '1.05rem',
              color: STROKE,
              margin: '0 6px',
            }}
          >
            ise
          </span>
          <VisualRenderer spec={spec.c} compact />
          <span style={{ fontSize: 24, fontWeight: 900, color: '#1D6FE2' }}>→</span>
          {spec.d ? (
            <VisualRenderer spec={spec.d} compact />
          ) : (
            <div
              className="font-display"
              style={{
                width: 64,
                height: 64,
                borderRadius: 14,
                border: '2.5px dashed #F97316',
                background: '#FFF7ED',
                color: '#F97316',
                fontSize: 30,
                fontWeight: 700,
                display: 'grid',
                placeItems: 'center',
              }}
            >
              ?
            </div>
          )}
        </div>
      );

    case 'stripedGrid': {
      const dim = compact ? 74 : 96;
      const cell = dim / spec.size;
      return (
        <svg width={dim} height={dim} viewBox={`0 0 ${dim} ${dim}`}>
          <defs>
            <pattern id={`sh_${reactId}`} width="8" height="8" patternUnits="userSpaceOnUse">
              <line x1="0" y1="4" x2="8" y2="4" stroke={STROKE} strokeWidth="1.5" />
            </pattern>
            <pattern id={`sv_${reactId}`} width="8" height="8" patternUnits="userSpaceOnUse">
              <line x1="4" y1="0" x2="4" y2="8" stroke={STROKE} strokeWidth="1.5" />
            </pattern>
          </defs>
          {spec.cells.map((c, idx) => {
            const r = Math.floor(idx / spec.size);
            const col = idx % spec.size;
            return (
              <g key={idx}>
                <rect x={col * cell} y={r * cell} width={cell} height={cell} fill={c.color} stroke={STROKE} strokeWidth="1.8" />
                {c.stripes === 'h' && (
                  <rect x={col * cell} y={r * cell} width={cell} height={cell} fill={`url(#sh_${reactId})`} />
                )}
                {c.stripes === 'v' && (
                  <rect x={col * cell} y={r * cell} width={cell} height={cell} fill={`url(#sv_${reactId})`} />
                )}
              </g>
            );
          })}
          <rect x="1" y="1" width={dim - 2} height={dim - 2} fill="none" stroke={STROKE} strokeWidth="2.4" />
        </svg>
      );
    }

    case 'pixelGrid': {
      const cell = compact ? (spec.size === 4 ? 19 : 24) : spec.size === 4 ? 28 : 36;
      const gridPx = cell * spec.size;
      const padRight = spec.mirrorAxis === 'right' ? 20 : 0;
      const padBottom = spec.mirrorAxis === 'bottom' ? 20 : 0;
      return (
        <svg width={gridPx + 8 + padRight} height={gridPx + 8 + padBottom} viewBox={`0 0 ${gridPx + 8 + padRight} ${gridPx + 8 + padBottom}`}>
          <rect x="4" y="4" width={gridPx} height={gridPx} fill="#FFFFFF" stroke={STROKE} strokeWidth="2.4" />
          {spec.cells.map((color, idx) => {
            const r = Math.floor(idx / spec.size);
            const c = idx % spec.size;
            return (
              <rect
                key={idx}
                x={4 + c * cell}
                y={4 + r * cell}
                width={cell}
                height={cell}
                fill={color ?? '#FFFFFF'}
                stroke="#94A3B8"
                strokeWidth="1.3"
              />
            );
          })}
          <rect x="4" y="4" width={gridPx} height={gridPx} fill="none" stroke={STROKE} strokeWidth="2.4" />
          {spec.mirrorAxis === 'right' && (
            <line
              x1={gridPx + 16}
              y1="2"
              x2={gridPx + 16}
              y2={gridPx + 6}
              stroke="#E63946"
              strokeWidth="3"
              strokeDasharray="6 5"
            />
          )}
          {spec.mirrorAxis === 'bottom' && (
            <line
              x1="2"
              y1={gridPx + 16}
              x2={gridPx + 6}
              y2={gridPx + 16}
              stroke="#0EA5E9"
              strokeWidth="3"
              strokeDasharray="6 5"
            />
          )}
        </svg>
      );
    }

    case 'cubeNet': {
      const rows = Math.max(...spec.cells.map((c) => c.r)) + 1;
      const cols = Math.max(...spec.cells.map((c) => c.c)) + 1;
      const cell = compact ? 22 : 34;
      const w = cols * cell + 8;
      const h = rows * cell + 8;
      return (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
          {spec.cells.map((c, idx) => (
            <g key={idx}>
              <rect
                x={4 + c.c * cell}
                y={4 + c.r * cell}
                width={cell}
                height={cell}
                fill={c.color ?? '#FFFFFF'}
                stroke={STROKE}
                strokeWidth="2"
              />
              {c.label && (
                <text
                  x={4 + c.c * cell + cell / 2}
                  y={4 + c.r * cell + cell / 2 + 5}
                  textAnchor="middle"
                  fontSize={compact ? 12 : 16}
                  fontWeight="800"
                  fill={STROKE}
                >
                  {c.label}
                </text>
              )}
            </g>
          ))}
        </svg>
      );
    }

    case 'isoCube':
      return <IsoCubeSvg top={spec.top} front={spec.front} right={spec.right} size={compact ? 76 : 108} labels={spec.labels} />;

    case 'isoCubeSequence':
      return (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
          {spec.cubes.map((cube, idx) => (
            <React.Fragment key={idx}>
              {idx === spec.questionIndex ? (
                <div
                  className="font-display"
                  style={{
                    width: 74,
                    height: 74,
                    borderRadius: 16,
                    border: '2.5px dashed #F97316',
                    background: '#FFF7ED',
                    color: '#F97316',
                    fontSize: 32,
                    fontWeight: 700,
                    display: 'grid',
                    placeItems: 'center',
                  }}
                >
                  ?
                </div>
              ) : (
                <IsoCubeSvg top={cube.top} front={cube.front} right={cube.right} size={82} />
              )}
              {idx < spec.cubes.length - 1 && <span style={{ fontSize: 22, fontWeight: 900, color: '#64748B' }}>→</span>}
            </React.Fragment>
          ))}
        </div>
      );

    case 'paperFold':
      return (
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
          {/* Step 1: full circle with vertical/horizontal fold */}
          <svg width="78" height="78" viewBox="0 0 80 80">
            <circle cx="40" cy="40" r="32" fill="#BAE6FD" stroke={STROKE} strokeWidth="2.4" />
            {spec.folds === 1 ? (
              <line x1="4" y1="40" x2="76" y2="40" stroke="#EF4444" strokeWidth="2.5" strokeDasharray="5 4" />
            ) : (
              <line x1="40" y1="4" x2="40" y2="76" stroke="#EF4444" strokeWidth="2.5" strokeDasharray="5 4" />
            )}
          </svg>
          <span style={{ fontSize: 22, fontWeight: 900, color: '#64748B' }}>→</span>
          {spec.folds === 1 ? (
            <svg width="84" height="78" viewBox="0 0 90 80">
              <path d="M10 34 H74 A32 32 0 0 1 10 34 Z" fill="#7DD3FC" stroke={STROKE} strokeWidth="2.4" />
              {spec.cutHalfCircleOnFold && (
                <path d="M22 34 A7 7 0 0 0 36 34" fill="#FFFFFF" stroke={STROKE} strokeWidth="2" strokeDasharray="3 2" />
              )}
              {spec.cutSquareInner && (
                <rect x="46" y="42" width="11" height="11" fill="#FFFFFF" stroke={STROKE} strokeWidth="2" strokeDasharray="3 2" />
              )}
              {spec.cutCircleInner && (
                <circle cx="52" cy="48" r="6" fill="#FFFFFF" stroke={STROKE} strokeWidth="2" strokeDasharray="3 2" />
              )}
            </svg>
          ) : (
            <>
              <svg width="56" height="78" viewBox="0 0 56 80">
                <path d="M40 8 A32 32 0 0 0 40 72 Z" fill="#7DD3FC" stroke={STROKE} strokeWidth="2.4" />
                <line x1="2" y1="40" x2="50" y2="40" stroke="#EF4444" strokeWidth="2.5" strokeDasharray="5 4" />
              </svg>
              <span style={{ fontSize: 22, fontWeight: 900, color: '#64748B' }}>→</span>
              <svg width="58" height="58" viewBox="0 0 60 60">
                <path d="M12 10 A36 36 0 0 1 48 46 H12 Z" fill="#7DD3FC" stroke={STROKE} strokeWidth="2.4" />
                {spec.cutCircleInner && (
                  <circle cx="27" cy="31" r="6" fill="#FFFFFF" stroke={STROKE} strokeWidth="2" />
                )}
                {spec.cutSquareInner && (
                  <rect x="21" y="25" width="11" height="11" fill="#FFFFFF" stroke={STROKE} strokeWidth="2" />
                )}
              </svg>
            </>
          )}
          <span style={{ fontSize: 22, fontWeight: 900, color: '#64748B' }}>→</span>
          <span className="font-display" style={{ fontSize: 32, fontWeight: 700, color: '#F97316' }}>
            ?
          </span>
        </div>
      );

    case 'paperResult':
      return (
        <svg width={compact ? 74 : 92} height={compact ? 74 : 92} viewBox="0 0 80 80">
          <circle cx="40" cy="40" r="34" fill="#93C5FD" stroke={STROKE} strokeWidth="2.4" />
          {spec.holes.map((h, i) => {
            if (h.shape === 'circle') {
              return <circle key={i} cx={h.x} cy={h.y} r="6.5" fill="#FFFFFF" stroke={STROKE} strokeWidth="2" />;
            }
            if (h.shape === 'halfCircle') {
              return <path key={i} d={`M${h.x - 7} ${h.y} A7 7 0 0 0 ${h.x + 7} ${h.y} Z`} fill="#FFFFFF" stroke={STROKE} strokeWidth="2" />;
            }
            return <rect key={i} x={h.x - 6} y={h.y - 6} width="12" height="12" fill="#FFFFFF" stroke={STROKE} strokeWidth="2" />;
          })}
        </svg>
      );

    case 'overlapLayers':
      return (
        <svg width="260" height="160" viewBox="0 0 260 160">
          {spec.shapes.map((s, idx) => {
            if (s.kind === 'square') {
              return (
                <rect
                  key={idx}
                  x={s.x}
                  y={s.y}
                  width={s.size}
                  height={s.size}
                  fill="none"
                  stroke={s.color}
                  strokeWidth="6"
                />
              );
            }
            if (s.kind === 'circle') {
              return (
                <circle
                  key={idx}
                  cx={s.x + s.size / 2}
                  cy={s.y + s.size / 2}
                  r={s.size / 2}
                  fill="none"
                  stroke={s.color}
                  strokeWidth="6"
                />
              );
            }
            return (
              <polygon
                key={idx}
                points={`${s.x + s.size / 2},${s.y} ${s.x + s.size},${s.y + s.size} ${s.x},${s.y + s.size}`}
                fill="none"
                stroke={s.color}
                strokeWidth="6"
                strokeLinejoin="round"
              />
            );
          })}
        </svg>
      );

    case 'layerOrderList':
      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: '0.82rem', fontWeight: 800 }}>
          {spec.items.map((it, idx) => (
            <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ width: 34, textAlign: 'right', color: '#475569' }}>
                {idx === 0 ? 'üst' : idx === spec.items.length - 1 ? 'alt' : `${idx + 1}.`} →
              </span>
              <ShapeSvg shape={{ kind: it.kind, color: it.color, fill: 'outline' }} size={22} />
            </div>
          ))}
        </div>
      );

    case 'numberHexSequence':
      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexWrap: 'wrap', justifyContent: 'center' }}>
            {spec.values.map((v, idx) => {
              const isVar = typeof v === 'string';
              return (
                <svg key={idx} width="58" height="54" viewBox="0 0 62 56">
                  <polygon
                    points="15,3 47,3 60,28 47,53 15,53 2,28"
                    fill={isVar ? '#F97316' : '#0EA5E9'}
                    stroke={STROKE}
                    strokeWidth="2.2"
                  />
                  <text
                    x="31"
                    y="35"
                    textAnchor="middle"
                    fontSize="22"
                    fontWeight="800"
                    fill="#FFFFFF"
                  >
                    {v}
                  </text>
                </svg>
              );
            })}
          </div>
          {spec.formula && (
            <div
              className="font-display"
              style={{
                fontSize: '1.35rem',
                fontWeight: 700,
                color: STROKE,
                background: '#FFF7ED',
                border: '2px solid #FDBA74',
                padding: '6px 18px',
                borderRadius: 12,
              }}
            >
              {spec.formula}
            </div>
          )}
        </div>
      );

    case 'fruitEquations':
      return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'center' }}>
          {spec.lines.map((line, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              {line.left.map((term, j) => (
                <React.Fragment key={j}>
                  {j > 0 && <span style={{ fontSize: 22, fontWeight: 900 }}>{term.op ?? '+'}</span>}
                  <IconSvg icon={term.icon} size={38} />
                </React.Fragment>
              ))}
              <span style={{ fontSize: 22, fontWeight: 900, margin: '0 4px' }}>=</span>
              <span className="font-display" style={{ fontSize: 24, fontWeight: 700, color: STROKE }}>
                {line.right}
              </span>
            </div>
          ))}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              marginTop: 4,
              padding: '6px 16px',
              borderRadius: 12,
              background: '#FFF7ED',
              border: '2px dashed #F97316',
            }}
          >
            {spec.ask.map((term, j) => (
              <React.Fragment key={j}>
                {j > 0 && <span style={{ fontSize: 22, fontWeight: 900 }}>{term.op ?? '+'}</span>}
                <IconSvg icon={term.icon} size={38} />
              </React.Fragment>
            ))}
            <span style={{ fontSize: 22, fontWeight: 900 }}>=</span>
            <span className="font-display" style={{ fontSize: 26, fontWeight: 700, color: '#F97316' }}>
              ?
            </span>
          </div>
        </div>
      );

    case 'balanceScale':
      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 28, flexWrap: 'wrap', justifyContent: 'center' }}>
            {spec.scales.map((sc, idx) => (
              <div key={idx} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'flex-end', gap: 22 }}>
                  {/* Left pan */}
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      justifyContent: 'center',
                      gap: 2,
                      minWidth: 68,
                      maxWidth: 92,
                      paddingBottom: 4,
                      borderBottom: `3.5px solid ${STROKE}`,
                    }}
                  >
                    {sc.left.map((ic, i) => (
                      <IconSvg key={i} icon={ic} size={28} />
                    ))}
                  </div>
                  {/* Right pan */}
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      justifyContent: 'center',
                      gap: 2,
                      minWidth: 68,
                      maxWidth: 92,
                      paddingBottom: 4,
                      borderBottom: `3.5px solid ${STROKE}`,
                    }}
                  >
                    {sc.right === 'question' ? (
                      <span className="font-display" style={{ fontSize: 30, fontWeight: 700, color: '#F97316' }}>
                        ?
                      </span>
                    ) : (
                      sc.right.map((ic, i) => <IconSvg key={i} icon={ic} size={28} />)
                    )}
                  </div>
                </div>
                {/* Beam & Stand */}
                <svg width="160" height="32" viewBox="0 0 160 32">
                  <line x1="34" y1="6" x2="126" y2="6" stroke={STROKE} strokeWidth="3.5" strokeLinecap="round" />
                  <line x1="80" y1="6" x2="80" y2="26" stroke={STROKE} strokeWidth="4" />
                  <rect x="58" y="24" width="44" height="6" rx="3" fill="#CBD5E1" stroke={STROKE} strokeWidth="2" />
                </svg>
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 800, color: STROKE }}>
            <span>? yerine kaç tane</span>
            <IconSvg icon={spec.askIcon} size={28} />
            <span>gelmelidir?</span>
          </div>
        </div>
      );

    case 'sudokuGrid': {
      const cell = 56;
      return (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(3, ${cell}px)`,
            border: `2.5px solid ${STROKE}`,
            borderRadius: 10,
            overflow: 'hidden',
            background: '#FFFFFF',
          }}
        >
          {spec.cells.map((val, idx) => (
            <div
              key={idx}
              style={{
                width: cell,
                height: cell,
                borderRight: (idx + 1) % 3 === 0 ? 'none' : '1.5px solid #94A3B8',
                borderBottom: idx >= 6 ? 'none' : '1.5px solid #94A3B8',
                background: val === null ? '#FFF7ED' : '#FFFFFF',
                display: 'grid',
                placeItems: 'center',
              }}
            >
              {val === null ? (
                <span style={{ color: '#FDBA74', fontWeight: 900, fontSize: 18 }}>?</span>
              ) : spec.mode === 'color' ? (
                <div
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: '50%',
                    background: String(val),
                    border: `2px solid ${STROKE}`,
                  }}
                />
              ) : (
                <span className="font-display" style={{ fontSize: 26, fontWeight: 700, color: STROKE }}>
                  {val}
                </span>
              )}
            </div>
          ))}
        </div>
      );
    }

    case 'sudokuPiece': {
      // L-piece: positions (0,0), (0,1), (1,0), (2,0)
      // plus-piece: (0,1), (1,0), (1,2), (2,1)
      // T-piece (inverted): (0,1), (1,0), (1,2)
      const coords =
        spec.shape === 'L'
          ? [
              [0, 0],
              [0, 1],
              [1, 0],
              [2, 0],
            ]
          : spec.shape === 'plus'
          ? [
              [0, 1],
              [1, 0],
              [1, 2],
              [2, 1],
            ]
          : [
              [0, 1],
              [1, 0],
              [1, 2],
            ];
      const cell = compact ? 26 : 34;
      const maxR = Math.max(...coords.map((c) => c[0])) + 1;
      const maxC = Math.max(...coords.map((c) => c[1])) + 1;
      return (
        <svg width={maxC * cell + 6} height={maxR * cell + 6} viewBox={`0 0 ${maxC * cell + 6} ${maxR * cell + 6}`}>
          {coords.map(([r, c], idx) => {
            const val = spec.values[idx];
            return (
              <g key={idx}>
                <rect x={3 + c * cell} y={3 + r * cell} width={cell} height={cell} fill="#FFFFFF" stroke={STROKE} strokeWidth="2" />
                {spec.mode === 'color' ? (
                  <circle
                    cx={3 + c * cell + cell / 2}
                    cy={3 + r * cell + cell / 2}
                    r={cell * 0.33}
                    fill={String(val)}
                    stroke={STROKE}
                    strokeWidth="1.5"
                  />
                ) : (
                  <text
                    x={3 + c * cell + cell / 2}
                    y={3 + r * cell + cell / 2 + 6}
                    textAnchor="middle"
                    fontSize={compact ? 15 : 19}
                    fontWeight="800"
                    fill={STROKE}
                  >
                    {val}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      );
    }

    case 'clock': {
      const size = compact ? 92 : 148;
      const minAng = (spec.minute / 60) * 360 - 90;
      const hourAng = (((spec.hour % 12) + spec.minute / 60) / 12) * 360 - 90;
      const rad = (a: number) => (a * Math.PI) / 180;
      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
          <svg width={size} height={size} viewBox="0 0 120 120">
            <circle cx="60" cy="60" r="54" fill="#FFFFFF" stroke="#60A5FA" strokeWidth="5" />
            <circle cx="60" cy="60" r="49" fill="none" stroke="#DBEAFE" strokeWidth="2" />
            {Array.from({ length: 12 }, (_, i) => {
              const num = i + 1;
              const a = rad((num / 12) * 360 - 90);
              const tx = 60 + Math.cos(a) * 39;
              const ty = 60 + Math.sin(a) * 39 + 4;
              return (
                <text key={num} x={tx} y={ty} textAnchor="middle" fontSize="11" fontWeight="800" fill={STROKE}>
                  {num}
                </text>
              );
            })}
            {/* Minute hand */}
            <line
              x1="60"
              y1="60"
              x2={60 + Math.cos(rad(minAng)) * 35}
              y2={60 + Math.sin(rad(minAng)) * 35}
              stroke="#1D6FE2"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            {/* Hour hand */}
            <line
              x1="60"
              y1="60"
              x2={60 + Math.cos(rad(hourAng)) * 23}
              y2={60 + Math.sin(rad(hourAng)) * 23}
              stroke={STROKE}
              strokeWidth="4.6"
              strokeLinecap="round"
            />
            <circle cx="60" cy="60" r="4" fill="#F97316" />
          </svg>
          {spec.label && <span style={{ fontWeight: 800, color: '#475569', fontSize: '0.92rem' }}>{spec.label}</span>}
        </div>
      );
    }

    case 'isoBlocks': {
      // Sort back-to-front for painter's algorithm: (x + y) ascending, then z ascending
      const sorted = [...spec.blocks].sort((a, b) => a[0] + a[1] - (b[0] + b[1]) || a[2] - b[2]);
      const baseColor = spec.color ?? '#2EA043';
      const topColor = '#6EE7B7';
      const rightColor = '#15803D';
      const dx = 22;
      const dy = 12;
      const dz = 24;

      const project = (x: number, y: number, z: number) => ({
        px: 130 + (x - y) * dx,
        py: 120 + (x + y) * dy - z * dz,
      });

      return (
        <svg width="260" height="185" viewBox="0 0 260 185">
          {sorted.map(([x, y, z], idx) => {
            const p = project(x, y, z);
            const topPts = `${p.px},${p.py - dz} ${p.px + dx},${p.py - dz + dy} ${p.px},${p.py - dz + 2 * dy} ${p.px - dx},${p.py - dz + dy}`;
            const leftPts = `${p.px - dx},${p.py - dz + dy} ${p.px},${p.py - dz + 2 * dy} ${p.px},${p.py + 2 * dy} ${p.px - dx},${p.py + dy}`;
            const rightPts = `${p.px},${p.py - dz + 2 * dy} ${p.px + dx},${p.py - dz + dy} ${p.px + dx},${p.py + dy} ${p.px},${p.py + 2 * dy}`;
            return (
              <g key={idx}>
                <polygon points={topPts} fill={topColor} stroke={STROKE} strokeWidth="1.8" strokeLinejoin="round" />
                <polygon points={leftPts} fill={baseColor} stroke={STROKE} strokeWidth="1.8" strokeLinejoin="round" />
                <polygon points={rightPts} fill={rightColor} stroke={STROKE} strokeWidth="1.8" strokeLinejoin="round" />
              </g>
            );
          })}
        </svg>
      );
    }

    case 'cipherPairs':
      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
          <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap', justifyContent: 'center' }}>
            {spec.pairs.map((p, idx) => (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 6,
                  padding: '10px 16px',
                  borderRadius: 14,
                  background: '#F8FAFC',
                  border: '2px solid #E2E8F0',
                }}
              >
                {typeof p.left === 'string' ? (
                  <span className="font-display" style={{ fontSize: '1.35rem', fontWeight: 700, color: '#1D6FE2', letterSpacing: 2 }}>
                    {p.left}
                  </span>
                ) : (
                  <ShapeSvg shape={p.left} size={62} />
                )}
                {typeof p.right === 'string' ? (
                  <span className="font-display" style={{ fontSize: '1.3rem', fontWeight: 700, color: STROKE, letterSpacing: 2 }}>
                    {p.right}
                  </span>
                ) : (
                  <div style={{ display: 'flex', gap: 4 }}>
                    {p.right.map((sh, i) => (
                      <ShapeSvg key={i} shape={sh} size={28} />
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              padding: '10px 22px',
              borderRadius: 14,
              background: '#FFF7ED',
              border: '2.5px dashed #F97316',
            }}
          >
            {typeof spec.ask === 'string' ? (
              <span className="font-display" style={{ fontSize: '1.5rem', fontWeight: 700, color: STROKE, letterSpacing: 2 }}>
                {spec.ask}
              </span>
            ) : (
              <ShapeSvg shape={spec.ask} size={64} />
            )}
            <span style={{ fontSize: 22, fontWeight: 900, color: '#1D6FE2' }}>→</span>
            <span className="font-display" style={{ fontSize: '1.7rem', fontWeight: 700, color: '#F97316' }}>
              ?
            </span>
          </div>
        </div>
      );

    case 'shapeStrip':
      return (
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: compact ? 3 : 7,
            padding: spec.highlightBg ? '10px 14px' : '4px',
            borderRadius: 14,
            background: spec.highlightBg ? '#FFEDD5' : 'transparent',
            border: spec.highlightBg ? '2px solid #FDBA74' : 'none',
            flexWrap: 'wrap',
            justifyContent: 'center',
          }}
        >
          {spec.shapes.map((sh, i) => (
            <ShapeSvg key={i} shape={sh} size={compact ? 24 : 36} />
          ))}
        </div>
      );

    case 'stroopCard':
      return (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: spec.words.length === 1 ? '1fr' : `repeat(${Math.min(3, spec.words.length)}, auto)`,
            gap: '14px 26px',
            padding: '18px 28px',
            borderRadius: 16,
            background: '#F8FAFC',
            border: '2px solid #E2E8F0',
            justifyItems: 'center',
          }}
        >
          {spec.words.map((w, idx) => (
            <span
              key={idx}
              className="font-display"
              style={{
                fontSize: spec.words.length === 1 ? '2.1rem' : '1.45rem',
                fontWeight: 700,
                color: w.color,
                letterSpacing: 1.5,
              }}
            >
              {w.text}
            </span>
          ))}
        </div>
      );

    case 'scatterCount':
      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800, fontSize: '1.05rem' }}>
            <span>Kaç tane</span>
            <ShapeSvg shape={spec.target} size={32} />
            <span>vardır?</span>
          </div>
          <svg
            width="310"
            height="130"
            viewBox="0 0 310 130"
            style={{ background: '#FFFFFF', borderRadius: 14, border: '2px solid #CBD5E1' }}
          >
            {spec.items.map((it, i) => (
              <g key={i} transform={`translate(${it.x}, ${it.y})`}>
                <ShapeSvg shape={it.shape} size={28} />
              </g>
            ))}
          </svg>
        </div>
      );

    case 'stripeMissing': {
      const [c1, c2] = spec.stripes;
      const angle = spec.angle ?? -45;
      const patId = `diag_${reactId}`;
      if (spec.isOption) {
        return (
          <svg width={compact ? 74 : 92} height={compact ? 74 : 92} viewBox="0 0 80 80">
            <defs>
              <pattern
                id={patId}
                width="36"
                height="36"
                patternUnits="userSpaceOnUse"
                patternTransform={`rotate(${angle}) translate(${spec.offset}, 0)`}
              >
                <rect width="36" height="36" fill="#FFFFFF" />
                <line x1="6" y1="0" x2="6" y2="36" stroke={c1} strokeWidth="4.2" />
                <line x1="24" y1="0" x2="24" y2="36" stroke={c2} strokeWidth="4.2" />
              </pattern>
            </defs>
            <rect x="4" y="4" width="72" height="72" fill={`url(#${patId})`} stroke={STROKE} strokeWidth="3.2" />
          </svg>
        );
      }
      // L-shape missing bottom-right 80x80 square out of 160x140
      return (
        <svg width="190" height="150" viewBox="0 0 180 140">
          <defs>
            <pattern
              id={patId}
              width="36"
              height="36"
              patternUnits="userSpaceOnUse"
              patternTransform={`rotate(${angle}) translate(${spec.offset}, 0)`}
            >
              <rect width="36" height="36" fill="#FFFFFF" />
              <line x1="6" y1="0" x2="6" y2="36" stroke={c1} strokeWidth="4.2" />
              <line x1="24" y1="0" x2="24" y2="36" stroke={c2} strokeWidth="4.2" />
            </pattern>
          </defs>
          <path d="M10 10 H170 V60 H98 V132 H10 Z" fill={`url(#${patId})`} stroke={STROKE} strokeWidth="3.5" strokeLinejoin="miter" />
          <rect x="98" y="60" width="72" height="72" fill="#FFF7ED" stroke="#F97316" strokeWidth="2.5" strokeDasharray="6 4" />
          <text x="134" y="106" textAnchor="middle" fontSize="30" fontWeight="800" fill="#F97316">
            ?
          </text>
        </svg>
      );
    }

    case 'gears': {
      const r = compact ? 19 : 25;
      const spacing = compact ? 42 : 54;
      const w = spec.colors.length * spacing + 36;
      const h = compact ? 84 : 112;
      return (
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
          {spec.colors.map((col, idx) => (
            <GearSvg
              key={idx}
              cx={36 + idx * spacing}
              cy={h - r - 12 - (idx % 2 === 1 ? 8 : 0)}
              r={r}
              color={col}
              arrow={spec.arrows[idx]}
            />
          ))}
        </svg>
      );
    }

    case 'columnsView': {
      const colW = 28;
      const gap = 4;
      const baseLine = 136;
      const startX = 20;
      const childX = startX + spec.columns.length * (colW + gap) + 46;
      return (
        <svg width={childX + 46} height="156" viewBox={`0 0 ${childX + 46} 156`}>
          <line x1="10" y1={baseLine} x2={childX + 36} y2={baseLine} stroke="#94A3B8" strokeWidth="2.5" />
          {spec.columns.map((col, idx) => {
            const x = startX + idx * (colW + gap);
            const h = col.height * 16;
            const y = baseLine - h;
            return (
              <g key={idx}>
                <rect x={x} y={y} width={colW} height={h} rx="4" fill={col.color} stroke={STROKE} strokeWidth="2" />
                <ellipse cx={x + colW / 2} cy={y + 3} rx={colW / 2} ry="5" fill={col.color} stroke={STROKE} strokeWidth="1.8" />
              </g>
            );
          })}
          {/* Looking arrow */}
          <line x1={childX - 6} y1="68" x2={childX - 30} y2="68" stroke={STROKE} strokeWidth="2.4" strokeDasharray="4 3" />
          <polygon points={`${childX - 35},68 ${childX - 27},63 ${childX - 27},73`} fill={STROKE} />
          {/* Simple cute observer figure */}
          <circle cx={childX + 12} cy="68" r="11" fill="#FDE68A" stroke={STROKE} strokeWidth="2" />
          <circle cx={childX + 8} cy="66" r="1.8" fill={STROKE} />
          <rect x={childX + 4} y="80" width="16" height="28" rx="6" fill="#64748B" stroke={STROKE} strokeWidth="2" />
          <line x1={childX + 8} y1="108" x2={childX + 8} y2={baseLine} stroke={STROKE} strokeWidth="4" strokeLinecap="round" />
          <line x1={childX + 16} y1="108" x2={childX + 16} y2={baseLine} stroke={STROKE} strokeWidth="4" strokeLinecap="round" />
        </svg>
      );
    }

    case 'wordReflection': {
      const transformCss =
        spec.transform === 'flipY'
          ? 'scaleY(-1)'
          : spec.transform === 'flipX'
          ? 'scaleX(-1)'
          : spec.transform === 'rotate180'
          ? 'scale(-1, -1)'
          : 'none';
      const letters = spec.word.split('');
      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
          <div
            className="font-display"
            style={{
              display: 'flex',
              gap: 3,
              fontSize: compact ? '1.55rem' : '2.3rem',
              fontWeight: 700,
              color: '#1D6FE2',
              letterSpacing: 3,
              transform: spec.transform === 'partialFlip' ? 'none' : transformCss,
              userSelect: 'none',
            }}
          >
            {spec.transform === 'partialFlip'
              ? letters.map((ch, idx) => (
                  <span key={idx} style={{ display: 'inline-block', transform: idx % 2 === 0 ? 'scaleY(-1)' : 'none' }}>
                    {ch}
                  </span>
                ))
              : spec.word}
          </div>
          {spec.showWater && (
            <svg width="210" height="16" viewBox="0 0 210 16">
              <path
                d="M4 8 Q18 2, 32 8 T60 8 T88 8 T116 8 T144 8 T172 8 T206 8"
                fill="none"
                stroke="#0EA5E9"
                strokeWidth="4"
                strokeLinecap="round"
              />
            </svg>
          )}
        </div>
      );
    }

    case 'concentricCircles':
      return (
        <div style={{ display: 'flex', alignItems: 'center', gap: 18, flexWrap: 'wrap', justifyContent: 'center' }}>
          <svg width={compact ? 84 : 116} height={compact ? 84 : 116} viewBox="0 0 110 110">
            {[46, 30, 14].map((r, idx) => (
              <circle
                key={r}
                cx="55"
                cy="55"
                r={r}
                fill="none"
                stroke={spec.colors ? spec.colors[idx] : STROKE}
                strokeWidth={spec.colors ? '4.5' : '2.4'}
                strokeDasharray={spec.colors ? undefined : '5 4'}
              />
            ))}
          </svg>
          {spec.clues && (
            <ul style={{ margin: 0, paddingLeft: 18, textAlign: 'left', fontWeight: 700, fontSize: '0.98rem', lineHeight: 1.7 }}>
              {spec.clues.map((c, i) => (
                <li key={i}>{c}</li>
              ))}
            </ul>
          )}
        </div>
      );

    case 'iconGroup':
      return (
        <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap', justifyContent: 'center' }}>
          {spec.icons.map((it, idx) => (
            <div key={idx} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
              <span
                className="font-display"
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: '50%',
                  background: '#0EA5E9',
                  color: '#FFFFFF',
                  fontSize: '0.95rem',
                  fontWeight: 700,
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                {it.badge}
              </span>
              <IconSvg icon={it.icon} size={56} />
            </div>
          ))}
        </div>
      );

    case 'iconSingle':
      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
          <IconSvg icon={spec.icon} size={compact ? 52 : 68} />
          {spec.label && <span style={{ fontWeight: 800, fontSize: '0.88rem', color: STROKE }}>{spec.label}</span>}
        </div>
      );
  }
};
