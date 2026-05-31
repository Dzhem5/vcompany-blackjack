import { initializeApp } from 'firebase/app';
import { getDatabase, ref, set, get, onValue, off, update, remove, push } from 'firebase/database';

// Firebase config - will be replaced with actual values
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "demo-key",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "demo.firebaseapp.com",
  databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL || "https://demo-default-rtdb.firebaseio.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "demo",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "demo.appspot.com",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "000000000000",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:000000000000:web:0000000000000000000000"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

// Generate a random 6-character room code
export function generateRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

// Generate a random player ID
export function generatePlayerId() {
  return 'player_' + Math.random().toString(36).substring(2, 10);
}

// Create a new room
export async function createRoom(hostName, settings) {
  const roomCode = generateRoomCode();
  const playerId = generatePlayerId();
  
  const roomData = {
    code: roomCode,
    createdAt: Date.now(),
    status: 'waiting', // waiting, playing, finished
    host: playerId,
    settings: {
      minBet: settings.minBet || 10,
      maxBet: settings.maxBet || 1000,
      startingCredits: settings.startingCredits || 1000,
      maxPlayers: settings.maxPlayers || 4,
      numDecks: settings.numDecks || 6,
      ...settings
    },
    players: {
      [playerId]: {
        id: playerId,
        name: hostName,
        credits: settings.startingCredits || 1000,
        hand: [],
        bet: 0,
        status: 'waiting', // waiting, playing, hit, stand, busted, blackjack
        isHost: true,
        joinedAt: Date.now()
      }
    },
    game: null,
    currentTurn: null,
    dealerHand: [],
    deck: []
  };

  await set(ref(db, `rooms/${roomCode}`), roomData);
  return { roomCode, playerId };
}

// Join an existing room
export async function joinRoom(roomCode, playerName) {
  const roomRef = ref(db, `rooms/${roomCode}`);
  const snapshot = await get(roomRef);
  
  if (!snapshot.exists()) {
    throw new Error('Oda bulunamadı!');
  }

  const room = snapshot.val();
  
  if (room.status !== 'waiting') {
    throw new Error('Bu oda zaten oyun başlatmış!');
  }

  const playerCount = Object.keys(room.players || {}).length;
  if (playerCount >= room.settings.maxPlayers) {
    throw new Error('Oda dolu!');
  }

  const playerId = generatePlayerId();
  const playerData = {
    id: playerId,
    name: playerName,
    credits: room.settings.startingCredits,
    hand: [],
    bet: 0,
    status: 'waiting',
    isHost: false,
    joinedAt: Date.now()
  };

  await update(roomRef, {
    [`players/${playerId}`]: playerData
  });

  return { roomCode, playerId, room };
}

// Listen to room changes
export function subscribeToRoom(roomCode, callback) {
  const roomRef = ref(db, `rooms/${roomCode}`);
  onValue(roomRef, (snapshot) => {
    callback(snapshot.exists() ? snapshot.val() : null);
  });
  return () => off(roomRef);
}

// Update player data
export async function updatePlayer(roomCode, playerId, data) {
  await update(ref(db, `rooms/${roomCode}/players/${playerId}`), data);
}

// Update room data
export async function updateRoom(roomCode, data) {
  await update(ref(db, `rooms/${roomCode}`), data);
}

// Start the game
export async function startGame(roomCode) {
  const { createDeck, shuffleDeck } = await import('./deck.js');
  const deck = createDeck(6);
  
  await update(ref(db, `rooms/${roomCode}`), {
    status: 'playing',
    deck: deck,
    dealerHand: [],
    currentTurn: null,
    game: {
      round: 1,
      phase: 'betting' // betting, dealing, playing, dealer, results
    }
  });
}

// Place a bet
export async function placeBet(roomCode, playerId, amount) {
  await update(ref(db, `rooms/${roomCode}/players/${playerId}`), {
    bet: amount,
    status: 'betting'
  });
}

// Deal initial cards
export async function dealInitialCards(roomCode) {
  const roomRef = ref(db, `rooms/${roomCode}`);
  const snapshot = await get(roomRef);
  const room = snapshot.val();
  
  const deck = [...room.deck];
  const players = { ...room.players };
  const playerIds = Object.keys(players).filter(id => players[id].bet > 0);
  
  // Deal 2 cards to each player
  for (const pid of playerIds) {
    players[pid].hand = [deck.pop(), deck.pop()];
    players[pid].status = 'playing';
  }
  
  // Deal 2 cards to dealer (one face down)
  const dealerHand = [deck.pop(), deck.pop()];
  
  // Determine first player turn
  const firstPlayer = playerIds[0];
  
  await update(roomRef, {
    deck,
    players,
    dealerHand,
    currentTurn: firstPlayer,
    'game/phase': 'playing'
  });
}

