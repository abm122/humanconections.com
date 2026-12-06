/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  IqGlyphCell,
  IqSpatialCubeOption,
  IqSpatialShapeOption,
} from '../data/iqTestData';

export const IqGlyphCellSvg: React.FC<{
  cell: IqGlyphCell;
  className?: string;
}> = ({ cell, className = 'w-full h-full' }) => {
  if (cell.kind === 'xor_segments') {
    const active = new Set(cell.segments || []);
    const segCoords: [number, number, number, number][] = [
      [20, 20, 80, 20], // 0: top
      [80, 20, 80, 80], // 1: right
      [20, 80, 80, 80], // 2: bottom
      [20, 20, 20, 80], // 3: left
      [50, 20, 50, 80], // 4: vertMid
      [20, 50, 80, 50], // 5: horizMid
      [20, 20, 80, 80], // 6: diagNWSE
      [80, 20, 20, 80], // 7: diagNESW
    ];

    return (
      <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
        {segCoords.map(([x1, y1, x2, y2], idx) => (
          <line
            key={`guide-${idx}`}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke="rgba(148, 163, 184, 0.18)"
            strokeWidth={1.6}
            strokeDasharray="2 3"
            strokeLinecap="round"
          />
        ))}
        {[
          [20, 20],
          [50, 20],
          [80, 20],
          [20, 50],
          [50, 50],
          [80, 50],
          [20, 80],
          [50, 80],
          [80, 80],
        ].map(([cx, cy], idx) => (
          <circle
            key={`node-${idx}`}
            cx={cx}
            cy={cy}
            r={2}
            fill="rgba(148, 163, 184, 0.35)"
          />
        ))}
        {segCoords.map(([x1, y1, x2, y2], idx) =>
          active.has(idx) ? (
            <line
              key={`active-${idx}`}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke="#38bdf8"
              strokeWidth={4.8}
              strokeLinecap="round"
            />
          ) : null
        )}
      </svg>
    );
  }

  if (cell.kind === 'clock_rings') {
    const rings = cell.ringsCount ?? 1;
    const deg = cell.handDeg ?? 0;
    const ringRadii = [40, 31, 22].slice(0, rings);
    const ticks = [0, 45, 90, 135, 180, 225, 270, 315];

    return (
      <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
        {ticks.map((t) => (
          <line
            key={t}
            x1={50}
            y1={5}
            x2={50}
            y2={9}
            stroke="rgba(148, 163, 184, 0.45)"
            strokeWidth={1.5}
            strokeLinecap="round"
            transform={`rotate(${t} 50 50)`}
          />
        ))}
        {ringRadii.map((r, i) => (
          <circle
            key={r}
            cx={50}
            cy={50}
            r={r}
            fill="none"
            stroke={i === 0 ? '#e2e8f0' : i === 1 ? '#fbbf24' : '#a78bfa'}
            strokeWidth={2.5}
          />
        ))}
        <g transform={`rotate(${deg} 50 50)`}>
          <line
            x1={50}
            y1={50}
            x2={50}
            y2={17}
            stroke="#38bdf8"
            strokeWidth={4}
            strokeLinecap="round"
          />
          <polygon points="50,11 44,22 56,22" fill="#38bdf8" />
        </g>
        <circle cx={50} cy={50} r={4.5} fill="#f8fafc" />
      </svg>
    );
  }

  if (cell.kind === 'quad_grid') {
    // [TL, TR, BR, BL]
    const quads = cell.quads || [0, 0, 0, 0];
    const rects: [number, number][] = [
      [13, 13], // TL
      [53, 13], // TR
      [53, 53], // BR
      [13, 53], // BL
    ];

    return (
      <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
        {rects.map(([x, y], idx) => {
          const val = quads[idx];
          const fill =
            val === 1
              ? '#06b6d4'
              : val === 2
              ? '#f59e0b'
              : val === 3
              ? '#8b5cf6'
              : 'rgba(30, 41, 59, 0.85)';
          const stroke =
            val === 1
              ? '#67e8f9'
              : val === 2
              ? '#fde68a'
              : val === 3
              ? '#ddd6fe'
              : '#475569';
          return (
            <g key={idx}>
              <rect
                x={x}
                y={y}
                width={34}
                height={34}
                rx={5}
                fill={fill}
                stroke={stroke}
                strokeWidth={2.2}
              />
              {val === 3 && (
                <>
                  <line
                    x1={x + 7}
                    y1={y + 7}
                    x2={x + 27}
                    y2={y + 27}
                    stroke="#f8fafc"
                    strokeWidth={2.2}
                    strokeLinecap="round"
                  />
                  <line
                    x1={x + 27}
                    y1={y + 7}
                    x2={x + 7}
                    y2={y + 27}
                    stroke="#f8fafc"
                    strokeWidth={2.2}
                    strokeLinecap="round"
                  />
                </>
              )}
            </g>
          );
        })}
      </svg>
    );
  }

  // 'composite'
  const hasDots = typeof cell.dotsCount === 'number' && cell.dotsCount > 0;
  const cy = hasDots ? 57 : 50;
  const scale = hasDots ? 0.8 : 1.0;

  const strokeColor = cell.outerStyle === 'filled_soft' ? '#38bdf8' : '#e2e8f0';
  const fillColor =
    cell.outerStyle === 'filled_soft' ? 'rgba(56, 189, 248, 0.18)' : 'none';
  const dashArray = cell.outerStyle === 'dashed' ? '7 4.5' : undefined;

  const renderOuter = () => {
    switch (cell.outerShape) {
      case 'circle':
        return (
          <circle
            cx={50}
            cy={50}
            r={37}
            fill={fillColor}
            stroke={strokeColor}
            strokeWidth={3.2}
            strokeDasharray={dashArray}
          />
        );
      case 'square':
        return (
          <rect
            x={15}
            y={15}
            width={70}
            height={70}
            rx={4}
            fill={fillColor}
            stroke={strokeColor}
            strokeWidth={3.2}
            strokeDasharray={dashArray}
          />
        );
      case 'triangle':
        return (
          <polygon
            points="50,12 87,82 13,82"
            fill={fillColor}
            stroke={strokeColor}
            strokeWidth={3.2}
            strokeLinejoin="round"
            strokeDasharray={dashArray}
          />
        );
      case 'diamond':
        return (
          <polygon
            points="50,10 90,50 50,90 10,50"
            fill={fillColor}
            stroke={strokeColor}
            strokeWidth={3.2}
            strokeLinejoin="round"
            strokeDasharray={dashArray}
          />
        );
      case 'hexagon':
        return (
          <polygon
            points="50,11 84,30 84,70 50,89 16,70 16,30"
            fill={fillColor}
            stroke={strokeColor}
            strokeWidth={3.2}
            strokeLinejoin="round"
            strokeDasharray={dashArray}
          />
        );
      default:
        return null;
    }
  };

  const renderInner = () => {
    switch (cell.innerShape) {
      case 'dot':
        return <circle cx={50} cy={50} r={9} fill="#fbbf24" />;
      case 'cross':
        return (
          <g stroke="#fbbf24" strokeWidth={4} strokeLinecap="round">
            <line x1={40} y1={50} x2={60} y2={50} />
            <line x1={50} y1={40} x2={50} y2={60} />
          </g>
        );
      case 'triangle':
        return (
          <polygon
            points="50,39 61,59 39,59"
            fill="#fbbf24"
            strokeLinejoin="round"
          />
        );
      case 'square':
        return <rect x={41} y={41} width={18} height={18} rx={2} fill="#fbbf24" />;
      case 'ring':
        return (
          <circle
            cx={50}
            cy={50}
            r={10}
            fill="none"
            stroke="#fbbf24"
            strokeWidth={3.2}
          />
        );
      default:
        return null;
    }
  };

  const dotsCount = cell.dotsCount ?? 0;

  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      {hasDots && (
        <g>
          {Array.from({ length: dotsCount }).map((_, idx) => {
            const spacing = dotsCount >= 6 ? 11.5 : 13;
            const cx = 50 + (idx - (dotsCount - 1) / 2) * spacing;
            return <circle key={idx} cx={cx} cy={12} r={3.8} fill="#fbbf24" />;
          })}
        </g>
      )}
      <g
        transform={`translate(50, ${cy}) scale(${scale}) translate(-50, -50)`}
      >
        {renderOuter()}
        {renderInner()}
        {typeof cell.arrowDeg === 'number' && (
          <g
            transform={`rotate(${cell.arrowDeg} 50 ${
              cell.outerShape === 'triangle' ? 56 : 50
            })`}
          >
            <line
              x1={50}
              y1={cell.outerShape === 'triangle' ? 69 : 66}
              x2={50}
              y2={cell.outerShape === 'triangle' ? 42 : 34}
              stroke="#38bdf8"
              strokeWidth={4.2}
              strokeLinecap="round"
            />
            <polygon
              points={
                cell.outerShape === 'triangle'
                  ? '50,35 43,47 57,47'
                  : '50,27 42,40 58,40'
              }
              fill="#38bdf8"
            />
          </g>
        )}
      </g>
    </svg>
  );
};

