import { useState, useEffect, useContext, createContext } from 'react';
import { subscribeToRoom, leaveRoom, deleteRoom } from '../utils/firebase';

const GameContext = createContext(null);

export function GameProvider({ children }) {
  const [roomCode, setRoomCode] = useState(null);
  const [playerId, setPlayerId] = useState(null);
  const [room, setRoom] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const savedRoom = localStorage.getItem('bj_roomCode');
    const savedPlayer = localStorage.getItem('bj_playerId');
    if (savedRoom && savedPlayer) {
      setRoomCode(savedRoom);
      setPlayerId(savedPlayer);
    }
  }, []);

  useEffect(() => {
    if (!roomCode) {
      setRoom(null);
      return;
    }

    const unsubscribe = subscribeToRoom(roomCode, (roomData) => {
      if (roomData) {
        setRoom(roomData);
        setError(null);
      } else {
        setError('Oda silindi veya bulunamadı.');
        setRoom(null);
      }
    });

    return unsubscribe;
  }, [roomCode]);

  const join = (code, pid) => {
    setRoomCode(code);
    setPlayerId(pid);
    localStorage.setItem('bj_roomCode', code);
    localStorage.setItem('bj_playerId', pid);
  };

  const exit = async () => {
    if (roomCode && playerId) {
      try {
        await leaveRoom(roomCode, playerId);
      } catch (e) {
        // ignore
      }
    }
    setRoomCode(null);
    setPlayerId(null);
    setRoom(null);
    localStorage.removeItem('bj_roomCode');
    localStorage.removeItem('bj_playerId');
  };

  const value = {
    roomCode,
    playerId,
    room,
    error,
    join,
    exit,
    player: room?.players?.[playerId] || null,
    isHost: room?.host === playerId,
  };

  return (
    <GameContext.Provider value={value}>
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used within GameProvider');
  return ctx;
}
