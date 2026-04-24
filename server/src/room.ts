import { Server } from 'socket.io';
import {
  ClientToServerEvents,
  GamePhase,
  Player,
  RoomSettings,
  RoomState,
  RoundData,
  ServerToClientEvents
} from './shared-types';
import { AVATARS, COLORS, DIFFICULTIES, getDifficulty } from './difficulties';
import { pickQuestions, QuestionAsset } from './questions';

type IO = Server<ClientToServerEvents, ServerToClientEvents>;

/**
 * Representa una sala de juego. Mantiene su estado,
 * maneja transiciones de fase y cálculo de puntaje.
 */
export class Room {
  public code: string;
  public hostId: string;
  public phase: GamePhase = 'lobby';
  public players: Player[] = [];
  public settings: RoomSettings = { difficultyId: 'medium', totalRounds: 3 };
  public currentRoundNumber = 0;
  public currentRound: RoundData | null = null;

  private questionQueue: QuestionAsset[] = [];
  private roundTimeout: NodeJS.Timeout | null = null;
  private countdownInterval: NodeJS.Timeout | null = null;

  /** Última vez que la sala tuvo algún evento (para limpieza) */
  public lastActivity: number = Date.now();

  constructor(code: string, hostId: string, private io: IO) {
    this.code = code;
    this.hostId = hostId;
  }

  // ========================================================
  //  JUGADORES
  // ========================================================

  addPlayer(id: string, name: string, avatar: string): Player {
    // Asignar color evitando repetidos si es posible
    const usedColors = new Set(this.players.map(p => p.color));
    const color = COLORS.find(c => !usedColors.has(c)) || COLORS[this.players.length % COLORS.length];

    const player: Player = {
      id,
      name: name.slice(0, 16),
      avatar: avatar || AVATARS[this.players.length % AVATARS.length],
      color,
      score: 0,
      correctAnswers: 0,
      wrongAnswers: 0,
      totalResponseTime: 0,
      isHost: id === this.hostId,
      isConnected: true,
      currentRoundResponseMs: null,
      currentRoundCorrect: null
    };
    this.players.push(player);
    this.lastActivity = Date.now();
    return player;
  }

  removePlayer(id: string): void {
    const idx = this.players.findIndex(p => p.id === id);
    if (idx < 0) return;
    const wasHost = this.players[idx].isHost;
    this.players.splice(idx, 1);
    this.lastActivity = Date.now();

    // Si el host se va, pasar el host al siguiente jugador (si hay)
    if (wasHost && this.players.length > 0) {
      this.players[0].isHost = true;
      this.hostId = this.players[0].id;
    }

    // Si estábamos en juego y alguien respondió, chequear si ya todos respondieron
    if (this.phase === 'playing') {
      this.checkAllAnswered();
    }
  }

  markDisconnected(id: string): void {
    const p = this.players.find(pl => pl.id === id);
    if (p) {
      p.isConnected = false;
      this.lastActivity = Date.now();
    }
  }

  hasPlayer(id: string): boolean {
    return this.players.some(p => p.id === id);
  }

  getPlayer(id: string): Player | undefined {
    return this.players.find(p => p.id === id);
  }

  isHost(id: string): boolean {
    return this.hostId === id;
  }

  isNameTaken(name: string): boolean {
    return this.players.some(p => p.name.toLowerCase() === name.trim().toLowerCase());
  }

  // ========================================================
  //  SETTINGS
  // ========================================================

  updateSettings(settings: Partial<RoomSettings>): void {
    if (this.phase !== 'lobby') return;
    if (settings.difficultyId && DIFFICULTIES.find(d => d.id === settings.difficultyId)) {
      this.settings.difficultyId = settings.difficultyId;
    }
    if (settings.totalRounds && settings.totalRounds > 0 && settings.totalRounds <= 20) {
      this.settings.totalRounds = settings.totalRounds;
    }
    this.lastActivity = Date.now();
    this.broadcastState();
  }

  // ========================================================
  //  FLUJO DEL JUEGO
  // ========================================================

  startGame(): void {
    if (this.phase !== 'lobby') return;
    if (this.players.length < 1) return;

    // Preparar preguntas
    this.questionQueue = pickQuestions(this.settings.totalRounds);
    this.currentRoundNumber = 0;

    // Resetear puntajes
    for (const p of this.players) {
      p.score = 0;
      p.correctAnswers = 0;
      p.wrongAnswers = 0;
      p.totalResponseTime = 0;
    }

    this.startNextRound();
  }

  private startNextRound(): void {
    this.currentRoundNumber++;

    if (this.currentRoundNumber > this.settings.totalRounds) {
      this.goFinal();
      return;
    }

    // Resetear estado de respuesta de cada jugador
    for (const p of this.players) {
      p.currentRoundResponseMs = null;
      p.currentRoundCorrect = null;
    }

    // Countdown 3-2-1
    this.phase = 'countdown';
    this.broadcastState();

    let secondsLeft = 3;
    this.io.to(this.code).emit('round:countdown', { seconds: secondsLeft });

    this.clearCountdown();
    this.countdownInterval = setInterval(() => {
      secondsLeft--;
      if (secondsLeft > 0) {
        this.io.to(this.code).emit('round:countdown', { seconds: secondsLeft });
      } else {
        this.clearCountdown();
        this.beginRound();
      }
    }, 1000);
  }