type CubeFaceSymbol = IqSpatialCubeOption['top'];

const CubeFaceGlyph: React.FC<{ symbol: CubeFaceSymbol }> = ({ symbol }) => {
  switch (symbol) {
    case 'circle':
      return (
        <circle
          cx={50}
          cy={50}
          r={24}
          fill="none"
          stroke="#38bdf8"
          strokeWidth={8}
        />
      );
    case 'cross':
      return (
        <g stroke="#fbbf24" strokeWidth={9} strokeLinecap="round">
          <line x1={26} y1={26} x2={74} y2={74} />
          <line x1={74} y1={26} x2={26} y2={74} />
        </g>
      );
    case 'filled':
      return (
        <rect
          x={20}
          y={20}
          width={60}
          height={60}
          rx={6}
          fill="#38bdf8"
          stroke="#bae6fd"
          strokeWidth={4}
        />
      );
    case 'triangle':
      return (
        <polygon
          points="50,20 80,76 20,76"
          fill="#34d399"
          stroke="#a7f3d0"
          strokeWidth={4}
          strokeLinejoin="round"
        />
      );
    case 'diag':
      return (
        <g>
          <line
            x1={16}
            y1={84}
            x2={84}
            y2={16}
            stroke="#f472b6"
            strokeWidth={10}
            strokeLinecap="round"
          />
          <circle cx={30} cy={30} r={7} fill="#f472b6" />
        </g>
      );
    case 'diamond':
      return (
        <polygon
          points="50,16 84,50 50,84 16,50"
          fill="none"
          stroke="#a78bfa"
          strokeWidth={8}
          strokeLinejoin="round"
        />
      );
  }
};

