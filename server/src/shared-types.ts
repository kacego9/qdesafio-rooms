/**
 * Tipos compartidos entre cliente y servidor.
 * Definen el "contrato" de comunicación por WebSockets.
 */

// ============================================================
//  MODELOS
// ============================================================

export interface Player {
  id: string;              // socket.id
  name: string;
  avatar: string;          // emoji
  color: string;           // hex color
  score: number;
  correctAnswers: number;
  wrongAnswers: number;
  totalResponseTime: number; // acumulado en ms
  isHost: boolean;
  isConnected: boolean;
  /** ms que tardó en responder en la ronda actual (null si no ha respondido) */
  currentRoundResponseMs: number | null;
  /** si acertó en la ronda actual */
  currentRoundCorrect: boolean | null;
}

export interface DifficultyDefinition {
  id: string;
  columns: number;
  rows: number;
  boxes: number;
  timeLimit: number;  // segundos
  pointsBase: number;
}

export interface RoomSettings {
  difficultyId: string;
  totalRounds: number;
}

export type GamePhase =
  | 'lobby'        // esperando que se unan + host comience
  | 'countdown'    // 3-2-1 antes de cada ronda
  | 'playing'      // la ronda está en curso
  | 'roundResult'  // terminó la ronda, mostrando resultado
  | 'final';       // fin de juego, podio

export interface RoundData {
  roundNumber: number;       // 1-based
  totalRounds: number;
  urlRepeat: string;
  urlUnique: string;
  /** índice (1-based) dentro del grid donde está el emoji único */
  uniquePosition: number;
  /** timestamp del servidor cuando empezó la ronda (ms desde epoch) */
  startedAt: number;
  timeLimit: number;         // segundos
  difficulty: DifficultyDefinition;
}

export interface RoomState {
  code: string;
  hostId: string;
  phase: GamePhase;
  settings: RoomSettings;
  players: Player[];
  currentRound: RoundData | null;
  /** número de ronda actual (1-based), 0 si aún no empezó */
  currentRoundNumber: number;
}

// ============================================================
//  EVENTOS CLIENT → SERVER
// ============================================================

export interface ClientToServerEvents {
  /** crear una nueva sala como host */
  'room:create': (
    payload: { playerName: string; avatar: string; language: string },
    callback: (response: CreateRoomResponse) => void
  ) => void;

  /** unirse a una sala existente */
  'room:join': (
    payload: { code: string; playerName: string; avatar: string },
    callback: (response: JoinRoomResponse) => void
  ) => void;

  /** host cambia settings del lobby */
  'room:updateSettings': (payload: RoomSettings) => void;

  /** host inicia el juego */
  'room:start': () => void;

  /** jugador responde al emoji seleccionado */
  'round:answer': (payload: { selectedPosition: number }) => void;

  /** host avanza a la siguiente ronda */
  'round:next': () => void;

  /** jugador pide reiniciar (volver al lobby para jugar otra partida) */
  'room:playAgain': () => void;

  /** jugador se va de la sala */
  'room:leave': () => void;
}

// ============================================================
//  EVENTOS SERVER → CLIENT
// ============================================================

export interface ServerToClientEvents {
  /** Estado completo de la sala (enviado en cada cambio importante) */
  'room:state': (state: RoomState) => void;

  /** Empieza el countdown de una ronda */
  'round:countdown': (payload: { seconds: number }) => void;

  /** Inicia la ronda con los datos del grid */
  'round:start': (round: RoundData) => void;

  /** Un jugador respondió (los demás ven quién ya respondió) */
  'round:playerAnswered': (payload: { playerId: string; correct: boolean }) => void;

  /** Ronda terminó, aquí vienen los resultados */
  'round:end': (payload: {
    correctPosition: number;
    players: Player[];
    isFinalRound: boolean;
  }) => void;

  /** Juego terminó, aquí está el podio */
  'game:final': (payload: { ranking: Player[] }) => void;

  /** Error genérico */
  'error:message': (payload: { message: string }) => void;
}

// ============================================================
//  RESPUESTAS DE CALLBACKS
// ============================================================

export interface CreateRoomResponse {
  ok: boolean;
  code?: string;
  error?: string;
}

export interface JoinRoomResponse {
  ok: boolean;
  error?: string;
}
