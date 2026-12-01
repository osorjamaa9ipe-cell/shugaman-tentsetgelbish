import React, { useMemo, useState } from 'react';
import { CheckCircle2, RotateCcw, XCircle } from 'lucide-react';

type Op = '<' | '≤' | '>' | '≥';

interface Preset {
  label: string;
  a: number;
  b: number;
  c: number;
  op: Op;
}

const PRESETS: Preset[] = [
  { label: '2x - 4 > 0', a: 2, b: -4, c: 0, op: '>' },
  { label: '-3x + 6 ≤ 0', a: -3, b: 6, c: 0, op: '≤' },
  { label: '-2x - 3 ≥ 5', a: -2, b: -3, c: 5, op: '≥' },
  { label: '4x + 5 < 13', a: 4, b: 5, c: 13, op: '<' },
];

const flipOp = (op: Op): Op => {
  switch (op) {
    case '<':
      return '>';
    case '≤':
      return '≥';
    case '>':
      return '<';
    case '≥':
      return '≤';
  }
};

const formatNum = (n: number): string => {
  if (Number.isInteger(n)) return String(n);
  return n.toFixed(2).replace(/\.?0+$/, '');
};

export const NumberLineLab: React.FC = () => {
  const [a, setA] = useState<number>(-2);
  const [b, setB] = useState<number>(4);
  const [c, setC] = useState<number>(10);
  const [op, setOp] = useState<Op>('≤');
  const [testX, setTestX] = useState<number>(-1);

  const solved = useMemo(() => {
    const rhs = c - b;
    const flipped = a < 0;
    const finalOp = flipped ? flipOp(op) : op;
    const bound = rhs / a;
    const inclusive = finalOp === '≤' || finalOp === '≥';
    const direction: 'left' | 'right' =
      finalOp === '>' || finalOp === '≥' ? 'right' : 'left';

    const lhsVal = a * testX + b;
    let isTestTrue = false;
    switch (op) {
      case '<':
        isTestTrue = lhsVal < c;
        break;
      case '≤':
        isTestTrue = lhsVal <= c;
        break;
      case '>':
        isTestTrue = lhsVal > c;
        break;
      case '≥':
        isTestTrue = lhsVal >= c;
        break;
    }

    const boundStr = formatNum(bound);
    const intervalStr =
      direction === 'right'
        ? `${inclusive ? '[' : '('}${boundStr}; +∞)`
        : `(-∞; ${boundStr}${inclusive ? ']' : ')'}`;

    return {
      rhs,
      flipped,
      finalOp,
      bound,
      boundStr,
      inclusive,
      direction,
      lhsVal,
      isTestTrue,
      intervalStr,
    };
  }, [a, b, c, op, testX]);

  const width = 680;
  const height = 160;
  const padX = 36;
  const lineY = 76;
  const minTick = -10;
  const maxTick = 10;

  const toX = (val: number) => {
    const clamped = Math.max(minTick - 0.8, Math.min(maxTick + 0.8, val));
    return padX + ((clamped - minTick) / (maxTick - minTick)) * (width - padX * 2);
  };

  const boundInView = solved.bound >= minTick && solved.bound <= maxTick;
  const boundX = toX(solved.bound);
  const rayEndX = solved.direction === 'right' ? width - 16 : 16;
  const testPointX = toX(testX);

  const formatEq = () => {
    const aPart = a === 1 ? 'x' : a === -1 ? '-x' : `${a}x`;
    const bPart = b === 0 ? '' : b > 0 ? ` + ${b}` : ` - ${Math.abs(b)}`;
    return `${aPart}${bPart} ${op} ${c}`;
  };

  const handleSetA = (nextA: number) => {
    if (nextA === 0) {
      setA(a > 0 ? -1 : 1);
    } else {
      setA(nextA);
    }
  };

  return (
    <section
      aria-label="Тоон шулуун ба тэнцэтгэл бишийн интерактив туршилт"
      className="worksheet-surface rounded-xl border border-white/12 bg-[#140e30]/85 backdrop-blur-md p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-white/10">
        <div>
          <h2 className="text-lg sm:text-xl font-semibold text-white">
            Тоон шулуун ба тэнцэтгэл бишийн туршилтын талбар
          </h2>
          <p className="text-sm text-slate-300 mt-0.5">
            Коэффициентүүдийг өөрчилж, тэмдэг эсрэгээр эргэх дүрэм болон дурын x₀ утга дээр үнэн/худал эсэхийг шалгаарай.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => {
                setA(p.a);
                setB(p.b);
                setC(p.c);
                setOp(p.op);
              }}
              className="px-3 py-1.5 text-xs font-mono rounded-lg border border-white/12 bg-white/5 text-slate-200 hover:bg-white/10 hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              {p.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              setA(-2);
              setB(4);
              setC(10);
              setOp('≤');
              setTestX(-1);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-white/12 bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Анхны төлөв
          </button>
        </div>
      </div>

      {/* Two-Zone Sandbox Layout: 65% Visual Stage / 35% Control & Concept Deck */}
      <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Zone: Interactive Stage */}
        <div className="lg:col-span-7 flex flex-col justify-between rounded-xl border border-white/10 bg-[#0d0821]/80 p-4 sm:p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-3 mb-2">
            <div>
              <span className="text-xs text-slate-400">Тэнцэтгэл биш</span>
              <div className="math-expr text-2xl sm:text-3xl font-semibold text-white mt-0.5">
                {formatEq()}
              </div>
            </div>
            <div className="text-right">
              <span className="text-xs text-slate-400">Шийдийн завсар</span>
              <div className="math-expr text-lg sm:text-xl font-semibold text-cyan-300 mt-0.5">
                x ∈ {solved.intervalStr}
              </div>
            </div>
          </div>

          {/* Coordinate Number Line SVG */}
          <div className="my-3">
            <svg
              viewBox={`0 0 ${width} ${height}`}
              className="w-full h-auto select-none overflow-visible"
              role="img"
              aria-label="Координатын тоон шулуун"
            >
              {/* Shaded Solution Region */}
              <rect
                x={solved.direction === 'right' ? boundX : 16}
                y={lineY - 22}
                width={
                  solved.direction === 'right'
                    ? Math.max(0, width - 16 - boundX)
                    : Math.max(0, boundX - 16)
                }
                height={22}
                fill="url(#solutionGrad)"
                opacity="0.35"
              />

              <defs>
                <linearGradient id="solutionGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="#e879f9" stopOpacity="0.25" />
                </linearGradient>
              </defs>

              {/* Base Axis */}
              <line
                x1={16}
                y1={lineY}
                x2={width - 16}
                y2={lineY}
                stroke="#64748b"
                strokeWidth="1.75"
              />
              <polyline
                points={`${width - 23},${lineY - 4} ${width - 15},${lineY} ${width - 23},${lineY + 4}`}
                fill="none"
                stroke="#64748b"
                strokeWidth="1.75"
              />
              <polyline
                points={`23,${lineY - 4} 15,${lineY} 23,${lineY + 4}`}
                fill="none"
                stroke="#64748b"
                strokeWidth="1.75"
              />

              {/* Highlighted Solution Ray */}
              <line
                x1={boundX}
                y1={lineY}
                x2={rayEndX}
                y2={lineY}
                stroke="#22d3ee"
                strokeWidth="5"
                strokeLinecap="round"
              />

              {/* Ticks -10 to 10 */}
              {Array.from({ length: 21 }, (_, idx) => minTick + idx).map((tick) => {
                const x = toX(tick);
                const isMajor = tick % 2 === 0;
                const isZero = tick === 0;
                return (
                  <g key={tick}>
                    <line
                      x1={x}
                      y1={lineY - (isZero ? 9 : isMajor ? 6 : 4)}
                      x2={x}
                      y2={lineY + (isZero ? 9 : isMajor ? 6 : 4)}
                      stroke={isZero ? '#e2e8f0' : '#64748b'}
                      strokeWidth={isZero ? '1.75' : '1.25'}
                    />
                    {isMajor && (
                      <text
                        x={x}
                        y={lineY + 25}
                        textAnchor="middle"
                        className="fill-slate-400 text-[11px] font-mono tabular-nums"
                      >
                        {tick}
                      </text>
                    )}
                  </g>
                );
              })}

              {/* Boundary Value Label & Circle */}
              <g>
                <line
                  x1={boundX}
                  y1={lineY - 34}
                  x2={boundX}
                  y2={lineY - 8}
                  stroke="#22d3ee"
                  strokeWidth="1.25"
                  strokeDasharray="3 3"
                />
                <text
                  x={boundX}
                  y={lineY - 40}
                  textAnchor="middle"
                  className="fill-cyan-300 text-xs font-mono font-semibold tabular-nums"
                >
                  {boundInView ? solved.boundStr : `(${solved.boundStr})`}
                </text>
                <circle
                  cx={boundX}
                  cy={lineY}
                  r="6.5"
                  fill={solved.inclusive ? '#22d3ee' : '#0d0821'}
                  stroke="#22d3ee"
                  strokeWidth="2.5"
                />
              </g>

              {/* Test Point x0 Marker */}
              <g>
                <line
                  x1={testPointX}
                  y1={lineY + 8}
                  x2={testPointX}
                  y2={lineY + 46}
                  stroke={solved.isTestTrue ? '#34d399' : '#fb7185'}
                  strokeWidth="1.75"
                />
                <circle
                  cx={testPointX}
                  cy={lineY}
                  r="5"
                  fill={solved.isTestTrue ? '#34d399' : '#fb7185'}
                />
                <text
                  x={testPointX}
                  y={lineY + 62}
                  textAnchor="middle"
                  className={`text-xs font-mono font-semibold tabular-nums ${
                    solved.isTestTrue ? 'fill-emerald-300' : 'fill-rose-300'
                  }`}
                >
                  x₀ = {testX}
                </text>
              </g>
            </svg>
          </div>

          {/* Interactive Test Point Slider & Dual-Coded Verification */}
          <div className="pt-3 border-t border-white/10 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="test-x-slider"
                className="text-xs font-medium text-slate-300"
              >
                Шалгах цэг <span className="font-mono text-white">x₀ = {testX}</span>
              </label>
              <div
                className={`inline-flex items-center gap-1.5 text-xs font-semibold tabular-nums ${
                  solved.isTestTrue ? 'text-emerald-300' : 'text-rose-300'
                }`}
              >
                {solved.isTestTrue ? (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>
                      ҮНЭН ({formatNum(solved.lhsVal)} {op} {c})
                    </span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-4 h-4" />
                    <span>
                      ХУДАЛ ({formatNum(solved.lhsVal)} {op} {c} биелэхгүй)
                    </span>
                  </>
                )}
              </div>
            </div>

            <input
              id="test-x-slider"
              type="range"
              min={-10}
              max={10}
              step={1}
              value={testX}
              onChange={(e) => setTestX(Number(e.target.value))}
              className="w-full accent-cyan-400 cursor-pointer"
            />
          </div>
        </div>

        {/* Right Zone: Parameter Controls & Step-by-step Concept Deck */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-4 rounded-xl border border-white/10 bg-[#0d0821]/65 p-4 sm:p-5">
          <div className="space-y-4">
            {/* Inequality Operator Selector */}
            <div>
              <span className="block text-xs font-medium text-slate-300 mb-2">
                Тэнцэтгэл бишийн тэмдэг
              </span>
              <div className="grid grid-cols-4 gap-1.5 p-1 rounded-lg bg-slate-950/80 border border-white/10">
                {(['<', '≤', '>', '≥'] as Op[]).map((symbol) => (
                  <button
                    key={symbol}
                    type="button"
                    onClick={() => setOp(symbol)}
                    className={`py-2 text-sm font-mono font-semibold rounded-md transition-colors ${
                      op === symbol
                        ? 'bg-cyan-500 text-slate-950'
                        : 'text-slate-300 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    {symbol}
                  </button>
                ))}
              </div>
            </div>

            {/* Sliders for a, b, c */}
            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <label htmlFor="slider-a" className="text-slate-300">
                    Коэффициент a (a ≠ 0)
                  </label>
                  <span className="font-mono font-semibold text-white tabular-nums">
                    a = {a}
                  </span>
                </div>
                <input
                  id="slider-a"
                  type="range"
                  min={-6}
                  max={6}
                  step={1}
                  value={a}
                  onChange={(e) => handleSetA(Number(e.target.value))}
                  className="w-full accent-fuchsia-400 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <label htmlFor="slider-b" className="text-slate-300">
                    Сул гишүүн b
                  </label>
                  <span className="font-mono font-semibold text-white tabular-nums">
                    b = {b}
                  </span>
                </div>
                <input
                  id="slider-b"
                  type="range"
                  min={-12}
                  max={12}
                  step={1}
                  value={b}
                  onChange={(e) => setB(Number(e.target.value))}
                  className="w-full accent-cyan-400 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <label htmlFor="slider-c" className="text-slate-300">
                    Баруун тал c
                  </label>
                  <span className="font-mono font-semibold text-white tabular-nums">
                    c = {c}
                  </span>
                </div>
                <input
                  id="slider-c"
                  type="range"
                  min={-12}
                  max={12}
                  step={1}
                  value={c}
                  onChange={(e) => setC(Number(e.target.value))}
                  className="w-full accent-cyan-400 cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Live Algebraic Steps */}
          <div className="rounded-lg border border-white/10 bg-slate-950/60 p-3.5 space-y-2">
            <div className="text-xs font-semibold text-slate-300">
              Бодолтын алхмууд
            </div>
            <div className="math-expr text-xs sm:text-sm text-slate-200 space-y-1.5">
              <div>1) {formatEq()}</div>
              <div>
                2) {a}x {op} {c} {b >= 0 ? `- ${b}` : `+ ${Math.abs(b)}`} ⇒ {a}x {op}{' '}
                {solved.rhs}
              </div>
              <div
                className={
                  solved.flipped ? 'text-amber-300 font-semibold' : 'text-cyan-300 font-semibold'
                }
              >
                3) x {solved.finalOp} {solved.boundStr}
                {solved.flipped && '  (сөрөг тоонд хуваасан тул тэмдэг эргэв!)'}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
