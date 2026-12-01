import React, { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCheck,
  Eye,
  EyeOff,
  FileSpreadsheet,
  PenLine,
  Printer,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';
import {
  SECTIONS,
  THEORY_CARDS,
  WORKSHEET_DATA,
} from './data/worksheetData';
import {
  PlotState,
  ProblemAttempt,
  SectionId,
  VariantId,
  WorksheetProblem,
} from './types/worksheet';
import { ProblemCard } from './components/ProblemCard';
import { NumberLineLab } from './components/NumberLineLab';

const normalizeAnswer = (val: string): string => {
  return val
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '')
    .replace(/<=/g, '≤')
    .replace(/>=/g, '≥')
    .replace(/infinity|inf/g, '∞')
    .replace(/,/g, ';');
};

const evaluateProblem = (
  problem: WorksheetProblem,
  attempt: ProblemAttempt
): boolean => {
  const normalizedUser = normalizeAnswer(attempt.answer);
  const textMatch = problem.acceptedAnswers.some(
    (ans) => normalizeAnswer(ans) === normalizedUser
  );

  if (problem.format === 'plot-and-input' && problem.numberLineTarget) {
    const plot = attempt.plot;
    if (!plot) return false;
    const target = problem.numberLineTarget;
    const targetBound =
      target.rayDirection === 'right' ? target.leftBound : target.rightBound;
    const targetInclusive =
      target.rayDirection === 'right'
        ? target.leftInclusive
        : target.rightInclusive;

    const plotMatch =
      plot.boundaryValue === targetBound &&
      plot.inclusive === targetInclusive &&
      plot.direction === target.rayDirection;

    return textMatch && plotMatch;
  }

  return textMatch;
};

