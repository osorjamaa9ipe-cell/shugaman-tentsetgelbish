import React from 'react';
import { PlotState } from '../types/worksheet';

interface MiniNumberLinePlotterProps {
  value: PlotState;
  onChange: (next: PlotState) => void;
  disabled?: boolean;
  showSolutionOverlay?: boolean;
  targetBound?: number;
  targetInclusive?: boolean;
  targetDirection?: 'left' | 'right';
}

const MIN_TICK = -7;
const MAX_TICK = 7;
const TICKS = Array.from({ length: MAX_TICK - MIN_TICK + 1 }, (_, i) => MIN_TICK + i);

export const MiniNumberLinePlotter: React.FC<MiniNumberLinePlotterProps> = ({
  value,
  onChange,
  disabled = false,
  showSolutionOverlay = false,
  targetBound,
  targetInclusive,
  targetDirection,
}) => {
  const width = 520;
  const height = 74;
  const padX = 28;
  const lineY = 34;

  const toX = (val: number) =>
    padX + ((val - MIN_TICK) / (MAX_TICK - MIN_TICK)) * (width - padX * 2);

  const boundX = toX(value.boundaryValue);
  const rayEndX = value.direction === 'right' ? width - 10 : 10;

  return (
    <div className="mt-3 rounded-lg border border-white/12 bg-slate-950/55 p-3 print-border-dark print-bg-subtle">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
        <span className="text-xs font-medium text-slate-300 print-text-muted">
          Тоон шулуун дээр дүрслэх (тоон дээр дарж цэгийг сонгоно уу):
        </span>
        <div className="flex flex-wrap items-center gap-1.5 no-print">
          <button
            type="button"
            disabled={disabled}
            onClick={() => onChange({ ...value, inclusive: !value.inclusive })}
            className={`px-2.5 py-1 text-xs font-medium rounded border transition-colors whitespace-nowrap shrink-0 ${
              value.inclusive
                ? 'bg-cyan-500/20 border-cyan-400/50 text-cyan-200'
                : 'bg-white/5 border-white/15 text-slate-200 hover:bg-white/10'
            }`}
            title="Цэгийн төрөл солих"
          >
            {value.inclusive ? '● Битүү цэг (≤, ≥)' : '○ Хоосон цэг (<, >)'}
          </button>

          <button
            type="button"
            disabled={disabled}
            onClick={() => onChange({ ...value, direction: 'left' })}
            className={`px-2.5 py-1 text-xs font-medium rounded border transition-colors whitespace-nowrap shrink-0 ${
              value.direction === 'left'
                ? 'bg-fuchsia-500/25 border-fuchsia-400/60 text-fuchsia-100'
                : 'bg-white/5 border-white/15 text-slate-300 hover:bg-white/10'
            }`}
          >
            ← Зүүн тийш
          </button>
          <button
            type="button"
            disabled={disabled}
            onClick={() => onChange({ ...value, direction: 'right' })}
            className={`px-2.5 py-1 text-xs font-medium rounded border transition-colors whitespace-nowrap shrink-0 ${
              value.direction === 'right'
                ? 'bg-fuchsia-500/25 border-fuchsia-400/60 text-fuchsia-100'
                : 'bg-white/5 border-white/15 text-slate-300 hover:bg-white/10'
            }`}
          >
            Баруун тийш →
          </button>
        </div>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto select-none overflow-visible"
        role="img"
        aria-label="Тоон шулуун"
      >
        {/* Base axis */}
        <line
          x1={10}
          y1={lineY}
          x2={width - 10}
          y2={lineY}
          stroke="currentColor"
          className="text-slate-500 print-text-muted"
          strokeWidth="1.5"
        />
        {/* Axis arrows */}
        <polyline
          points={`${width - 16},${lineY - 4} ${width - 9},${lineY} ${width - 16},${lineY + 4}`}
          fill="none"
          stroke="currentColor"
          className="text-slate-500 print-text-muted"
          strokeWidth="1.5"
        />
        <polyline
          points={`16,${lineY - 4} 9,${lineY} 16,${lineY + 4}`}
          fill="none"
          stroke="currentColor"
          className="text-slate-500 print-text-muted"
          strokeWidth="1.5"
        />

        {/* Shaded solution ray (hidden during blank print unless student plotted) */}
        <g className="no-print">
          <line
            x1={boundX}
            y1={lineY}
            x2={rayEndX}
            y2={lineY}
            stroke="#22d3ee"
            strokeWidth="4.5"
            strokeLinecap="round"
            opacity="0.85"
          />
          {/* Subtle hatch marks on active region */}
          {Array.from({ length: 14 }).map((_, idx) => {
            const step = 18;
            const hx =
              value.direction === 'right'
                ? boundX + 10 + idx * step
                : boundX - 10 - idx * step;
            if (hx < 18 || hx > width - 18) return null;
            return (
              <line
                key={idx}
                x1={hx - 4}
                y1={lineY - 8}
                x2={hx + 4}
                y2={lineY - 1}
                stroke="#22d3ee"
                strokeWidth="1.25"
                opacity="0.55"
              />
            );
          })}
        </g>

        {/* Correct answer overlay if requested */}
        {showSolutionOverlay &&
          typeof targetBound === 'number' &&
          targetDirection && (
            <g className="no-print">
              <line
                x1={toX(targetBound)}
                y1={lineY + 6}
                x2={targetDirection === 'right' ? width - 12 : 12}
                y2={lineY + 6}
                stroke="#34d399"
                strokeWidth="2.5"
                strokeDasharray="4 3"
              />
              <circle
                cx={toX(targetBound)}
                cy={lineY + 6}
                r="4"
                fill={targetInclusive ? '#34d399' : '#0f172a'}
                stroke="#34d399"
                strokeWidth="2"
              />
            </g>
          )}

        {/* Ticks and clickable hit targets */}
        {TICKS.map((tick) => {
          const x = toX(tick);
          const isZero = tick === 0;
          const isSelected = tick === value.boundaryValue;
          return (
            <g
              key={tick}
              className={disabled ? 'cursor-default' : 'cursor-pointer group'}
              onClick={() => {
                if (!disabled) {
                  onChange({ ...value, boundaryValue: tick });
                }
              }}
            >
              <rect
                x={x - 14}
                y={8}
                width={28}
                height={58}
                fill="transparent"
              />
              <line
                x1={x}
                y1={lineY - (isZero ? 7 : 5)}
                x2={x}
                y2={lineY + (isZero ? 7 : 5)}
                stroke="currentColor"
                className={
                  isSelected
                    ? 'text-cyan-300'
                    : isZero
                    ? 'text-slate-300 print-text-dark'
                    : 'text-slate-500 group-hover:text-slate-300'
                }
                strokeWidth={isZero ? '1.75' : '1.25'}
              />
              <text
                x={x}
                y={lineY + 23}
                textAnchor="middle"
                className={`text-[11px] font-mono tabular-nums transition-colors ${
                  isSelected
                    ? 'fill-cyan-300 font-bold'
                    : 'fill-slate-400 group-hover:fill-white print-text-muted'
                }`}
              >
                {tick}
              </text>
            </g>
          );
        })}

        {/* Boundary Circle */}
        <circle
          cx={boundX}
          cy={lineY}
          r="6"
          className="no-print"
          fill={value.inclusive ? '#22d3ee' : '#120c2c'}
          stroke="#22d3ee"
          strokeWidth="2.5"
        />
      </svg>

      <div className="mt-1 flex items-center justify-between text-xs text-slate-400 print-text-muted no-print">
        <span>
          Сонгосон дүрслэл:{' '}
          <strong className="text-cyan-300 font-mono tabular-nums">
            x {value.direction === 'right' ? (value.inclusive ? '≥' : '>') : value.inclusive ? '≤' : '<'}{' '}
            {value.boundaryValue}
          </strong>
        </span>
        <span className="font-mono tabular-nums text-slate-300">
          {value.direction === 'right'
            ? `${value.inclusive ? '[' : '('}${value.boundaryValue}; +∞)`
            : `(-∞; ${value.boundaryValue}${value.inclusive ? ']' : ')'}`}
        </span>
      </div>
    </div>
  );
};
