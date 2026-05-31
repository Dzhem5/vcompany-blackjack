import Card from './Card';
import { calculateHand } from '../utils/deck';

export default function DealerArea({ hand, hideSecond, showAll }) {
  const displayHand = (hand || []).map((card, index) => {
    if (hideSecond && index === 1) return null; // Hide second card
    return card;
  });

  const value = showAll && hand && hand.length > 0 ? calculateHand(hand) : 
    (hand && hand[0] ? '?' : '');

  return (
    <div className="bg-black/30 backdrop-blur-sm rounded-2xl p-4 border border-green-600/30 mb-6">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-green-300 font-bold text-lg">🎩 Dağıtıcı (Dealer)</h3>
        {value !== '' && (
          <span className={`font-bold text-lg ${value === '?' ? 'text-gray-400' : 'text-yellow-400'}`}>
            {value}
          </span>
        )}
      </div>
      <div className="flex gap-2 flex-wrap justify-center min-h-28 items-center">
        {displayHand.map((card, index) => (
          <Card key={index} card={card} hidden={card === null} />
        ))}
        {(!hand || hand.length === 0) && (
          <p className="text-green-500/50 text-sm">Kartlar dağıtılmayı bekliyor...</p>
        )}
      </div>
    </div>
  );
}