// Hit - draw a card
export async function hit(roomCode, playerId) {
  const roomRef = ref(db, `rooms/${roomCode}`);
  const snapshot = await get(roomRef);
  const room = snapshot.val();
  
  const deck = [...room.deck];
  const card = deck.pop();
  
  const players = { ...room.players };
  players[playerId].hand.push(players[playerId].hand);
  
  const newHand = [...players[playerId].hand, card];
  players[playerId].hand = newHand;
  
  const { calculateHand, isBusted } = await import('./deck.js');
  const handValue = calculateHand(newHand);
  
  if (isBusted(newHand)) {
    players[playerId].status = 'busted';
    // Move to next player
    const playerIds = Object.keys(players);
    const currentIdx = playerIds.indexOf(playerId);
    const nextPlayer = playerIds.find((id, idx) => 
      idx > currentIdx && players[id].status === 'playing'
    );
    
    if (nextPlayer) {
      await update(roomRef, {
        deck,
        players,
        [`players/${playerId}/hand`]: newHand,
        [`players/${playerId}/status`]: 'busted',
        currentTurn: nextPlayer
      });
    } else {
      // All players done, dealer's turn
      await update(roomRef, {
        deck,
        players,
        [`players/${playerId}/hand`]: newHand,
        [`players/${playerId}/status`]: 'busted',
        currentTurn: null,
        'game/phase': 'dealer'
      });
    }
  } else {
    await update(roomRef, {
      deck,
      [`players/${playerId}/hand`]: newHand
    });
  }
}

// Stand
export async function stand(roomCode, playerId) {
  const roomRef = ref(db, `rooms/${roomCode}`);
  const snapshot = await get(roomRef);
  const room = snapshot.val();
  
  const players = { ...room.players };
  players[playerId].status = 'stand';
  
  const playerIds = Object.keys(players);
  const currentIdx = playerIds.indexOf(playerId);
  const nextPlayer = playerIds.find((id, idx) => 
    idx > currentIdx && players[id].status === 'playing'
  );
  
  if (nextPlayer) {
    await update(roomRef, {
      players,
      [`players/${playerId}/status`]: 'stand',
      currentTurn: nextPlayer
    });
  } else {
    await update(roomRef, {
      players,
      [`players/${playerId}/status`]: 'stand',
      currentTurn: null,
      'game/phase': 'dealer'
    });
  }
}

// Dealer plays
export async function dealerPlay(roomCode) {
  const roomRef = ref(db, `rooms/${roomCode}`);
  const snapshot = await get(roomRef);
  const room = snapshot.val();
  
  const deck = [...room.deck];
  let dealerHand = [...room.dealerHand];
  const { calculateHand } = await import('./deck.js');
  
  // Dealer draws until 17 or higher
  while (calculateHand(dealerHand) < 17) {
    dealerHand.push(deck.pop());
  }
  
  await update(roomRef, {
    deck,
    dealerHand,
    'game/phase': 'results'
  });
  
  // Calculate results
  await calculateResults(roomCode);
}

// Calculate round results
export async function calculateResults(roomCode) {
  const roomRef = ref(db, `rooms/${roomCode}`);
  const snapshot = await get(roomRef);
  const room = snapshot.val();
  
  const { calculateHand, isBusted, isBlackjack } = await import('./deck.js');
  const dealerValue = calculateHand(room.dealerHand);
  const dealerBusted = isBusted(room.dealerHand);
  const players = { ...room.players };
  
  for (const pid of Object.keys(players)) {
    const player = players[pid];
    if (player.bet === 0) continue;
    
    const playerValue = calculateHand(player.hand);
    const playerBusted = isBusted(player.hand);
    const playerBJ = isBlackjack(player.hand);
    const dealerBJ = isBlackjack(room.dealerHand);
    
    if (playerBusted) {
      // Player loses bet
      player.credits -= player.bet;
      player.result = 'lose';
    } else if (playerBJ && !dealerBJ) {
      // Blackjack pays 3:2
      player.credits += Math.floor(player.bet * 1.5);
      player.result = 'blackjack';
    } else if (dealerBusted) {
      // Dealer busted, player wins
      player.credits += player.bet;
      player.result = 'win';
    } else if (playerValue > dealerValue) {
      player.credits += player.bet;
      player.result = 'win';
    } else if (playerValue === dealerValue) {
      // Push - return bet
      player.result = 'push';
    } else {
      player.credits -= player.bet;
      player.result = 'lose';
    }
    
    player.hand = [];
    player.bet = 0;
    player.status = 'waiting';
  }
  
  await update(roomRef, {
    players,
    dealerHand: [],
    deck: [],
    currentTurn: null,
    'game/phase': 'betting',
    'game/round': (room.game?.round || 1) + 1
  });
}

// Remove player from room
export async function leaveRoom(roomCode, playerId) {
  await remove(ref(db, `rooms/${roomCode}/players/${playerId}`));
}

// Delete room
export async function deleteRoom(roomCode) {
  await remove(ref(db, `rooms/${roomCode}`));
}

export { db, ref, onValue, off };
