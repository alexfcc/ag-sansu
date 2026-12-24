import { Injectable } from '@angular/core';
import { MathProblem, MathUnit, MathCategory } from '../models/math.model';

@Injectable({
  providedIn: 'root'
})
export class UnitService {
  /** 登録されている全単元リスト */
  public readonly units: MathUnit[] = [
    // -------------------------------------------------------------
    // ひきざん（引き算）グループ
    // -------------------------------------------------------------
    {
      id: 'sub-single',
      category: 'subtraction',
      title: '１けた の ひきざん',
      subTitle: 'こたえ： 1けた（基本）',
      gradeBadge: '小1',
      icon: '🐣',
      colorTheme: {
        bg: '#fffbeb',
        border: '#fbbf24',
        text: '#78350f'
      },
      generateQuestions: (count: number) => {
        const pairs: MathProblem[] = [];
        // 0〜9 の引き算 (a >= b)
        for (let a = 0; a <= 9; a++) {
          for (let b = 0; b <= a; b++) {
            const ans = a - b;
            pairs.push({
              id: `sub-single-${a}-${b}`,
              numA: a,
              operator: '−',
              numB: b,
              answer: ans,
              expectedDigits: 1
            });
          }
        }
        return shuffleAndSlice(pairs, count);
      }
    },
    {
      id: 'sub-under20',
      category: 'subtraction',
      title: '１９まで の ひきざん',
      subTitle: 'くりさがり ＆ 2けた',
      gradeBadge: '小1',
      icon: '🦁',
      colorTheme: {
        bg: '#f0fdf4',
        border: '#4ade80',
        text: '#14532d'
      },
      generateQuestions: (count: number) => {
        const pairs: MathProblem[] = [];
        // 10〜19 の引き算
        for (let a = 10; a <= 19; a++) {
          for (let b = 1; b <= a; b++) {
            const ans = a - b;
            pairs.push({
              id: `sub-under20-${a}-${b}`,
              numA: a,
              operator: '−',
              numB: b,
              answer: ans,
              expectedDigits: ans >= 10 ? 2 : 1
            });
          }
        }
        return shuffleAndSlice(pairs, count);
      }
    },
    {
      id: 'sub-double-simple',
      category: 'subtraction',
      title: '２けた の ひきざん (かんたん)',
      subTitle: 'くりさがり なし',
      gradeBadge: '小2',
      icon: '🎯',
      colorTheme: {
        bg: '#f0f9ff',
        border: '#38bdf8',
        text: '#0c4a6e'
      },
      generateQuestions: (count: number) => {
        const pairs: MathProblem[] = [];
        for (let a10 = 2; a10 <= 9; a10++) {
          for (let a1 = 0; a1 <= 9; a1++) {
            const a = a10 * 10 + a1;
            for (let b10 = 1; b10 <= a10; b10++) {
              for (let b1 = 0; b1 <= a1; b1++) {
                const b = b10 * 10 + b1;
                if (a > b) {
                  const ans = a - b;
                  pairs.push({
                    id: `sub-d-s-${a}-${b}`,
                    numA: a,
                    operator: '−',
                    numB: b,
                    answer: ans,
                    expectedDigits: ans >= 10 ? 2 : 1
                  });
                }
              }
            }
          }
        }
        return shuffleAndSlice(pairs, count);
      }
    },
    {
      id: 'sub-double-borrow',
      category: 'subtraction',
      title: '２けた の ひきざん (チャレンジ)',
      subTitle: 'くりさがり あり！',
      gradeBadge: '小2',
      icon: '🔥',
      colorTheme: {
        bg: '#fdf2f8',
        border: '#f472b6',
        text: '#831843'
      },
      generateQuestions: (count: number) => {
        const pairs: MathProblem[] = [];
        for (let a10 = 2; a10 <= 9; a10++) {
          for (let a1 = 0; a1 <= 8; a1++) {
            const a = a10 * 10 + a1;
            for (let b10 = 1; b10 < a10; b10++) {
              for (let b1 = a1 + 1; b1 <= 9; b1++) { // 必ずくり下がりが発生
                const b = b10 * 10 + b1;
                const ans = a - b;
                pairs.push({
                  id: `sub-d-b-${a}-${b}`,
                  numA: a,
                  operator: '−',
                  numB: b,
                  answer: ans,
                  expectedDigits: ans >= 10 ? 2 : 1
                });
              }
            }
          }
        }
        return shuffleAndSlice(pairs, count);
      }
    },

    // -------------------------------------------------------------
    // たしざん（足し算）グループ
    // -------------------------------------------------------------
    {
      id: 'add-single-simple',
      category: 'addition',
      title: '１けた の たしざん (くりあがりなし)',
      subTitle: 'こたえ： 9まで',
      gradeBadge: '小1',
      icon: '🌱',
      colorTheme: {
        bg: '#fffbeb',
        border: '#f59e0b',
        text: '#78350f'
      },
      generateQuestions: (count: number) => {
        const pairs: MathProblem[] = [];
        for (let a = 1; a <= 8; a++) {
          for (let b = 1; b <= 9 - a; b++) {
            pairs.push({
              id: `add-s-s-${a}-${b}`,
              numA: a,
              operator: '+',
              numB: b,
              answer: a + b,
              expectedDigits: 1
            });
          }
        }
        return shuffleAndSlice(pairs, count);
      }
    },
    {
      id: 'add-single-carry',
      category: 'addition',
      title: '１けた の たしざん (くりあがりあり)',
      subTitle: 'こたえ： 10〜18',
      gradeBadge: '小1',
      icon: '🌟',
      colorTheme: {
        bg: '#fef3c7',
        border: '#eab308',
        text: '#713f12'
      },
      generateQuestions: (count: number) => {
        const pairs: MathProblem[] = [];
        for (let a = 2; a <= 9; a++) {
          for (let b = 10 - a; b <= 9; b++) {
            const ans = a + b;
            pairs.push({
              id: `add-s-c-${a}-${b}`,
              numA: a,
              operator: '+',
              numB: b,
              answer: ans,
              expectedDigits: 2
            });
          }
        }
        return shuffleAndSlice(pairs, count);
      }
    },
    {
      id: 'add-double-simple',
      category: 'addition',
      title: '２けた の たしざん (かんたん)',
      subTitle: 'くりあがり なし',
      gradeBadge: '小2',
      icon: '🚀',
      colorTheme: {
        bg: '#eff6ff',
        border: '#60a5fa',
        text: '#1e3a8a'
      },
      generateQuestions: (count: number) => {
        const pairs: MathProblem[] = [];
        for (let a10 = 1; a10 <= 8; a10++) {
          for (let a1 = 0; a1 <= 8; a1++) {
            const a = a10 * 10 + a1;
            for (let b10 = 1; b10 <= 9 - a10; b10++) {
              for (let b1 = 0; b1 <= 9 - a1; b1++) {
                const b = b10 * 10 + b1;
                const ans = a + b;
                pairs.push({
                  id: `add-d-s-${a}-${b}`,
                  numA: a,
                  operator: '+',
                  numB: b,
                  answer: ans,
                  expectedDigits: 2
                });
              }
            }
          }
        }
        return shuffleAndSlice(pairs, count);
      }
    },
    {
      id: 'add-double-carry',
      category: 'addition',
      title: '２けた の たしざん (チャレンジ)',
      subTitle: 'くりあがり あり！',
      gradeBadge: '小2',
      icon: '⚡',
      colorTheme: {
        bg: '#faf5ff',
        border: '#c084fc',
        text: '#581c87'
      },
      generateQuestions: (count: number) => {
        const pairs: MathProblem[] = [];
        for (let a10 = 1; a10 <= 7; a10++) {
          for (let a1 = 2; a1 <= 9; a1++) {
            const a = a10 * 10 + a1;
            for (let b10 = 1; b10 <= 8 - a10; b10++) {
              for (let b1 = 10 - a1; b1 <= 9; b1++) {
                const b = b10 * 10 + b1;
                const ans = a + b;
                pairs.push({
                  id: `add-d-c-${a}-${b}`,
                  numA: a,
                  operator: '+',
                  numB: b,
                  answer: ans,
                  expectedDigits: ans >= 100 ? 3 : 2
                });
              }
            }
          }
        }
        return shuffleAndSlice(pairs, count);
      }
    },

    // -------------------------------------------------------------
    // かけざん（九九）グループ
    // -------------------------------------------------------------
    {
      id: 'mul-kuku-all',
      category: 'multiplication',
      title: '九九（くく）ランダム チャレンジ',
      subTitle: '1のだん 〜 9のだん',
      gradeBadge: '小2〜',
      icon: '👑',
      colorTheme: {
        bg: '#fff7ed',
        border: '#fb923c',
        text: '#7c2d12'
      },
      generateQuestions: (count: number) => {
        const pairs: MathProblem[] = [];
        for (let a = 1; a <= 9; a++) {
          for (let b = 1; b <= 9; b++) {
            const ans = a * b;
            pairs.push({
              id: `mul-${a}-${b}`,
              numA: a,
              operator: '×',
              numB: b,
              answer: ans,
              expectedDigits: ans >= 10 ? 2 : 1
            });
          }
        }
        return shuffleAndSlice(pairs, count);
      }
    }
  ];

  public getUnitById(id: string): MathUnit {
    const found = this.units.find(u => u.id === id);
    return found || this.units[0];
  }

  public getUnitsByCategory(category: MathCategory): MathUnit[] {
    if (category === 'all') return this.units;
    return this.units.filter(u => u.category === category);
  }
}

/** 配列をシャッフルして指定件数取り出す共通ヘルパー */
function shuffleAndSlice<T>(array: T[], count: number): T[] {
  const cloned = [...array];
  for (let i = cloned.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cloned[i], cloned[j]] = [cloned[j], cloned[i]];
  }
  return cloned.slice(0, count);
}