  private beginRound(): void {
    const question = this.questionQueue[this.currentRoundNumber - 1];
    const difficulty = getDifficulty(this.settings.difficultyId);

    // Posición aleatoria (1-based)
    const uniquePosition = Math.floor(Math.random() * difficulty.boxes) + 1;

    this.currentRound = {
      roundNumber: this.currentRoundNumber,
      totalRounds: this.settings.totalRounds,
      urlRepeat: question.urlRepeat,
      urlUnique: question.urlUnique,
      uniquePosition,
      startedAt: Date.now(),
      timeLimit: difficulty.timeLimit,
      difficulty
    };

    this.phase = 'playing';
    this.broadcastState();
    this.io.to(this.code).emit('round:start', this.currentRound);

    // Timer límite
    this.clearRoundTimeout();
    this.roundTimeout = setTimeout(() => {
      this.endRound();
    }, difficulty.timeLimit * 1000);
  }

  /**
   * Un jugador responde. Calcula puntaje y notifica.
   * Si todos respondieron, termina la ronda.
   */
  submitAnswer(playerId: string, selectedPosition: number): void {
    if (this.phase !== 'playing' || !this.currentRound) return;
    const player = this.getPlayer(playerId);
    if (!player) return;
    if (player.currentRoundResponseMs !== null) return; // ya respondió

    const now = Date.now();
    const elapsedMs = now - this.currentRound.startedAt;
    const correct = selectedPosition === this.currentRound.uniquePosition;

    player.currentRoundResponseMs = elapsedMs;
    player.currentRoundCorrect = correct;

    if (correct) {
      // Puntaje: base + bonus por velocidad
      const elapsedSec = elapsedMs / 1000;
      const timeFactor = Math.max(0, (this.currentRound.timeLimit - elapsedSec) / this.currentRound.timeLimit);
      const points = Math.round(
        this.currentRound.difficulty.pointsBase * (1 + timeFactor)
      );
      player.score += points;
      player.correctAnswers++;
      player.totalResponseTime += elapsedMs;
    } else {
      player.wrongAnswers++;
      // Se cuenta como haber usado todo el tiempo
      player.totalResponseTime += this.currentRound.timeLimit * 1000;
    }

    this.lastActivity = now;
    this.io.to(this.code).emit('round:playerAnswered', { playerId, correct });

    // ¿Todos respondieron ya?
    this.checkAllAnswered();
  }

  private checkAllAnswered(): void {
    if (this.phase !== 'playing') return;
    const connected = this.players.filter(p => p.isConnected);
    if (connected.length === 0) return;
    const allAnswered = connected.every(p => p.currentRoundResponseMs !== null);
    if (allAnswered) {
      this.endRound();
    }
  }

  private endRound(): void {
    if (this.phase !== 'playing' || !this.currentRound) return;

    this.clearRoundTimeout();

    // Los que no respondieron → cuenta como incorrecta
    for (const p of this.players) {
      if (p.currentRoundResponseMs === null) {
        p.currentRoundResponseMs = this.currentRound.timeLimit * 1000;
        p.currentRoundCorrect = false;
        p.wrongAnswers++;
        p.totalResponseTime += this.currentRound.timeLimit * 1000;
      }
    }

    const isFinal = this.currentRoundNumber >= this.settings.totalRounds;
    this.phase = 'roundResult';
    this.broadcastState();

    this.io.to(this.code).emit('round:end', {
      correctPosition: this.currentRound.uniquePosition,
      players: [...this.players],
      isFinalRound: isFinal
    });
  }

  /**
   * El host avanza a la siguiente ronda (o al final).
   */
  nextRound(): void {
    if (this.phase !== 'roundResult') return;
    if (this.currentRoundNumber >= this.settings.totalRounds) {
      this.goFinal();
    } else {
      this.startNextRound();
    }
  }

  private goFinal(): void {
    this.phase = 'final';
    this.currentRound = null;
    const ranking = this.getRanking();
    this.broadcastState();
    this.io.to(this.code).emit('game:final', { ranking });
  }

  /**
   * Volver al lobby para jugar otra partida, manteniendo los mismos jugadores.
   */
  playAgain(): void {
    this.phase = 'lobby';
    this.currentRoundNumber = 0;
    this.currentRound = null;
    for (const p of this.players) {
      p.score = 0;
      p.correctAnswers = 0;
      p.wrongAnswers = 0;
      p.totalResponseTime = 0;
      p.currentRoundResponseMs = null;
      p.currentRoundCorrect = null;
    }
    this.clearRoundTimeout();
    this.clearCountdown();
    this.broadcastState();
  }

  // ========================================================
  //  UTILIDADES
  // ========================================================

  getRanking(): Player[] {
    return [...this.players].sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return a.totalResponseTime - b.totalResponseTime;
    });
  }

  getState(): RoomState {
    return {
      code: this.code,
      hostId: this.hostId,
      phase: this.phase,
      settings: this.settings,
      players: this.players,
      currentRound: this.currentRound,
      currentRoundNumber: this.currentRoundNumber
    };
  }

  broadcastState(): void {
    this.io.to(this.code).emit('room:state', this.getState());
  }

  destroy(): void {
    this.clearRoundTimeout();
    this.clearCountdown();
  }

  private clearRoundTimeout(): void {
    if (this.roundTimeout) {
      clearTimeout(this.roundTimeout);
      this.roundTimeout = null;
    }
  }

  private clearCountdown(): void {
    if (this.countdownInterval) {
      clearInterval(this.countdownInterval);
      this.countdownInterval = null;
    }
  }
}
