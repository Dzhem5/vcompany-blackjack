import Card from './Card';
import { calculateHand, isBlackjack, isBusted } from '../utils/deck';

export default function PlayerArea({ player, isCurrentTurn, isMe, showCards, result }) {
  const handValue = player.hand && player.hand.length > 0 ? calculateHand(player.hand) : 0;

  const resultColors = {
    win: 'border-green-500 bg-green-500/10',
    lose: 'border-red-500 bg-red-500/10',
    blackjack: 'border-yellow-500 bg-yellow-500/10',
    push: 'border-blue-500 bg-blue-500/10',
  };

  const resultLabels = {
    win: '✅ Kazandı',
    lose: '❌ Kaybetti',
    blackjack: '🎴 Blackjack!',
    push: '🤝 Berabere',
  };

  return (
    <div className={`rounded-xl p-4 border-2 transition-all ${
      isCurrentTurn ? 'border-yellow-500 bg-yellow-500/10 shadow-lg shadow-yellow-500/20' :
      result ? resultColors[result] || 'border-green-600/30 bg-black/20' :
      'border-green-600/30 bg-black/20'
    }`}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
            isMe ? 'bg-yellow-500 text-black' : 'bg-green-600 text-white'
          }`}>
            {player.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <p className="text-white font-semibold text-sm">
              {player.name}
              {player.isHost && <span className="text-yellow-400 ml-1">👑</span>}
            </p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-yellow-400 font-bold text-sm">${player.credits.toLocaleString()}</p>
          {player.bet > 0 && (
            <p className="text-green-400 text-xs">Bahis: ${player.bet}</p>
          )}
        </div>
      </div>

      {/* Result Badge */}
      {result && (
        <div className="text-center mb-2">
          <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${
            result === 'win' ? 'bg-green-500/20 text-green-300' :
            result === 'blackjack' ? 'bg-yellow-500/20 text-yellow-300' :
            result === 'push' ? 'bg-blue-500/20 text-blue-300' :
            'bg-red-500/20 text-red-300'
          }`}>
            {resultLabels[result]}
          </span>
        </div>
      )}

      {/* Cards */}
      {showCards && player.hand && player.hand.length > 0 ? (
        <>
          <div className="flex gap-1 flex-wrap justify-center mb-2">
            {player.hand.map((card, index) => (
              <Card key={index} card={card} />
            ))}
          </div>
          <div className="text-center">
            <span className={`text-sm font-bold ${
              isBusted(player.hand) ? 'text-red-400' :
              isBlackjack(player.hand) ? 'text-yellow-400' : 'text-green-300'
            }`}>
              {handValue}
              {isBusted(player.hand) && ' BUSTED'}
              {isBlackjack(player.hand) && ' BLACKJACK'}
            </span>
          </div>
        </>
      ) : (
        <div className="text-center py-4">
          {player.bet > 0 ? (
            <p className="text-green-400/60 text-sm">Bahis koydu, kartlar bekleniyor...</p>
          ) : (
            <p className="text-green-500/40 text-sm">Bahis bekleniyor...</p>
          )}
        </div>
      )}

      {/* Status */}
      {player.status === 'stand' && (
        <div className="text-center mt-2">
          <span className="text-blue-300 text-xs font-bold">✋ Stand</span>
        </div>
      )}
      {player.status === 'busted' && (
        <div className="text-center mt-2">
          <span className="text-red-400 text-xs font-bold">💥 Busted</span>
        </div>
      )}
    </div>
  );
}
