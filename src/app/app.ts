import { Component, OnInit, OnDestroy, signal, computed, inject, ElementRef, ViewChild, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MathProblem, MathUnit, MathCategory, QuizResult } from './models/math.model';
import { UnitService } from './services/unit.service';
import { AudioService } from './services/audio.service';
import { StorageService } from './services/storage.service';

type ScreenState = 'select' | 'quiz' | 'result' | 'stamps';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit, OnDestroy {
  public readonly unitService = inject(UnitService);
  public readonly audioService = inject(AudioService);
  public readonly storageService = inject(StorageService);

  @ViewChild('confettiCanvas') confettiCanvasRef?: ElementRef<HTMLCanvasElement>;

  // 画面状態
  public readonly screenState = signal<ScreenState>('select');
  public readonly selectedCategory = signal<MathCategory>('all');
  public readonly selectedUnit = signal<MathUnit>(this.unitService.units[0]);
  public readonly questionCount = signal<number>(20);

  // クイズ状態
  public readonly questions = signal<MathProblem[]>([]);
  public readonly currentIndex = signal<number>(0);
  public readonly correctCount = signal<number>(0);
  public readonly mistakes = signal<MathProblem[]>([]);
  public readonly inputBuffer = signal<string>('');
  public readonly isProcessing = signal<boolean>(false);
  public readonly feedbackState = signal<'none' | 'correct' | 'wrong'>('none');

  // タイマー状態
  public readonly elapsedTime = signal<number>(0);
  private timerInterval: any = null;
  private startTime = 0;

  // 結果状態
  public readonly lastResult = signal<QuizResult | null>(null);
  public readonly isNewRecord = signal<boolean>(false);

  // カレンダー・スタンプ帳用
  public readonly currentMonthDays = signal<{ day: number; dateStr: string; hasStamp: boolean; stampType?: string }[]>([]);

  // Computed signals
  public readonly currentQuestion = computed<MathProblem | null>(() => {
    const list = this.questions();
    const idx = this.currentIndex();
    return list[idx] || null;
  });

  public readonly currentBestRecord = computed(() => {
    const unit = this.selectedUnit();
    return this.storageService.getBestRecord(unit.id);
  });

  public readonly filteredUnits = computed(() => {
    return this.unitService.getUnitsByCategory(this.selectedCategory());
  });

  public readonly progressPercent = computed(() => {
    const total = this.questions().length;
    if (total === 0) return 0;
    return (this.currentIndex() / total) * 100;
  });

  ngOnInit(): void {
    this.buildCurrentMonthCalendar();
  }

  ngOnDestroy(): void {
    this.stopTimer();
  }

  // ===== キーボード入力リスナー =====
  @HostListener('window:keydown', ['$event'])
  handleKeyDown(e: KeyboardEvent): void {
    if (this.screenState() === 'quiz') {
      if (/^[0-9]$/.test(e.key)) {
        this.onKeyPadPress(e.key);
      } else if (e.key === 'Backspace' || e.key === 'Delete') {
        this.onClearPress();
      }
    } else if (this.screenState() === 'select') {
      if (e.key === 'Enter') {
        this.startQuiz();
      }
    } else if (this.screenState() === 'result') {
      if (e.key === 'Enter') {
        this.startQuiz();
      }
    }
  }

  // ===== カテゴリ・単元・問題数の選択 =====
  public selectCategory(cat: MathCategory): void {
    this.selectedCategory.set(cat);
    this.audioService.playClickSound();
    const available = this.unitService.getUnitsByCategory(cat);
    if (available.length > 0 && !available.some(u => u.id === this.selectedUnit().id)) {
      this.selectedUnit.set(available[0]);
    }
  }

  public selectUnit(unit: MathUnit): void {
    this.selectedUnit.set(unit);
    this.audioService.playClickSound();
  }

  public setQuestionCount(count: number): void {
    this.questionCount.set(count);
    this.audioService.playClickSound();
  }

  // ===== テスト開始 =====
  public startQuiz(replayMistakesOnly = false): void {
    this.audioService.playClickSound();
    
    let qList: MathProblem[] = [];
    if (replayMistakesOnly && this.mistakes().length > 0) {
      // 間違えた問題だけを解き直すリベンジモード
      qList = this.mistakes().map(m => ({
        ...m,
        userAnswer: undefined,
        isCorrect: undefined
      }));
    } else {
      qList = this.selectedUnit().generateQuestions(this.questionCount());
    }

    this.questions.set(qList);
    this.currentIndex.set(0);
    this.correctCount.set(0);
    this.mistakes.set([]);
    this.inputBuffer.set('');
    this.isProcessing.set(false);
    this.feedbackState.set('none');
    this.screenState.set('quiz');

    // タイマー開始
    this.startTime = performance.now();
    this.elapsedTime.set(0);
    this.startTimer();
  }

  private startTimer(): void {
    this.stopTimer();
    this.timerInterval = setInterval(() => {
      const elapsed = (performance.now() - this.startTime) / 1000;
      this.elapsedTime.set(Math.round(elapsed * 10) / 10);
    }, 50);
  }

  private stopTimer(): void {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
  }

  // ===== テンキー入力 =====
  public onKeyPadPress(val: string): void {
    if (this.isProcessing() || !this.currentQuestion()) return;
    this.audioService.playClickSound();

    const q = this.currentQuestion()!;
    const expected = q.expectedDigits;
    const currentBuf = this.inputBuffer();

    if (expected === 1) {
      // 1桁答えの場合：1回押したら即判定
      this.inputBuffer.set(val);
      this.evaluate(parseInt(val, 10));
    } else {
      // 2桁以上の答えの場合
      const nextBuf = currentBuf + val;
      this.inputBuffer.set(nextBuf);

      if (nextBuf.length >= expected) {
        // 想定桁数に達したら即判定
        this.evaluate(parseInt(nextBuf, 10));
      }
    }
  }

  public onClearPress(): void {
    if (this.isProcessing()) return;
    this.audioService.playClickSound();
    this.inputBuffer.set('');
  }

  // 手動「こたえ」決定ボタン（想定より少ない桁で確定させたい時用）
  public onSubmitCurrentBuffer(): void {
    if (this.isProcessing() || !this.inputBuffer()) return;
    this.evaluate(parseInt(this.inputBuffer(), 10));
  }

  // ===== 正誤判定 =====
  private evaluate(userValue: number): void {
    this.isProcessing.set(true);
    const q = this.currentQuestion()!;
    const isCorrect = (userValue === q.answer);

    q.userAnswer = userValue;
    q.isCorrect = isCorrect;

    if (isCorrect) {
      this.correctCount.update(c => c + 1);
      this.feedbackState.set('correct');
      this.audioService.playCorrectSound();
    } else {
      this.mistakes.update(m => [...m, q]);
      this.feedbackState.set('wrong');
      this.audioService.playWrongSound();
    }

    // テンポ良く次の問題へ（前回の190msを踏襲）
    setTimeout(() => {
      this.feedbackState.set('none');
      this.inputBuffer.set('');
      const nextIdx = this.currentIndex() + 1;

      if (nextIdx < this.questions().length) {
        this.currentIndex.set(nextIdx);
        this.isProcessing.set(false);
      } else {
        this.finishQuiz();
      }
    }, 200);
  }

  // ===== テスト終了 =====
  private finishQuiz(): void {
    this.stopTimer();
    const finalElapsed = Math.round(((performance.now() - this.startTime) / 1000) * 10) / 10;
    this.elapsedTime.set(finalElapsed);

    const total = this.questions().length;
    const correct = this.correctCount();
    const isPerfect = (correct === total);

    const result: QuizResult = {
      unitId: this.selectedUnit().id,
      unitTitle: this.selectedUnit().title,
      totalQuestions: total,
      correctCount: correct,
      elapsedSeconds: finalElapsed,
      isPerfect: isPerfect,
      mistakes: this.mistakes(),
      completedAt: new Date().toISOString()
    };

    const { isNewRecord } = this.storageService.saveQuizResult(result);
    this.lastResult.set(result);
    this.isNewRecord.set(isNewRecord);
    this.screenState.set('result');
    this.buildCurrentMonthCalendar();

    // 演出
    if (isPerfect) {
      this.audioService.playFanfareSound();
      setTimeout(() => this.launchConfetti(), 150);
    } else if (correct >= Math.floor(total * 0.8)) {
      this.audioService.playGoodJobSound();
    }
  }

  // ===== 紙吹雪アニメーション =====
  public launchConfetti(): void {
    if (!this.confettiCanvasRef) return;
    const canvas = this.confettiCanvasRef.nativeElement;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const particles: any[] = [];
    const colors = ['#f43f5e', '#ec4899', '#8b5cf6', '#3b82f6', '#10b981', '#f59e0b'];

    for (let i = 0; i < 90; i++) {
      particles.push({
        x: canvas.width / 2,
        y: canvas.height / 2,
        vx: (Math.random() - 0.5) * 14,
        vy: (Math.random() - 0.7) * 16,
        size: Math.random() * 8 + 5,
        color: colors[Math.floor(Math.random() * colors.length)],
        rotation: Math.random() * 360,
        rotationSpeed: (Math.random() - 0.5) * 10,
        life: 1
      });
    }

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let activeCount = 0;

      particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.35;
        p.rotation += p.rotationSpeed;
        p.life -= 0.012;

        if (p.life > 0) {
          activeCount++;
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate((p.rotation * Math.PI) / 180);
          ctx.fillStyle = p.color;
          ctx.globalAlpha = Math.max(0, p.life);
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
          ctx.restore();
        }
      });

      if (activeCount > 0) {
        requestAnimationFrame(animate);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    };

    requestAnimationFrame(animate);
  }

  // ===== スタンプ帳カレンダー構築 =====
  private buildCurrentMonthCalendar(): void {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth(); // 0-indexed
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const stamps = this.storageService.dailyStamps();

    const days: { day: number; dateStr: string; hasStamp: boolean; stampType?: string }[] = [];
    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const found = stamps.find(s => s.date === dateStr);
      days.push({
        day: d,
        dateStr,
        hasStamp: !!found,
        stampType: found?.stampType
      });
    }
    this.currentMonthDays.set(days);
  }

  public openStamps(): void {
    this.audioService.playClickSound();
    this.buildCurrentMonthCalendar();
    this.screenState.set('stamps');
  }

  public closeStamps(): void {
    this.audioService.playClickSound();
    this.screenState.set('select');
  }

  public backToSelect(): void {
    this.audioService.playClickSound();
    this.screenState.set('select');
  }
}
