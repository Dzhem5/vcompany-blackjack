export default function BettingControls({ player, minBet, maxBet, betAmount, onBetChange, onBet }) {
  const quickBets = [
    Math.max(minBet, Math.floor(maxBet * 0.05)),
    Math.max(minBet, Math.floor(maxBet * 0.1)),
    Math.max(minBet, Math.floor(maxBet * 0.25)),
    maxBet,
  ];

  const handleBetChange = (e) => {
    const val = parseInt(e.target.value) || minBet;
    onBetChange(Math.max(minBet, Math.min(maxBet, Math.min(player.credits, val))));
  };

  return (
    <div className="bg-black/40 backdrop-blur-sm rounded-2xl p-6 border border-yellow-600/30">
      <h3 className="text-yellow-400 font-bold text-lg mb-4 text-center">💰 Bahis Koy</h3>

      <div className="flex items-center justify-between mb-4">
        <p className="text-green-300">Kredin: <span className="text-yellow-400 font-bold">${player.credits.toLocaleString()}</span></p>
        <p className="text-green-300 text-sm">
          Min: ${minBet} | Max: ${maxBet.toLocaleString()}
        </p>
      </div>

      {/* Custom Bet Input */}
      <div className="flex items-center gap-4 mb-4">
        <input
          type="range"
          min={minBet}
          max={Math.min(maxBet, player.credits)}
          value={Math.min(betAmount, player.credits)}
          onChange={(e) => onBetChange(parseInt(e.target.value))}
          className="flex-1 h-2 bg-green-800 rounded-lg appearance-none cursor-pointer accent-yellow-500"
        />
        <div className="flex items-center gap-2">
          <span className="text-green-300">$</span>
          <input
            type="number"
            value={betAmount}
            onChange={handleBetChange}
            min={minBet}
            max={Math.min(maxBet, player.credits)}
            className="w-24 bg-black/50 border border-green-600/50 rounded-lg px-3 py-2 text-white text-center focus:outline-none focus:border-yellow-500"
          />
        </div>
      </div>

      {/* Quick Bet Buttons */}
      <div className="flex gap-2 flex-wrap justify-center mb-6">
        {quickBets.map((amount, i) => (
          <button
            key={i}
            onClick={() => onBetChange(Math.min(amount, player.credits))}
            className={`px-4 py-2 rounded-lg font-bold text-sm transition-all ${
              betAmount === amount
                ? 'bg-yellow-500 text-black'
                : 'bg-green-700/50 hover:bg-green-600/50 text-green-300'
            }`}
          >
            ${amount.toLocaleString()}
          </button>
        ))}
        <button
          onClick={() => onBetChange(Math.min(player.credits, maxBet))}
          className={`px-4 py-2 rounded-lg font-bold text-sm transition-all ${
            betAmount === Math.min(player.credits, maxBet)
              ? 'bg-red-500 text-white'
              : 'bg-red-700/50 hover:bg-red-600/50 text-red-300'
          }`}
        >
          ALL IN 🔥
        </button>
      </div>

      {/* Submit Bet */}
      <button
        onClick={onBet}
        disabled={betAmount <= 0 || betAmount > player.credits}
        className="w-full bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-400 hover:to-yellow-500 disabled:opacity-50 disabled:cursor-not-allowed text-black font-bold py-4 px-6 rounded-xl text-lg transition-all transform hover:scale-105 shadow-lg"
      >
        🎲 Bahis Koy: ${betAmount.toLocaleString()}
      </button>
    </div>
  );
}
