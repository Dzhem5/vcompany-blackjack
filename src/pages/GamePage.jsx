import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useGame } from '../context/GameContext';
import {
  placeBet, dealInitialCards, hit, stand, dealerPlay, updatePlayer
} from '../utils/firebase';
import { calculateHand, isBlackjack, isBusted, getCardDisplayColor } from '../utils/deck';
import Card from '../components/Card';
import DealerArea from '../components/DealerArea';
import PlayerArea from '../components/PlayerArea';
import BettingControls from '../components/BettingControls';

export default function GamePage() {
  const { roomCode } = useParams();
  const navigate = useNavigate();
  const { room, player, playerId, exit } = useGame();
  const [betAmount, setBetAmount] = useState(10);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!room) return;
    if (room.status === 'waiting') {
      navigate(`/lobby/${roomCode}`);
    }
  }, [room, roomCode, navigate]);

  useEffect(() => {
    if (!room || !player) return;

    // Set bet amount from message if exists
    if (player.result) {
      const resultMessages = {
        win: '🎉 Kazandın!',
        lose: '😞 Kaybettin!',
        blackjack: '🎴 BLACKJACK! Süper!',
        push: '🤝 Berabere! Bahisin iade edildi.'
      };
      setMessage(resultMessages[player.result] || '');
    } else {
      setMessage('');
    }
  }, [room, player]);

  const handleBet = async () => {
    if (!room || !player) return;
    try {
      await placeBet(roomCode, playerId, betAmount);
    } catch (e) {
      setMessage('Bahis koyulamadı: ' + e.message);
    }
  };

  const handleHit = async () => {
    if (!room || !player || room.currentTurn !== playerId) return;
    try {
      await hit(roomCode, playerId);
    } catch (e) {
      setMessage(e.message);
    }
  };

  const handleStand = async () => {
    if (!room || !player || room.currentTurn !== playerId) return;
    try {
      await stand(roomCode, playerId);
    } catch (e) {
      setMessage(e.message);
    }
  };

  const handleLeave = async () => {
    await exit();
    navigate('/');
  };

  if (!room || !player) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-900 via-green-800 to-emerald-900 flex items-center justify-center">
        <div className="text-yellow-400 text-xl">Yükleniyor...</div>
      </div>
    );
  }

  const gamePhase = room.game?.phase || 'betting';
  const players = Object.values(room.players || {});
  const currentTurnPlayer = room.currentTurn;
  const isMyTurn = currentTurnPlayer === playerId;

  // Check if all players have bet
  const allBet = players.every(p => p.bet > 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-900 via-green-800 to-emerald-900 p-4">
      <div className="max-w-6xl mx-auto">
        {/* Top Bar */}
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold text-yellow-400">♠ Blackjack</h1>
            <p className="text-green-400 text-sm">Oda: {roomCode} | Round: {room.game?.round || 1}</p>
          </div>
          <button
            onClick={handleLeave}
            className="bg-red-600/80 hover:bg-red-500 text-white font-bold py-2 px-4 rounded-lg transition-all text-sm"
          >
            ✕ Ayrıl
          </button>
        </div>

        {/* Dealer Area */}
        <DealerArea
          hand={room.dealerHand}
          hideSecond={gamePhase === 'playing'}
          showAll={gamePhase === 'results' || gamePhase === 'dealer'}
        />

        {/* Game Phase Message */}
        {message && (
          <div className="text-center my-4">
            <div className="inline-block bg-black/50 backdrop-blur-sm rounded-xl px-6 py-3 border border-yellow-500/50">
              <p className="text-yellow-400 font-bold text-lg">{message}</p>
            </div>
          </div>
        )}

        {gamePhase === 'playing' && !message && (
          <div className="text-center my-4">
            <div className={`inline-block rounded-xl px-6 py-3 ${
              isMyTurn ? 'bg-yellow-500/20 border border-yellow-500/50' : 'bg-black/30 border border-green-600/30'
            }`}>
              <p className={`font-bold ${isMyTurn ? 'text-yellow-400' : 'text-green-300'}`}>
                {isMyTurn ? '🎯 Sıran!' : `⏳ ${room.players[currentTurnPlayer]?.name || '?'} oynuyor...`}
              </p>
            </div>
          </div>
        )}

        {/* Players Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 my-6">
          {players.map((p) => (
            <PlayerArea
              key={p.id}
              player={p}
              isCurrentTurn={p.id === currentTurnPlayer}
              isMe={p.id === playerId}
              showCards={gamePhase !== 'betting'}
              result={p.result}
            />
          ))}
        </div>

        {/* Betting Phase */}
        {gamePhase === 'betting' && (
          <BettingControls
            player={player}
            minBet={room.settings.minBet}
            maxBet={room.settings.maxBet}
            betAmount={betAmount}
            onBetChange={setBetAmount}
            onBet={handleBet}
          />
        )}

        {/* Playing Phase - Player Actions */}
        {gamePhase === 'playing' && isMyTurn && !isBusted(player.hand) && (
          <div className="flex justify-center gap-4 my-6">
            <button
              onClick={handleHit}
              className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-400 hover:to-blue-500 text-white font-bold py-4 px-8 rounded-xl text-lg transition-all transform hover:scale-105 shadow-lg"
            >
              🃏 Hit (Kart Çek)
            </button>
            <button
              onClick={handleStand}
              className="bg-gradient-to-r from-red-500 to-red-600 hover:from-red-400 hover:to-red-500 text-white font-bold py-4 px-8 rounded-xl text-lg transition-all transform hover:scale-105 shadow-lg"
            >
              ✋ Stand (Dur)
            </button>
          </div>
        )}

        {/* Player Hand Value */}
        {gamePhase === 'playing' && player.hand && player.hand.length > 0 && (
          <div className="text-center mb-4">
            <p className={`text-lg font-bold ${
              isBusted(player.hand) ? 'text-red-400' :
              isBlackjack(player.hand) ? 'text-yellow-400' : 'text-green-300'
            }`}>
              El Değeri: {calculateHand(player.hand)}
              {isBusted(player.hand) && ' (BUSTED!)'}
              {isBlackjack(player.hand) && ' (BLACKJACK!)'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
