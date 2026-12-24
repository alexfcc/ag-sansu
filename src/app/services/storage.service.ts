import { Injectable, signal } from '@angular/core';
import { UnitBestRecord, DailyStamp, QuizResult } from '../models/math.model';

const STORAGE_KEYS = {
  BEST_RECORDS: 'sansu_best_records_v1',
  DAILY_STAMPS: 'sansu_daily_stamps_v1',
  RECENT_RESULTS: 'sansu_recent_results_v1',
  TOTAL_SOLVED: 'sansu_total_solved_v1'
};

@Injectable({
  providedIn: 'root'
})
export class StorageService {
  public readonly bestRecords = signal<Record<string, UnitBestRecord>>({});
  public readonly dailyStamps = signal<DailyStamp[]>([]);
  public readonly totalSolved = signal<number>(0);

  constructor() {
    this.loadFromLocalStorage();
  }

  private loadFromLocalStorage(): void {
    try {
      const recordsJson = localStorage.getItem(STORAGE_KEYS.BEST_RECORDS);
      if (recordsJson) {
        this.bestRecords.set(JSON.parse(recordsJson));
      }

      const stampsJson = localStorage.getItem(STORAGE_KEYS.DAILY_STAMPS);
      if (stampsJson) {
        this.dailyStamps.set(JSON.parse(stampsJson));
      }

      const total = localStorage.getItem(STORAGE_KEYS.TOTAL_SOLVED);
      if (total) {
        this.totalSolved.set(parseInt(total, 10) || 0);
      }
    } catch {
      // LocalStorage access may fail in restricted sandboxes
    }
  }

  public getBestRecord(unitId: string): UnitBestRecord | null {
    return this.bestRecords()[unitId] || null;
  }

  public saveQuizResult(result: QuizResult): { isNewRecord: boolean } {
    let isNewRecord = false;
    const currentRecords = { ...this.bestRecords() };
    const currentBest = currentRecords[result.unitId];

    // 満点（全問正解）の場合のみベストタイム対象
    if (result.isPerfect) {
      if (!currentBest || result.elapsedSeconds < currentBest.bestTimeSeconds) {
        isNewRecord = true;
        currentRecords[result.unitId] = {
          unitId: result.unitId,
          bestTimeSeconds: result.elapsedSeconds,
          isPerfect: true,
          clearedAt: result.completedAt
        };
        this.bestRecords.set(currentRecords);
        try {
          localStorage.setItem(STORAGE_KEYS.BEST_RECORDS, JSON.stringify(currentRecords));
        } catch {}
      }
    }

    // 累計問数の加算
    const newTotal = this.totalSolved() + result.totalQuestions;
    this.totalSolved.set(newTotal);
    try {
      localStorage.setItem(STORAGE_KEYS.TOTAL_SOLVED, newTotal.toString());
    } catch {}

    // 本日のスタンプ記録
    this.recordDailyStamp(result.totalQuestions, result.isPerfect);

    return { isNewRecord };
  }

  private recordDailyStamp(solvedCount: number, isPerfect: boolean): void {
    const todayStr = new Date().toISOString().split('T')[0];
    const stamps = [...this.dailyStamps()];
    const existingIndex = stamps.findIndex(s => s.date === todayStr);

    if (existingIndex >= 0) {
      stamps[existingIndex].solvedCount += solvedCount;
      if (isPerfect) {
        stamps[existingIndex].stampType = 'crown';
      }
    } else {
      stamps.push({
        date: todayStr,
        solvedCount: solvedCount,
        stampType: isPerfect ? 'crown' : 'flower'
      });
    }

    this.dailyStamps.set(stamps);
    try {
      localStorage.setItem(STORAGE_KEYS.DAILY_STAMPS, JSON.stringify(stamps));
    } catch {}
  }
}