export const IqSpatialCubeNetSvg: React.FC<{ className?: string }> = ({
  className = 'w-full max-w-[210px] h-auto',
}) => {
  // 4 rows x 3 cols, each tile 46x46 at offset (8, 8)
  const tiles: { col: number; row: number; symbol: CubeFaceSymbol }[] = [
    { col: 1, row: 0, symbol: 'circle' },
    { col: 0, row: 1, symbol: 'cross' },
    { col: 1, row: 1, symbol: 'filled' },
    { col: 2, row: 1, symbol: 'triangle' },
    { col: 1, row: 2, symbol: 'diag' },
    { col: 1, row: 3, symbol: 'diamond' },
  ];
  const size = 46;
  const pad = 8;

  return (
    <svg
      viewBox={`0 0 ${size * 3 + pad * 2} ${size * 4 + pad * 2}`}
      className={className}
      aria-label="Utbrettet terningnett"
    >
      {tiles.map(({ col, row, symbol }) => {
        const x = pad + col * size;
        const y = pad + row * size;
        return (
          <g key={`${col}-${row}`}>
            <rect
              x={x}
              y={y}
              width={size}
              height={size}
              fill="#0f172a"
              stroke="#64748b"
              strokeWidth={2}
            />
            <g transform={`translate(${x}, ${y}) scale(${size / 100})`}>
              <CubeFaceGlyph symbol={symbol} />
            </g>
          </g>
        );
      })}
    </svg>
  );
};

export const IqSpatialCube3DSvg: React.FC<{
  option: IqSpatialCubeOption;
  className?: string;
}> = ({ option, className = 'w-24 h-24' }) => {
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden="true">
      {/* Top face */}
      <polygon
        points="60,22 96,40 60,58 24,40"
        fill="#1e293b"
        stroke="#94a3b8"
        strokeWidth={2}
        strokeLinejoin="round"
      />
      <g transform="matrix(0.36, 0.18, -0.36, 0.18, 60, 22)">
        <CubeFaceGlyph symbol={option.top} />
      </g>

      {/* Front (left-facing) face */}
      <polygon
        points="24,40 60,58 60,98 24,80"
        fill="#0f172a"
        stroke="#94a3b8"
        strokeWidth={2}
        strokeLinejoin="round"
      />
      <g transform="matrix(0.36, 0.18, 0, 0.40, 24, 40)">
        <CubeFaceGlyph symbol={option.front} />
      </g>

      {/* Right face */}
      <polygon
        points="60,58 96,40 96,80 60,98"
        fill="#0b1220"
        stroke="#94a3b8"
        strokeWidth={2}
        strokeLinejoin="round"
      />
      <g transform="matrix(0.36, -0.18, 0, 0.40, 60, 58)">
        <CubeFaceGlyph symbol={option.right} />
      </g>
    </svg>
  );
};

export const IqSpatialShapeSvg: React.FC<{
  option: Pick<IqSpatialShapeOption, 'rotationDeg' | 'mirrored' | 'dotCorner'>;
  className?: string;
}> = ({ option, className = 'w-24 h-24' }) => {
  const swapped = option.dotCorner === 'swapped';
  const mirrorTransform = option.mirrored ? 'scale(-1, 1)' : '';

  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <g
        transform={`translate(50, 50) rotate(${option.rotationDeg}) ${mirrorTransform} translate(-50, -50)`}
      >
        <path
          d="M 28 18 L 74 18 L 74 34 L 46 34 L 46 51 L 64 51 L 64 65 L 46 65 L 46 84 L 28 84 Z"
          fill="#1e293b"
          stroke="#e2e8f0"
          strokeWidth={3}
          strokeLinejoin="round"
        />
        {/* Markers */}
        {swapped ? (
          <>
            <circle cx={55} cy={58} r={5.2} fill="#34d399" />
            <rect x={59} y={21} width={10} height={10} rx={1.5} fill="#fbbf24" />
          </>
        ) : (
          <>
            <circle cx={64} cy={26} r={5.2} fill="#34d399" />
            <rect x={32} y={69} width={10} height={10} rx={1.5} fill="#fbbf24" />
          </>
        )}
      </g>
    </svg>
  );
};
