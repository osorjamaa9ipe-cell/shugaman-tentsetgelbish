import React from 'react';
import { ExpressionPart } from '../types/worksheet';

interface MathRendererProps {
  expression?: string;
  richExpression?: ExpressionPart[];
  className?: string;
}

export const MathRenderer: React.FC<MathRendererProps> = ({
  expression,
  richExpression,
  className = '',
}) => {
  if (richExpression && richExpression.length > 0) {
    return (
      <div
        className={`inline-flex flex-wrap items-center gap-2.5 math-expr text-base sm:text-lg text-white print-text-dark ${className}`}
      >
        {richExpression.map((part, idx) => {
          if (part.type === 'text') {
            return (
              <span key={idx} className="leading-none">
                {part.content}
              </span>
            );
          }

          if (part.type === 'fraction' && part.fraction) {
            return (
              <span
                key={idx}
                className="inline-flex flex-col items-center justify-center align-middle px-1 text-[0.92em]"
              >
                <span className="px-1.5 pb-0.5 border-b border-current leading-tight">
                  {part.fraction.num}
                </span>
                <span className="px-1.5 pt-0.5 leading-tight">
                  {part.fraction.den}
                </span>
              </span>
            );
          }

          if (part.type === 'system' && part.lines) {
            return (
              <div
                key={idx}
                className="inline-flex items-stretch gap-2 py-1"
              >
                <svg
                  width="14"
                  height={part.lines.length * 28}
                  viewBox={`0 0 14 ${part.lines.length * 28}`}
                  className="text-cyan-300 print-text-dark shrink-0"
                  aria-hidden="true"
                >
                  <path
                    d={`M 12 2 C 5 2, 7 ${part.lines.length * 14 - 4}, 2 ${part.lines.length * 14} C 7 ${part.lines.length * 14 + 4}, 5 ${part.lines.length * 28 - 2}, 12 ${part.lines.length * 28 - 2}`}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                  />
                </svg>
                <div className="flex flex-col justify-center gap-1.5">
                  {part.lines.map((line, lIdx) => (
                    <span key={lIdx} className="leading-snug">
                      {line}
                    </span>
                  ))}
                </div>
              </div>
            );
          }

          return null;
        })}
      </div>
    );
  }

  if (!expression) return null;

  return (
    <div
      className={`math-expr text-base sm:text-lg text-white print-text-dark tracking-tight ${className}`}
    >
      {expression}
    </div>
  );
};
