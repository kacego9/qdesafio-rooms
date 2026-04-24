import { CommonModule, isPlatformBrowser } from '@angular/common';
import {
  Component,
  HostListener,
  Inject,
  NgZone,
  OnDestroy,
  OnInit,
  PLATFORM_ID
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { RoomService } from '../../services/room.service';
import { I18nService, TranslatePipe } from '../../i18n/i18n.service';
import { Player, RoomState, RoundData, GamePhase } from '../../shared/types';

interface GridCell {
  position: number;
  top: string;
  left: string;
}

const DIFFICULTIES_INFO = [
  { id: 'easy', labelKey: 'difficulty.easy', descKey: 'difficulty.desc.easy', emoji: '🌱' },
  { id: 'medium', labelKey: 'difficulty.medium', descKey: 'difficulty.desc.medium', emoji: '🔥' },
  { id: 'hard', labelKey: 'difficulty.hard', descKey: 'difficulty.desc.hard', emoji: '⚡' },
  { id: 'insane', labelKey: 'difficulty.insane', descKey: 'difficulty.desc.insane', emoji: '💀' }
];
const ROUND_OPTIONS = [1, 2, 3, 5, 7, 10];

@Component({
  selector: 'app-room',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslatePipe],
  templateUrl: './room.component.html',
  styleUrl: './room.component.css'
})
export class RoomComponent implements OnInit, OnDestroy {
  state: RoomState | null = null;
  private subs: Subscription[] = [];

  // Ronda actual
  currentRound: RoundData | null = null;
  gridCells: GridCell[] = [];
  imageSize = 0;
  boardWidth = 0;
  boardHeight = 0;

  // UI local
  countdownValue: number = 0;
  youAnswered = false;
  youAnsweredCorrect: boolean | null = null;
  youSelectedPosition = -1;

  timeRemaining = 0;
  private tickInterval: any;

  // Feedback
  correctPositionRevealed = -1;
  copied = false;

  // Final
  finalRanking: Player[] = [];

  // Dificultades y rondas (para el panel del host)
  difficulties = DIFFICULTIES_INFO;
  roundOptions = ROUND_OPTIONS;

  // Imagen cargando
  imagesLoaded = false;

  roomCode = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    public roomService: RoomService,
    public i18n: I18nService,
    private ngZone: NgZone,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  ngOnInit(): void {
    this.roomCode = this.route.snapshot.paramMap.get('code') || '';

    // Si no tenemos estado y no estamos conectados, redirigir a join
    const initialState = this.roomService.currentState;
    if (!initialState) {
      this.router.navigate(['/join', this.roomCode]);
      return;
    }

    this.subs.push(
      this.roomService.state$.subscribe((s: RoomState | null) => {
        this.state = s;
        if (!s) return;
        // Si el estado dice que estamos en final, usar ranking del estado
        if (s.phase === 'final') {
          this.finalRanking = this.sortPlayers(s.players);
        }
      })
    );

    this.subs.push(
      this.roomService.countdown$.subscribe((n: number) => {
        this.ngZone.run(() => {
          this.countdownValue = n;
        });
      })
    );

    this.subs.push(
      this.roomService.roundStart$.subscribe((round: RoundData) => {
        this.ngZone.run(() => this.handleRoundStart(round));
      })
    );

    this.subs.push(
      this.roomService.roundEnd$.subscribe((payload: { correctPosition: number; players: Player[]; isFinalRound: boolean }) => {
        this.ngZone.run(() => {
          this.correctPositionRevealed = payload.correctPosition;
          this.stopTick();
          this.timeRemaining = 0;
        });
      })
    );

    this.subs.push(
      this.roomService.gameFinal$.subscribe((payload: { ranking: Player[] }) => {
        this.ngZone.run(() => {
          this.finalRanking = payload.ranking;
        });
      })
    );
  }

  ngOnDestroy(): void {
    this.subs.forEach(s => s.unsubscribe());
    this.stopTick();
  }

  // ============================================================
  //  GETTERS
  // ============================================================
  get phase(): GamePhase | null {
    return this.state?.phase || null;
  }

  get me(): Player | undefined {
    if (!this.state) return undefined;
    return this.state.players.find(p => p.id === this.roomService.myId);
  }

  get isHost(): boolean {
    return this.me?.isHost || false;
  }

  get sortedPlayers(): Player[] {
    if (!this.state) return [];
    return this.sortPlayers(this.state.players);
  }

