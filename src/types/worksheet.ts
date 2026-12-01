export type VariantId = 'A' | 'B';

export type SectionId =
  | 'all'
  | 'basics'
  | 'solve'
  | 'system'
  | 'applied'
  | 'lab';

export type ProblemFormat = 'choice' | 'input' | 'plot-and-input';

export type DifficultyLevel = 'Суурь түвшин' | 'Дундаж түвшин' | 'Ахисан түвшин';

export interface NumberLineTarget {
  mode: 'ray' | 'segment';
  leftBound?: number;
  leftInclusive?: boolean;
  rightBound?: number;
  rightInclusive?: boolean;
  rayDirection?: 'left' | 'right';
}

export interface MathFraction {
  num: string;
  den: string;
}

export interface ExpressionPart {
  type: 'text' | 'fraction' | 'system';
  content?: string;
  fraction?: MathFraction;
  lines?: string[];
}

export interface WorksheetProblem {
  id: string;
  index: number;
  section: Exclude<SectionId, 'all' | 'lab'>;
  sectionTitle: string;
  difficulty: DifficultyLevel;
  points: number;
  format: ProblemFormat;
  prompt: string;
  expression?: string;
  richExpression?: ExpressionPart[];
  hint?: string;
  options?: string[];
  correctAnswer: string;
  acceptedAnswers: string[];
  answerPlaceholder?: string;
  answerUnit?: string;
  numberLineTarget?: NumberLineTarget;
  solutionSteps: string[];
  finalAnswerDisplay: string;
}

export interface SectionInfo {
  id: Exclude<SectionId, 'all' | 'lab'>;
  number: string;
  title: string;
  subtitle: string;
  learningGoal: string;
}

export interface PlotState {
  boundaryValue: number;
  inclusive: boolean;
  direction: 'left' | 'right';
}

export interface ProblemAttempt {
  answer: string;
  plot?: PlotState;
  checked: boolean;
  isCorrect: boolean | null;
}
