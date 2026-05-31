import { getCardDisplayColor } from '../utils/deck';

export default function Card({ card, hidden = null }) {
  if (hidden) {
    return (
      <div className="w-16 h-24 md:w-20 md:h-28 rounded-lg bg-gradient-to-br from-red-800 to-red-900 border-2 border-red-600 shadow-lg flex items-center justify-center">
        <div className="text-red-500 text-2xl font-bold">?</div>
      </div>
    );
  }

  if (!card) return null;

  return (
    <div className={`w-16 h-24 md:w-20 md:h-28 rounded-lg bg-white border-2 border-gray-300 shadow-lg flex flex-col items-center justify-center relative`}>
      <span className={`text-xs absolute top-1 left-1 ${getCardDisplayColor(card)}`}>
        {card.value}
      </span>
      <span className={`text-3xl md:text-4xl ${getCardDisplayColor(card)}`}>
        {card.suit}
      </span>
      <span className={`text-xs absolute bottom-1 right-1 rotate-180 ${getCardDisplayColor(card)}`}>
        {card.value}
      </span>
    </div>
  );
}