  sortPlayers(players: Player[]): Player[] {
    return [...players].sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return a.totalResponseTime - b.totalResponseTime;
    });
  }

  get winner(): Player | null {
    return this.finalRanking[0] || null;
  }

  get howManyAnswered(): number {
    if (!this.state) return 0;
    return this.state.players.filter(p => p.currentRoundResponseMs !== null).length;
  }

  get totalConnected(): number {
    if (!this.state) return 0;
    return this.state.players.filter(p => p.isConnected).length;
  }

  get timePercent(): number {
    if (!this.currentRound) return 0;
    return Math.max(0, (this.timeRemaining / this.currentRound.timeLimit) * 100);
  }

  // ============================================================
  //  LOBBY ACTIONS (solo host)
  // ============================================================
  selectDifficulty(id: string): void {
    if (!this.isHost || !this.state) return;
    this.roomService.updateSettings({
      difficultyId: id,
      totalRounds: this.state.settings.totalRounds
    });
  }

  selectRounds(n: number): void {
    if (!this.isHost || !this.state) return;
    this.roomService.updateSettings({
      difficultyId: this.state.settings.difficultyId,
      totalRounds: n
    });
  }

  startGame(): void {
    if (!this.isHost) return;
    this.roomService.startGame();
  }

  copyCode(): void {
    if (!isPlatformBrowser(this.platformId) || !this.state) return;
    const code = this.state.code;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(code).then(() => {
        this.copied = true;
        setTimeout(() => (this.copied = false), 2000);
      });
    }
  }

  leaveRoom(): void {
    this.roomService.leaveRoom();
    this.router.navigate(['/home']);
  }

  // ============================================================
  //  ROUND LOGIC
  // ============================================================
  handleRoundStart(round: RoundData): void {
    this.currentRound = round;
    this.youAnswered = false;
    this.youAnsweredCorrect = null;
    this.youSelectedPosition = -1;
    this.correctPositionRevealed = -1;
    this.imagesLoaded = false;

    this.preloadImages([round.urlRepeat, round.urlUnique], () => {
      this.computeBoardDimensions();
      this.buildGrid();
      this.startTick();
    });
  }

  preloadImages(urls: string[], done: () => void): void {
    if (!isPlatformBrowser(this.platformId)) {
      this.imagesLoaded = true;
      done();
      return;
    }
    let loaded = 0;
    urls.forEach(url => {
      const img = new Image();
      img.onload = img.onerror = () => {
        this.ngZone.run(() => {
          loaded++;
          if (loaded === urls.length) {
            this.imagesLoaded = true;
            setTimeout(done, 200);
          }
        });
      };
      img.src = url;
    });
  }

  computeBoardDimensions(): void {
    if (!this.currentRound || !isPlatformBrowser(this.platformId)) {
      this.boardWidth = 800;
      this.boardHeight = 600;
      this.imageSize = 0;
      return;
    }
    const d = this.currentRound.difficulty;
    const aspectRatio = d.columns / d.rows;

    const availW = window.innerWidth * 0.95;
    const headerReserve = 210;
    const availH = Math.max(220, window.innerHeight - headerReserve);

    let w = availW;
    let h = w / aspectRatio;
    if (h > availH) {
      h = availH;
      w = h * aspectRatio;
    }
    this.boardWidth = w;
    this.boardHeight = h;
    this.imageSize = w / d.columns;
  }

  buildGrid(): void {
    if (!this.currentRound) return;
    const d = this.currentRound.difficulty;
    this.gridCells = [];
    let n = 1;
    for (let r = 0; r < d.rows; r++) {
      for (let c = 0; c < d.columns; c++) {
        this.gridCells.push({
          position: n++,
          top: (r * this.imageSize) + 'px',
          left: (c * this.imageSize) + 'px'
        });
      }
    }
  }

  /**
   * Posición (top/left) del emoji único basado en uniquePosition.
   */
  uniqueCellPos(): { top: string; left: string } {
    if (!this.currentRound) return { top: '0', left: '0' };
    const d = this.currentRound.difficulty;
    const index = this.currentRound.uniquePosition - 1;
    const row = Math.floor(index / d.columns);
    const col = index % d.columns;
    return {
      top: (row * this.imageSize) + 'px',
      left: (col * this.imageSize) + 'px'
    };
  }

  startTick(): void {
    if (!this.currentRound) return;
    this.timeRemaining = this.currentRound.timeLimit;
    this.stopTick();
    this.tickInterval = setInterval(() => {
      this.timeRemaining = Math.max(0, this.timeRemaining - 1);
      if (this.timeRemaining <= 0) this.stopTick();
    }, 1000);
  }

  stopTick(): void {
    if (this.tickInterval) {
      clearInterval(this.tickInterval);
      this.tickInterval = null;
    }
  }

  selectCell(position: number, isUnique: boolean): void {
    if (this.youAnswered) return;
    if (this.phase !== 'playing') return;
    this.youAnswered = true;
    this.youAnsweredCorrect = isUnique;
    this.youSelectedPosition = position;
    this.roomService.submitAnswer(position);
    this.playSound(isUnique);
  }

  // ============================================================
  //  ROUND RESULT
  // ============================================================
  nextRound(): void {
    if (!this.isHost) return;
    this.roomService.nextRound();
  }

  // ============================================================
  //  FINAL
  // ============================================================
  playAgain(): void {
    if (!this.isHost) return;
    this.roomService.playAgain();
  }

  newRoom(): void {
    this.roomService.leaveRoom();
    this.router.navigate(['/create']);
  }

  goHome(): void {
    this.roomService.leaveRoom();
    this.router.navigate(['/home']);
  }

  // ============================================================
  //  HELPERS
  // ============================================================
  getDifficultyInfo(id: string) {
    return this.difficulties.find(d => d.id === id) || this.difficulties[1];
  }

  getPlayerIcon(player: Player): string {
    if (player.currentRoundResponseMs === null) return '⏳';
    return player.currentRoundCorrect ? '✅' : '❌';
  }

  getPlayerResponseTime(player: Player): string {
    if (player.currentRoundResponseMs === null) return '—';
    return (player.currentRoundResponseMs / 1000).toFixed(2) + 's';
  }

  trackPlayer(_i: number, p: Player): string { return p.id; }
  trackByPosition(_i: number, cell: GridCell): number { return cell.position; }

  playSound(correct: boolean): void {
    if (!isPlatformBrowser(this.platformId)) return;
    try {
      const audio = new Audio(correct ? 'assets/audio/correct-answer.mp3' : 'assets/audio/wrong-answer.mp3');
      audio.volume = 0.6;
      audio.play().catch(() => {});
    } catch {}
  }

  @HostListener('window:resize')
  onResize(): void {
    if (this.phase === 'playing') {
      this.computeBoardDimensions();
      this.buildGrid();
    }
  }
}
