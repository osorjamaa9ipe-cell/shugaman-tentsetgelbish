import React, { useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  XCircle,
} from 'lucide-react';
import { PlotState, ProblemAttempt, WorksheetProblem } from '../types/worksheet';
import { MathRenderer } from './MathRenderer';
import { MiniNumberLinePlotter } from './MiniNumberLinePlotter';

interface ProblemCardProps {
  problem: WorksheetProblem;
  attempt: ProblemAttempt;
  showAllSolutions: boolean;
  showWorkLines: boolean;
  onUpdateAnswer: (id: string, answer: string) => void;
  onUpdatePlot: (id: string, plot: PlotState) => void;
  onCheckProblem: (id: string) => void;
}

const QUICK_SYMBOLS = ['≤', '≥', '<', '>', '∞', ';'];

export const ProblemCard: React.FC<ProblemCardProps> = ({
  problem,
  attempt,
  showAllSolutions,
  showWorkLines,
  onUpdateAnswer,
  onUpdatePlot,
  onCheckProblem,
}) => {
  const [localShowSolution, setLocalShowSolution] = useState(false);
  const solutionVisible = showAllSolutions || localShowSolution;

  const formattedIndex = String(problem.index).padStart(2, '0');

  const currentPlot: PlotState = attempt.plot ?? {
    boundaryValue: 0,
    inclusive: true,
    direction: 'right',
  };

  const handleInsertSymbol = (sym: string) => {
    const nextVal = `${attempt.answer}${sym}`;
    onUpdateAnswer(problem.id, nextVal);
  };

  return (
    <article className="worksheet-surface print-break-inside-avoid rounded-xl border border-white/12 bg-[#140e30]/82 backdrop-blur-md p-5 sm:p-6 transition-colors">
      {/* Unboxed Header Metadata */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300 print-text-muted tabular-nums">
          <span className="font-mono font-semibold text-cyan-300 print-text-dark">
            Бодлого {formattedIndex}
          </span>
          <span aria-hidden="true">·</span>
          <span>{problem.sectionTitle}</span>
          <span aria-hidden="true">·</span>
          <span>{problem.difficulty}</span>
          <span aria-hidden="true">·</span>
          <span className="font-medium text-slate-200 print-text-dark">
            {problem.points} оноо
          </span>
        </div>

        {/* Status Feedback (Dual-coded icon + text, never hue-only) */}
        {attempt.checked && attempt.isCorrect !== null && (
          <div
            className={`no-print inline-flex items-center gap-1.5 text-xs font-semibold ${
              attempt.isCorrect ? 'text-emerald-300' : 'text-rose-300'
            }`}
          >
            {attempt.isCorrect ? (
              <>
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Зөв байна</span>
              </>
            ) : (
              <>
                <XCircle className="w-4 h-4 shrink-0" />
                <span>Дахин нягтална уу</span>
              </>
            )}
          </div>
        )}
      </div>

      {/* Problem Prompt & Mathematical Expression */}
      <div className="mt-3 space-y-3">
        <p className="text-[15px] sm:text-base leading-relaxed text-slate-100 print-text-dark">
          {problem.prompt}
        </p>

        {(problem.expression || problem.richExpression) && (
          <div className="inline-block rounded-lg border border-white/10 bg-[#0d0821]/75 px-4 py-2.5 print-border-dark print-bg-subtle">
            <MathRenderer
              expression={problem.expression}
              richExpression={problem.richExpression}
            />
          </div>
        )}
      </div>

      {/* Interactive Answer Area */}
      <div className="mt-4">
        {problem.format === 'choice' && problem.options ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {problem.options.map((opt, oIdx) => {
              const letter = ['А', 'Б', 'В', 'Г'][oIdx] ?? String(oIdx + 1);
              const isSelected = attempt.answer === opt;
              const isRightOption =
                attempt.checked && opt === problem.correctAnswer;
              const isWrongSelected =
                attempt.checked && isSelected && opt !== problem.correctAnswer;

              let btnStyle =
                'border-white/12 bg-white/[0.03] text-slate-200 hover:bg-white/[0.08] hover:border-white/25';

              if (isSelected && !attempt.checked) {
                btnStyle =
                  'border-cyan-400/70 bg-cyan-500/15 text-white';
              } else if (isRightOption && (isSelected || solutionVisible)) {
                btnStyle =
                  'border-emerald-400/70 bg-emerald-500/15 text-emerald-100';
              } else if (isWrongSelected) {
                btnStyle =
                  'border-rose-400/70 bg-rose-500/15 text-rose-100';
              }

              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => onUpdateAnswer(problem.id, opt)}
                  className={`flex items-center gap-2.5 rounded-lg border px-3.5 py-2.5 text-left text-sm transition-colors print-border-dark print-text-dark ${btnStyle}`}
                >
                  <span className="font-mono text-xs font-semibold text-cyan-300 print-text-dark shrink-0">
                    {letter})
                  </span>
                  <span className="math-expr text-sm">{opt}</span>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="space-y-3">
            {/* Number line plotter if applicable */}
            {problem.format === 'plot-and-input' && problem.numberLineTarget && (
              <MiniNumberLinePlotter
                value={currentPlot}
                onChange={(nextPlot) => onUpdatePlot(problem.id, nextPlot)}
                showSolutionOverlay={solutionVisible}
                targetBound={
                  problem.numberLineTarget.rayDirection === 'right'
                    ? problem.numberLineTarget.leftBound
                    : problem.numberLineTarget.rightBound
                }
                targetInclusive={
                  problem.numberLineTarget.rayDirection === 'right'
                    ? problem.numberLineTarget.leftInclusive
                    : problem.numberLineTarget.rightInclusive
                }
                targetDirection={problem.numberLineTarget.rayDirection}
              />
            )}

            {/* Text/Numeric Answer Input */}
            <div className="flex flex-wrap items-center gap-2 no-print">
              <div className="relative flex-1 min-w-[220px] max-w-md">
                <input
                  type="text"
                  value={attempt.answer}
                  onChange={(e) => onUpdateAnswer(problem.id, e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      onCheckProblem(problem.id);
                    }
                  }}
                  placeholder={problem.answerPlaceholder ?? 'Хариуг бичнэ үү'}
                  aria-label={`Бодлого ${formattedIndex} хариу`}
                  className="w-full rounded-lg border border-white/15 bg-[#0d0821]/85 px-3.5 py-2 text-sm font-mono text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                />
              </div>

              {problem.answerUnit && (
                <span className="text-sm text-slate-300">
                  {problem.answerUnit}
                </span>
              )}

              {/* Quick symbol helpers */}
              <div
                className="flex items-center gap-1"
                aria-label="Математик тэмдэгт оруулах"
              >
                {QUICK_SYMBOLS.map((sym) => (
                  <button
                    key={sym}
                    type="button"
                    onClick={() => handleInsertSymbol(sym)}
                    className="h-9 w-8 rounded-md border border-white/12 bg-white/5 text-xs font-mono text-slate-200 hover:bg-white/12 hover:text-white transition-colors"
                    title={`"${sym}" тэмдэг нэмэх`}
                  >
                    {sym}
                  </button>
                ))}
              </div>
            </div>

            {/* Print-only clean answer line */}
            <div className="hidden print-only pt-2 text-sm text-slate-700">
              Хариу: _________________________________________{' '}
              {problem.answerUnit ?? ''}
            </div>
          </div>
        )}
      </div>

      {/* Lined Work Area (useful for classroom handouts & step writing) */}
      {showWorkLines && (
        <div className="mt-4 rounded-lg border border-dashed border-white/15 p-3 print-border-dark">
          <div className="text-[11px] text-slate-400 print-text-muted mb-2">
            Бодолт хийх зай:
          </div>
          <div className="space-y-4">
            <div className="border-b border-white/10 print-border-dark h-3" />
            <div className="border-b border-white/10 print-border-dark h-3" />
            <div className="border-b border-white/10 print-border-dark h-3" />
          </div>
        </div>
      )}

      {/* Action Bar: Check Answer + Step-by-step Solution Toggle */}
      <div className="mt-4 pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 no-print">
        <button
          type="button"
          onClick={() => setLocalShowSolution((prev) => !prev)}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-cyan-300 transition-colors whitespace-nowrap shrink-0"
        >
          <HelpCircle className="w-3.5 h-3.5" />
          <span>Алхамчилсан бодолт</span>
          {solutionVisible ? (
            <ChevronUp className="w-3.5 h-3.5" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5" />
          )}
        </button>

        <button
          type="button"
          onClick={() => onCheckProblem(problem.id)}
          className="px-4 py-1.5 text-xs font-semibold rounded-lg bg-cyan-500/15 border border-cyan-400/40 text-cyan-200 hover:bg-cyan-500/25 hover:text-white transition-colors whitespace-nowrap shrink-0"
        >
          Шалгах
        </button>
      </div>

      {/* Step-by-Step Solution Panel */}
      {solutionVisible && (
        <div className="mt-3 rounded-lg border border-emerald-400/25 bg-emerald-950/25 p-4 text-sm text-slate-200 print-border-dark print-bg-subtle print-text-dark">
          <div className="text-xs font-semibold text-emerald-300 print-text-dark mb-2">
            Бодолтын алхам:
          </div>
          <ol className="list-decimal list-inside space-y-1.5 text-xs sm:text-sm leading-relaxed">
            {problem.solutionSteps.map((step, sIdx) => (
              <li key={sIdx} className="math-expr font-sans">
                {step}
              </li>
            ))}
          </ol>
          <div className="mt-2.5 pt-2 border-t border-emerald-400/20 text-xs sm:text-sm font-semibold text-emerald-200 print-text-dark">
            Эцсийн хариу: <span className="math-expr">{problem.finalAnswerDisplay}</span>
          </div>
        </div>
      )}
    </article>
  );
};