export default function App() {
  const [variant, setVariant] = useState<VariantId>('A');
  const [activeSection, setActiveSection] = useState<SectionId>('all');
  const [showTheory, setShowTheory] = useState<boolean>(true);
  const [showAllSolutions, setShowAllSolutions] = useState<boolean>(false);
  const [showWorkLines, setShowWorkLines] = useState<boolean>(false);
  const [printMode, setPrintMode] = useState<'paper' | 'themed'>('paper');
  const [bgFailed, setBgFailed] = useState<boolean>(false);

  // Student info fields (editable for worksheet submission / print)
  const [studentName, setStudentName] = useState<string>('');
  const [studentClass, setStudentClass] = useState<string>('9А');
  const [worksheetDate, setWorksheetDate] = useState<string>(() => {
    const now = new Date();
    return `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, '0')}.${String(now.getDate()).padStart(2, '0')}`;
  });

  const [attempts, setAttempts] = useState<Record<string, ProblemAttempt>>({});

  useEffect(() => {
    document.body.classList.remove('print-paper', 'print-themed');
    document.body.classList.add(
      printMode === 'paper' ? 'print-paper' : 'print-themed'
    );
  }, [printMode]);

  const problems = WORKSHEET_DATA[variant];

  const getAttempt = (id: string): ProblemAttempt => {
    return (
      attempts[id] ?? {
        answer: '',
        plot: { boundaryValue: 0, inclusive: true, direction: 'right' },
        checked: false,
        isCorrect: null,
      }
    );
  };

  const handleUpdateAnswer = (id: string, answer: string) => {
    setAttempts((prev) => {
      const current = prev[id] ?? {
        answer: '',
        plot: { boundaryValue: 0, inclusive: true, direction: 'right' },
        checked: false,
        isCorrect: null,
      };
      return {
        ...prev,
        [id]: { ...current, answer, checked: false, isCorrect: null },
      };
    });
  };

  const handleUpdatePlot = (id: string, plot: PlotState) => {
    setAttempts((prev) => {
      const current = prev[id] ?? {
        answer: '',
        plot: { boundaryValue: 0, inclusive: true, direction: 'right' },
        checked: false,
        isCorrect: null,
      };
      return {
        ...prev,
        [id]: { ...current, plot, checked: false, isCorrect: null },
      };
    });
  };

  const handleCheckProblem = (id: string) => {
    const problem = problems.find((p) => p.id === id);
    if (!problem) return;
    const current = getAttempt(id);
    const isCorrect = evaluateProblem(problem, current);
    setAttempts((prev) => ({
      ...prev,
      [id]: { ...current, checked: true, isCorrect },
    }));
  };

  const handleCheckAll = () => {
    const next: Record<string, ProblemAttempt> = { ...attempts };
    for (const p of problems) {
      const current = getAttempt(p.id);
      next[p.id] = {
        ...current,
        checked: true,
        isCorrect: evaluateProblem(p, current),
      };
    }
    setAttempts(next);
  };

  const handleResetVariant = () => {
    const next = { ...attempts };
    for (const p of problems) {
      delete next[p.id];
    }
    setAttempts(next);
    setShowAllSolutions(false);
  };

  const handlePrint = (mode: 'paper' | 'themed') => {
    setPrintMode(mode);
    document.body.classList.remove('print-paper', 'print-themed');
    document.body.classList.add(mode === 'paper' ? 'print-paper' : 'print-themed');
    setTimeout(() => {
      window.print();
    }, 60);
  };

  const stats = useMemo(() => {
    let totalPoints = 0;
    let earnedPoints = 0;
    let checkedCount = 0;
    let correctCount = 0;

    for (const p of problems) {
      totalPoints += p.points;
      const att = attempts[p.id];
      if (att?.checked) {
        checkedCount += 1;
        if (att.isCorrect) {
          correctCount += 1;
          earnedPoints += p.points;
        }
      }
    }

    return {
      totalProblems: problems.length,
      totalPoints,
      earnedPoints,
      checkedCount,
      correctCount,
    };
  }, [problems, attempts]);

  const visibleSections = useMemo(() => {
    if (activeSection === 'all') return SECTIONS;
    if (activeSection === 'lab') return [];
    return SECTIONS.filter((s) => s.id === activeSection);
  }, [activeSection]);

  return (
    <div className="relative min-h-screen w-full text-slate-100">
      {/* Fixed Background Layer using the provided Ministry / Medle template */}
      <div
        className="bg-template-layer fixed inset-0 z-0 pointer-events-none bg-[#130b2e] overflow-hidden"
        aria-hidden="true"
      >
        {!bgFailed ? (
          <img
            src="/assets/aistudio/image_48261c8b.png"
            alt="Боловсролын яам болон Medle цахим сургуулийн арын загвар"
            referrerPolicy="no-referrer"
            onError={() => setBgFailed(true)}
            className="h-full w-full object-cover object-center select-none"
          />
        ) : (
          <div className="h-full w-full bg-[radial-gradient(circle_at_8%_20%,rgba(236,72,153,0.22),transparent_38%),radial-gradient(circle_at_90%_50%,rgba(99,102,241,0.25),transparent_48%),linear-gradient(180deg,#150d34_0%,#11092a_100%)]" />
        )}
      </div>

      {/* Main Scrollable Content Area framed inside the template's safe central workspace */}
      <main className="relative z-10 mx-auto max-w-[1160px] px-4 sm:px-6 lg:px-8 pt-24 sm:pt-28 pb-24">
        {/* Worksheet Title & Metadata Header */}
        <header className="worksheet-surface rounded-xl border border-white/12 bg-[#140e30]/82 backdrop-blur-md p-5 sm:p-7">
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5">
            <div className="space-y-2 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2 text-xs text-cyan-300 print-text-muted tabular-nums">
                <span>9-р анги</span>
                <span aria-hidden="true">·</span>
                <span>Математик (Алгебр)</span>
                <span aria-hidden="true">·</span>
                <span>Хувилбар {variant}</span>
                <span aria-hidden="true">·</span>
                <span>{stats.totalProblems} бодлого / {stats.totalPoints} оноо</span>
              </div>

              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-white print-text-dark [text-wrap:balance]">
                Шугаман тэнцэтгэл биш — Дасгал ажлын хуудас
              </h1>

              <p className="text-sm sm:text-[15px] text-slate-300 print-text-muted leading-relaxed">
                Нэг хувьсагчтай шугаман тэнцэтгэл биш, тоон шулууны дүрслэл, давхар тэнцэтгэл биш ба систем, өгүүлбэртэй бодлогын багц даалгавар.
              </p>
            </div>

            {/* Variant Switcher & Quick Print Actions */}
            <div className="flex flex-wrap items-center gap-2 no-print shrink-0">
              <div
                className="inline-flex items-center p-1 rounded-lg bg-slate-950/80 border border-white/12"
                role="group"
                aria-label="Хувилбар сонгох"
              >
                <button
                  type="button"
                  onClick={() => setVariant('A')}
                  className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    variant === 'A'
                      ? 'bg-cyan-500 text-slate-950'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  Хувилбар А
                </button>
                <button
                  type="button"
                  onClick={() => setVariant('B')}
                  className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    variant === 'B'
                      ? 'bg-cyan-500 text-slate-950'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  Хувилбар Б
                </button>
              </div>

              <button
                type="button"
                onClick={() => handlePrint('paper')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-white/15 bg-white/8 text-white hover:bg-white/15 transition-colors whitespace-nowrap shrink-0"
                title="Цагаан цаасан дээр хэмнэлттэй хэвлэх"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Хэвлэх (Цагаан)</span>
              </button>

              <button
                type="button"
                onClick={() => handlePrint('themed')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-fuchsia-400/35 bg-fuchsia-500/15 text-fuchsia-100 hover:bg-fuchsia-500/25 transition-colors whitespace-nowrap shrink-0"
                title="Арын загвартай нь хэвлэх / PDF хадгалах"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Загвартай PDF</span>
              </button>
            </div>
          </div>

          {/* Student Info Strip (Visible on screen and on printed A4 sheet) */}
          <div className="mt-5 pt-4 border-t border-white/10 print-border-dark grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="flex items-center gap-2 text-xs text-slate-300 print-text-dark">
              <span className="whitespace-nowrap font-medium">Сурагчийн нэр:</span>
              <input
                type="text"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                placeholder="____________________"
                className="w-full bg-transparent border-b border-white/20 print-border-dark px-1.5 py-1 text-sm text-white print-text-dark placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
              />
            </label>

            <label className="flex items-center gap-2 text-xs text-slate-300 print-text-dark">
              <span className="whitespace-nowrap font-medium">Анги, бүлэг:</span>
              <input
                type="text"
                value={studentClass}
                onChange={(e) => setStudentClass(e.target.value)}
                placeholder="9А"
                className="w-full bg-transparent border-b border-white/20 print-border-dark px-1.5 py-1 text-sm text-white print-text-dark placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
              />
            </label>

            <label className="flex items-center gap-2 text-xs text-slate-300 print-text-dark">
              <span className="whitespace-nowrap font-medium">Огноо:</span>
              <input
                type="text"
                value={worksheetDate}
                onChange={(e) => setWorksheetDate(e.target.value)}
                className="w-full bg-transparent border-b border-white/20 print-border-dark px-1.5 py-1 text-sm font-mono tabular-nums text-white print-text-dark focus:border-cyan-400 focus:outline-none"
              />
            </label>
          </div>
        </header>

        {/* Navigation & Action Toolbar */}
        <nav
          aria-label="Ажлын хуудасны хэсгүүд"
          className="mt-4 worksheet-surface rounded-xl border border-white/12 bg-[#140e30]/78 backdrop-blur-md p-3 no-print"
        >
          <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
            {/* Section Tabs */}
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setActiveSection('all')}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  activeSection === 'all'
                    ? 'bg-cyan-500 text-slate-950 font-semibold'
                    : 'bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                Бүх дасгал
              </button>
              {SECTIONS.map((sec) => (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => setActiveSection(sec.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                    activeSection === sec.id
                      ? 'bg-cyan-500 text-slate-950 font-semibold'
                      : 'bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {sec.number}. {sec.id === 'basics' ? 'Үндсэн ойлголт' : sec.id === 'solve' ? 'Тэнцэтгэл биш бодох' : sec.id === 'system' ? 'Систем ба давхар' : 'Өгүүлбэртэй'}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setActiveSection('lab')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  activeSection === 'lab'
                    ? 'bg-fuchsia-500 text-white font-semibold'
                    : 'bg-fuchsia-500/15 border border-fuchsia-400/30 text-fuchsia-200 hover:bg-fuchsia-500/25'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Тоон шулуун туршилт</span>
              </button>
            </div>

            {/* Worksheet Utility Actions */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowTheory((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                  showTheory
                    ? 'border-cyan-400/40 bg-cyan-500/10 text-cyan-200'
                    : 'border-white/12 bg-white/5 text-slate-300 hover:text-white'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Онолын санамж</span>
              </button>

              <button
                type="button"
                onClick={() => setShowWorkLines((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                  showWorkLines
                    ? 'border-cyan-400/40 bg-cyan-500/10 text-cyan-200'
                    : 'border-white/12 bg-white/5 text-slate-300 hover:text-white'
                }`}
              >
                <PenLine className="w-3.5 h-3.5" />
                <span>Бодох зай</span>
              </button>

              <button
                type="button"
                onClick={() => setShowAllSolutions((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                  showAllSolutions
                    ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200'
                    : 'border-white/12 bg-white/5 text-slate-300 hover:text-white'
                }`}
              >
                {showAllSolutions ? (
                  <EyeOff className="w-3.5 h-3.5" />
                ) : (
                  <Eye className="w-3.5 h-3.5" />
                )}
                <span>{showAllSolutions ? 'Бодолт нуух' : 'Бүх бодолт'}</span>
              </button>

              <button
                type="button"
                onClick={handleCheckAll}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-emerald-500 text-slate-950 hover:bg-emerald-400 transition-colors whitespace-nowrap shrink-0"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                <span>Бүгдийг шалгах</span>
              </button>

              <button
                type="button"
                onClick={handleResetVariant}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-white/12 bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white transition-colors whitespace-nowrap shrink-0"
                title="Оруулсан хариуг цэвэрлэх"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Шинэчлэх</span>
              </button>
            </div>
          </div>

          {/* Score Strip (only displays progress cleanly when student has checked answers) */}
          {stats.checkedCount > 0 && (
            <div className="mt-3 pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs tabular-nums">
              <div className="flex flex-wrap items-center gap-3 text-slate-300">
                <span>
                  Шалгасан:{' '}
                  <strong className="text-white">
                    {stats.checkedCount} / {stats.totalProblems}
                  </strong>
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  Зөв хариулт:{' '}
                  <strong className="text-emerald-300">
                    {stats.correctCount} бодлого
                  </strong>
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  Авсан оноо:{' '}
                  <strong className="text-cyan-300">
                    {stats.earnedPoints} / {stats.totalPoints} оноо
                  </strong>
                </span>
              </div>

              <div className="text-slate-400">
                Гүйцэтгэл:{' '}
                <strong className="text-white">
                  {Math.round((stats.earnedPoints / stats.totalPoints) * 100)}%
                </strong>
              </div>
            </div>
          )}
        </nav>

        {/* Quick Theory Reference Cards */}
        {showTheory && activeSection !== 'lab' && (
          <section
            aria-label="Онолын товч санамж"
            className="mt-5 worksheet-surface print-break-inside-avoid rounded-xl border border-white/12 bg-[#140e30]/78 backdrop-blur-md p-5"
          >
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-cyan-300 print-text-dark">
                <FileSpreadsheet className="w-4 h-4" />
                <span>Шугаман тэнцэтгэл бишийн онолын санамж</span>
              </div>
              <span className="text-xs text-slate-400 print-text-muted">
                Бодлого бодохын өмнө анхаарна уу
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {THEORY_CARDS.map((card) => (
                <div
                  key={card.title}
                  className="rounded-lg border border-white/10 bg-[#0d0821]/70 p-4 print-border-dark print-bg-subtle"
                >
                  <h2 className="text-xs font-semibold text-white print-text-dark">
                    {card.title}
                  </h2>
                  <div className="mt-2 math-expr text-xs sm:text-[13px] font-semibold text-cyan-300 print-text-dark">
                    {card.formula}
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-slate-300 print-text-muted">
                    {card.note}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Interactive Lab Section (when selected OR shown as helpful tool below on 'all'?) */}
        {activeSection === 'lab' && (
          <div className="mt-5">
            <NumberLineLab />
          </div>
        )}

        {/* Worksheet Exercise Sections */}
        {visibleSections.length > 0 && (
          <div className="mt-6 space-y-8">
            {visibleSections.map((sec) => {
              const sectionProblems = problems.filter(
                (p) => p.section === sec.id
              );
              const sectionPoints = sectionProblems.reduce(
                (acc, p) => acc + p.points,
                0
              );

              return (
                <section key={sec.id} className="space-y-4">
                  {/* Section Heading */}
                  <div className="worksheet-surface rounded-xl border border-white/12 bg-[#140e30]/75 backdrop-blur-md px-5 py-4 print-border-dark">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h2 className="text-lg sm:text-xl font-bold text-white print-text-dark">
                        {sec.number} бүлэг. {sec.title}
                      </h2>
                      <span className="text-xs font-medium text-cyan-300 print-text-muted tabular-nums">
                        {sectionProblems.length} бодлого · {sectionPoints} оноо
                      </span>
                    </div>
                    <p className="mt-1 text-xs sm:text-sm text-slate-300 print-text-muted">
                      {sec.learningGoal}
                    </p>
                  </div>

                  {/* Problems List */}
                  <div className="space-y-4">
                    {sectionProblems.map((problem) => (
                      <ProblemCard
                        key={problem.id}
                        problem={problem}
                        attempt={getAttempt(problem.id)}
                        showAllSolutions={showAllSolutions}
                        showWorkLines={showWorkLines}
                        onUpdateAnswer={handleUpdateAnswer}
                        onUpdatePlot={handleUpdatePlot}
                        onCheckProblem={handleCheckProblem}
                      />
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        )}

        {/* Also show Interactive Lab at the bottom of "All" view for quick testing (hidden in print) */}
        {activeSection === 'all' && (
          <div className="mt-10 no-print">
            <NumberLineLab />
          </div>
        )}
      </main>
    </div>
  );
}
