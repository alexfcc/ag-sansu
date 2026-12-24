export type MathOperator = '+' | '−' | '×' | '÷';
export type MathCategory = 'all' | 'subtraction' | 'addition' | 'multiplication';

export interface MathProblem {
  id: string;
  numA: number;
  operator: MathOperator;
  numB: number;
  answer: number;
  expectedDigits: number; // 1, 2, 3
  userAnswer?: number;
  isCorrect?: boolean;
}

export interface MathUnit {
  id: string;
  category: 'subtraction' | 'addition' | 'multiplication';
  title: string;
  subTitle: string;
  gradeBadge: string;
  icon: string;
  colorTheme: {
    bg: string;
    border: string;
    text: string;
  };
  generateQuestions: (count: number) => MathProblem[];
}

export interface UnitBestRecord {
  unitId: string;
  bestTimeSeconds: number; // 満点時の最高タイム
  isPerfect: boolean;
  clearedAt: string;
}

export interface DailyStamp {
  date: string; // 'YYYY-MM-DD'
  solvedCount: number;
  stampType: 'star' | 'flower' | 'crown';
}

export interface QuizResult {
  unitId: string;
  unitTitle: string;
  totalQuestions: number;
  correctCount: number;
  elapsedSeconds: number;
  isPerfect: boolean;
  mistakes: MathProblem[];
  completedAt: string;
}
