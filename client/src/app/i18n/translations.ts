/**
 * Diccionario de traducciones para 4 idiomas.
 * Inglés es el default.
 */
export type LanguageCode = 'en' | 'es' | 'pt' | 'fr';

export interface Language {
  code: LanguageCode;
  label: string;
  flag: string;
}

export const LANGUAGES: Language[] = [
  { code: 'en', label: 'English', flag: '🇬🇧' },
  { code: 'es', label: 'Español', flag: '🇪🇸' },
  { code: 'pt', label: 'Português', flag: '🇵🇹' },
  { code: 'fr', label: 'Français', flag: '🇫🇷' }
];

export type TranslationKey = keyof typeof TRANSLATIONS['en'];

export const TRANSLATIONS = {
  en: {
    // Home / landing
    'home.badge': 'Multiplayer · Online rooms',
    'home.title1': 'FIND',
    'home.title2': 'THE ODD ONE',
    'home.subtitle': 'Create a room, share the code, compete in real time. Who will find the different emoji first?',
    'home.feature.rooms': 'Online rooms',
    'home.feature.realtime': 'Real-time play',
    'home.feature.fairgrid': 'Same grid for everyone',
    'home.createRoom': 'CREATE ROOM',
    'home.joinRoom': 'JOIN ROOM',

    // Identity form (shared between create / join)
    'identity.yourName': 'Your name',
    'identity.namePlaceholder': 'Nickname',
    'identity.chooseAvatar': 'Choose your avatar',
    'identity.chooseColor': 'Pick a color',
    'identity.continue': 'CONTINUE',
    'identity.back': 'Back',

    // Join screen
    'join.title': 'Join a room',
    'join.codeLabel': 'Room code',
    'join.codePlaceholder': 'ABCD',
    'join.join': 'JOIN',

    // Lobby
    'lobby.title': 'Waiting room',
    'lobby.code': 'Room code',
    'lobby.copyCode': 'Copy',
    'lobby.copied': 'Copied!',
    'lobby.share': 'Share this code with your friends',
    'lobby.players': 'Players',
    'lobby.host': 'Host',
    'lobby.settings': 'Game settings',
    'lobby.difficulty': 'Difficulty',
    'lobby.rounds': 'Rounds',
    'lobby.startGame': 'START GAME',
    'lobby.waitingForHost': 'Waiting for the host to start...',
    'lobby.leave': 'Leave room',
    'lobby.hostOnly': 'Only the host can change these settings.',

    // Difficulty names
    'difficulty.easy': 'Easy',
    'difficulty.medium': 'Medium',
    'difficulty.hard': 'Hard',
    'difficulty.insane': 'Insane',
    'difficulty.desc.easy': '20 emojis · 15s',
    'difficulty.desc.medium': '48 emojis · 15s',
    'difficulty.desc.hard': '80 emojis · 12s',
    'difficulty.desc.insane': '140 emojis · 10s',

    // Countdown
    'countdown.getReady': 'Get ready',
    'countdown.roundOf': 'Round {{current}} of {{total}}',

    // Playing
    'playing.findDifferent': 'Find the different emoji',
    'playing.roundLabel': 'Round',
    'playing.timeLabel': 'Time',
    'playing.waiting': 'Waiting for other players...',
    'playing.youAnswered': 'You answered!',
    'playing.correct': 'CORRECT!',
    'playing.incorrect': 'INCORRECT',
    'playing.timeUp': 'TIME UP',

    // Round result
    'round.results': 'Round results',
    'round.correctAnswer': 'Correct answer',
    'round.nextRound': 'NEXT ROUND',
    'round.showFinal': 'SHOW FINAL RESULTS',
    'round.points': 'pts',
    'round.leaderboardLive': 'Live leaderboard',

    // Final
    'final.winner': 'WINNER',
    'final.podium': 'Final results',
    'final.playAgain': 'PLAY AGAIN',
    'final.newRoom': 'NEW ROOM',
    'final.home': 'HOME',

    // Errors
    'error.connection': 'Could not connect to the server',
    'error.roomNotFound': 'Room not found',
    'error.gameStarted': 'Game already started in that room',
    'error.roomFull': 'Room is full',
    'error.nameTaken': 'That name is already taken in this room',
    'error.invalidName': 'Please enter a valid name (1-16 characters)',
    'error.timeout': 'The server did not respond. Check your connection.',
    'error.generic': 'An error occurred',

    // Misc
    'common.you': 'You',
    'common.connecting': 'Connecting...',
    'common.disconnected': 'Disconnected — reconnecting...'
  },

  es: {
    'home.badge': 'Multijugador · Salas en línea',
    'home.title1': 'ENCUENTRA',
    'home.title2': 'EL DIFERENTE',
    'home.subtitle': 'Crea una sala, comparte el código, compite en tiempo real. ¿Quién encontrará primero el emoji diferente?',
    'home.feature.rooms': 'Salas en línea',
    'home.feature.realtime': 'Juego en tiempo real',
    'home.feature.fairgrid': 'Mismo grid para todos',
    'home.createRoom': 'CREAR SALA',
    'home.joinRoom': 'UNIRME A SALA',

    'identity.yourName': 'Tu nombre',
    'identity.namePlaceholder': 'Apodo',
    'identity.chooseAvatar': 'Elige tu avatar',
    'identity.chooseColor': 'Escoge un color',
    'identity.continue': 'CONTINUAR',
    'identity.back': 'Atrás',

    'join.title': 'Unirse a una sala',
    'join.codeLabel': 'Código de sala',
    'join.codePlaceholder': 'ABCD',
    'join.join': 'UNIRME',

    'lobby.title': 'Sala de espera',
    'lobby.code': 'Código',
    'lobby.copyCode': 'Copiar',
    'lobby.copied': '¡Copiado!',
    'lobby.share': 'Comparte este código con tus amigos',
    'lobby.players': 'Jugadores',
    'lobby.host': 'Anfitrión',
    'lobby.settings': 'Configuración',
    'lobby.difficulty': 'Dificultad',
    'lobby.rounds': 'Rondas',
    'lobby.startGame': 'COMENZAR',
    'lobby.waitingForHost': 'Esperando a que el anfitrión inicie...',
    'lobby.leave': 'Salir',
    'lobby.hostOnly': 'Solo el anfitrión puede cambiar estos ajustes.',

    'difficulty.easy': 'Fácil',
    'difficulty.medium': 'Medio',
    'difficulty.hard': 'Difícil',
    'difficulty.insane': 'Imposible',
    'difficulty.desc.easy': '20 emojis · 15s',
    'difficulty.desc.medium': '48 emojis · 15s',
    'difficulty.desc.hard': '80 emojis · 12s',
    'difficulty.desc.insane': '140 emojis · 10s',

    'countdown.getReady': 'Prepárate',
    'countdown.roundOf': 'Ronda {{current}} de {{total}}',

    'playing.findDifferent': 'Encuentra el emoji diferente',
    'playing.roundLabel': 'Ronda',
    'playing.timeLabel': 'Tiempo',
    'playing.waiting': 'Esperando a los demás jugadores...',
    'playing.youAnswered': '¡Respondiste!',
    'playing.correct': '¡CORRECTO!',
    'playing.incorrect': 'INCORRECTO',
    'playing.timeUp': '¡TIEMPO!',

    'round.results': 'Resultados de la ronda',
    'round.correctAnswer': 'Respuesta correcta',
    'round.nextRound': 'SIGUIENTE RONDA',
    'round.showFinal': 'VER RESULTADO FINAL',
    'round.points': 'pts',
    'round.leaderboardLive': 'Tabla en vivo',

    'final.winner': 'GANADOR',
    'final.podium': 'Resultado final',
    'final.playAgain': 'JUGAR OTRA VEZ',
    'final.newRoom': 'NUEVA SALA',
    'final.home': 'INICIO',

    'error.connection': 'No se pudo conectar al servidor',
    'error.roomNotFound': 'Sala no encontrada',
    'error.gameStarted': 'El juego ya inició en esa sala',
    'error.roomFull': 'La sala está llena',
    'error.nameTaken': 'Ese nombre ya está en uso en esta sala',
    'error.invalidName': 'Ingresa un nombre válido (1-16 caracteres)',
    'error.timeout': 'El servidor no respondió. Revisa tu conexión.',
    'error.generic': 'Ocurrió un error',

    'common.you': 'Tú',
    'common.connecting': 'Conectando...',
    'common.disconnected': 'Desconectado — reconectando...'
  },

  pt: {
    'home.badge': 'Multijogador · Salas online',
    'home.title1': 'ENCONTRA',
    'home.title2': 'O DIFERENTE',
    'home.subtitle': 'Cria uma sala, partilha o código, competem em tempo real. Quem vai encontrar primeiro o emoji diferente?',
    'home.feature.rooms': 'Salas online',
    'home.feature.realtime': 'Tempo real',
    'home.feature.fairgrid': 'Mesmo grid para todos',
    'home.createRoom': 'CRIAR SALA',
    'home.joinRoom': 'ENTRAR NUMA SALA',

    'identity.yourName': 'O teu nome',
    'identity.namePlaceholder': 'Nickname',
    'identity.chooseAvatar': 'Escolhe o teu avatar',
    'identity.chooseColor': 'Escolhe uma cor',
    'identity.continue': 'CONTINUAR',
    'identity.back': 'Voltar',

    'join.title': 'Entrar numa sala',
    'join.codeLabel': 'Código da sala',
    'join.codePlaceholder': 'ABCD',
    'join.join': 'ENTRAR',

    'lobby.title': 'Sala de espera',
    'lobby.code': 'Código',
    'lobby.copyCode': 'Copiar',
    'lobby.copied': 'Copiado!',
    'lobby.share': 'Partilha este código com os teus amigos',
    'lobby.players': 'Jogadores',
    'lobby.host': 'Anfitrião',
    'lobby.settings': 'Definições',
    'lobby.difficulty': 'Dificuldade',
    'lobby.rounds': 'Rondas',
    'lobby.startGame': 'COMEÇAR',
    'lobby.waitingForHost': 'À espera que o anfitrião comece...',
    'lobby.leave': 'Sair',
    'lobby.hostOnly': 'Só o anfitrião pode alterar estas definições.',

    'difficulty.easy': 'Fácil',
    'difficulty.medium': 'Médio',
    'difficulty.hard': 'Difícil',
    'difficulty.insane': 'Insano',
    'difficulty.desc.easy': '20 emojis · 15s',
    'difficulty.desc.medium': '48 emojis · 15s',
    'difficulty.desc.hard': '80 emojis · 12s',
    'difficulty.desc.insane': '140 emojis · 10s',

    'countdown.getReady': 'Prepara-te',
    'countdown.roundOf': 'Ronda {{current}} de {{total}}',

    'playing.findDifferent': 'Encontra o emoji diferente',
    'playing.roundLabel': 'Ronda',
    'playing.timeLabel': 'Tempo',
    'playing.waiting': 'À espera dos outros jogadores...',
    'playing.youAnswered': 'Respondeste!',
    'playing.correct': 'CORRETO!',
    'playing.incorrect': 'INCORRETO',
    'playing.timeUp': 'TEMPO!',

    'round.results': 'Resultados da ronda',
    'round.correctAnswer': 'Resposta correta',
    'round.nextRound': 'PRÓXIMA RONDA',
    'round.showFinal': 'VER RESULTADO FINAL',
    'round.points': 'pts',
    'round.leaderboardLive': 'Tabela ao vivo',

    'final.winner': 'VENCEDOR',
    'final.podium': 'Resultado final',
    'final.playAgain': 'JOGAR OUTRA VEZ',
    'final.newRoom': 'NOVA SALA',
    'final.home': 'INÍCIO',

    'error.connection': 'Não foi possível ligar ao servidor',
    'error.roomNotFound': 'Sala não encontrada',
    'error.gameStarted': 'O jogo já começou nessa sala',
    'error.roomFull': 'A sala está cheia',
    'error.nameTaken': 'Esse nome já está em uso nesta sala',
    'error.invalidName': 'Introduz um nome válido (1-16 caracteres)',
    'error.timeout': 'O servidor não respondeu. Verifica a tua ligação.',
    'error.generic': 'Ocorreu um erro',

    'common.you': 'Tu',
    'common.connecting': 'A ligar...',
    'common.disconnected': 'Desligado — a reconectar...'
  },

  fr: {
    'home.badge': 'Multijoueur · Salons en ligne',
    'home.title1': 'TROUVE',
    'home.title2': 'L\'INTRUS',
    'home.subtitle': 'Crée un salon, partage le code, affrontez-vous en temps réel. Qui trouvera l\'emoji différent en premier ?',
    'home.feature.rooms': 'Salons en ligne',
    'home.feature.realtime': 'Temps réel',
    'home.feature.fairgrid': 'Même grille pour tous',
    'home.createRoom': 'CRÉER UN SALON',
    'home.joinRoom': 'REJOINDRE UN SALON',

    'identity.yourName': 'Ton nom',
    'identity.namePlaceholder': 'Pseudo',
    'identity.chooseAvatar': 'Choisis ton avatar',
    'identity.chooseColor': 'Choisis une couleur',
    'identity.continue': 'CONTINUER',
    'identity.back': 'Retour',

    'join.title': 'Rejoindre un salon',
    'join.codeLabel': 'Code du salon',
    'join.codePlaceholder': 'ABCD',
    'join.join': 'REJOINDRE',

    'lobby.title': 'Salle d\'attente',
    'lobby.code': 'Code',
    'lobby.copyCode': 'Copier',
    'lobby.copied': 'Copié !',
    'lobby.share': 'Partage ce code avec tes amis',
    'lobby.players': 'Joueurs',
    'lobby.host': 'Hôte',
    'lobby.settings': 'Paramètres',
    'lobby.difficulty': 'Difficulté',
    'lobby.rounds': 'Manches',
    'lobby.startGame': 'COMMENCER',
    'lobby.waitingForHost': 'En attente du lancement par l\'hôte...',
    'lobby.leave': 'Quitter',
    'lobby.hostOnly': 'Seul l\'hôte peut modifier ces paramètres.',

    'difficulty.easy': 'Facile',
    'difficulty.medium': 'Moyen',
    'difficulty.hard': 'Difficile',
    'difficulty.insane': 'Impossible',
    'difficulty.desc.easy': '20 emojis · 15s',
    'difficulty.desc.medium': '48 emojis · 15s',
    'difficulty.desc.hard': '80 emojis · 12s',
    'difficulty.desc.insane': '140 emojis · 10s',

    'countdown.getReady': 'Prépare-toi',
    'countdown.roundOf': 'Manche {{current}} sur {{total}}',

    'playing.findDifferent': 'Trouve l\'emoji différent',
    'playing.roundLabel': 'Manche',
    'playing.timeLabel': 'Temps',
    'playing.waiting': 'En attente des autres joueurs...',
    'playing.youAnswered': 'Tu as répondu !',
    'playing.correct': 'CORRECT !',
    'playing.incorrect': 'INCORRECT',
    'playing.timeUp': 'TEMPS ÉCOULÉ',

    'round.results': 'Résultats de la manche',
    'round.correctAnswer': 'Réponse correcte',
    'round.nextRound': 'MANCHE SUIVANTE',
    'round.showFinal': 'VOIR LE RÉSULTAT FINAL',
    'round.points': 'pts',
    'round.leaderboardLive': 'Classement en direct',

    'final.winner': 'GAGNANT',
    'final.podium': 'Résultat final',
    'final.playAgain': 'REJOUER',
    'final.newRoom': 'NOUVEAU SALON',
    'final.home': 'ACCUEIL',

    'error.connection': 'Impossible de se connecter au serveur',
    'error.roomNotFound': 'Salon introuvable',
    'error.gameStarted': 'La partie a déjà commencé dans ce salon',
    'error.roomFull': 'Le salon est plein',
    'error.nameTaken': 'Ce nom est déjà utilisé dans ce salon',
    'error.invalidName': 'Entre un nom valide (1-16 caractères)',
    'error.timeout': 'Le serveur n\'a pas répondu. Vérifie ta connexion.',
    'error.generic': 'Une erreur est survenue',

    'common.you': 'Toi',
    'common.connecting': 'Connexion...',
    'common.disconnected': 'Déconnecté — reconnexion...'
  }
} as const;
