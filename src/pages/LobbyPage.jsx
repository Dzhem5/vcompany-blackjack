import { useParams, useNavigate } from 'react-router-dom';
import { useGame } from '../context/GameContext';
import { startGame } from '../utils/firebase';

export default function LobbyPage() {
  const { roomCode } = useParams();
  const navigate = useNavigate();
  const { room, player, isHost, exit } = useGame();

  if (!room || !player) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-900 via-green-800 to-emerald-900 flex items-center justify-center">
        <div className="text-yellow-400 text-xl">Yükleniyor...</div>
      </div>
    );
  }

  const playerCount = Object.keys(room.players || {}).length;
  const allReady = playerCount >= 2 && room.status === 'waiting';

  const handleStart = async () => {
    if (playerCount < 2) return;
    try {
      await startGame(roomCode);
      navigate(`/game/${roomCode}`);
    } catch (e) {
      alert('Oyun başlatılamadı: ' + e.message);
    }
  };

  const handleExit = async () => {
    await exit();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-900 via-green-800 to-emerald-900 p-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8 pt-8">
          <h1 className="text-4xl font-bold text-yellow-400 mb-2">♠ Blackjack</h1>
          <div className="bg-black/40 backdrop-blur-sm rounded-xl p-4 inline-block border border-yellow-600/30">
            <p className="text-green-300 text-sm mb-1">Oda Kodu</p>
            <p className="text-4xl font-mono font-bold text-yellow-400 tracking-widest">{roomCode}</p>
            <button
              onClick={() => {
                navigator.clipboard.writeText(roomCode);
                alert('Kod kopyalandı!');
              }}
              className="mt-2 text-xs text-green-400 hover:text-green-300 underline"
            >
              Kopyala
            </button>
          </div>
        </div>

        {/* Room Info */}
        <div className="bg-black/40 backdrop-blur-sm rounded-2xl p-6 shadow-2xl border border-yellow-600/30 mb-6">
          <h2 className="text-xl font-bold text-yellow-400 mb-4">Oda Ayarları</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div className="bg-black/30 rounded-lg p-3">
              <p className="text-green-300 text-xs">Min. Bahis</p>
              <p className="text-white text-lg font-bold">${room.settings.minBet}</p>
            </div>
            <div className="bg-black/30 rounded-lg p-3">
              <p className="text-green-300 text-xs">Maks. Bahis</p>
              <p className="text-white text-lg font-bold">${room.settings.maxBet}</p>
            </div>
            <div className="bg-black/30 rounded-lg p-3">
              <p className="text-green-300 text-xs">Kredi</p>
              <p className="text-white text-lg font-bold">${room.settings.startingCredits}</p>
            </div>
            <div className="bg-black/30 rounded-lg p-3">
              <p className="text-green-300 text-xs">Maks. Oyuncu</p>
              <p className="text-white text-lg font-bold">{room.settings.maxPlayers}</p>
            </div>
          </div>
        </div>

        {/* Players */}
        <div className="bg-black/40 backdrop-blur-sm rounded-2xl p-6 shadow-2xl border border-yellow-600/30 mb-6">
          <h2 className="text-xl font-bold text-yellow-400 mb-4">
            Oyuncular ({playerCount}/{room.settings.maxPlayers})
          </h2>
          <div className="space-y-3">
            {Object.values(room.players || {}).map((p) => (
              <div
                key={p.id}
                className={`flex items-center justify-between bg-black/30 rounded-xl p-4 border ${
                  p.id === player.id ? 'border-yellow-500/50' : 'border-green-700/30'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-yellow-500 to-yellow-600 flex items-center justify-center text-black font-bold">
                    {p.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-white font-semibold">
                      {p.name} {p.isHost && <span className="text-yellow-400 text-sm">👑</span>}
                    </p>
                    {p.id === player.id && (
                      <p className="text-green-400 text-xs">Sen</p>
                    )}
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-yellow-400 font-bold">${p.credits.toLocaleString()}</p>
                  <p className="text-green-400 text-xs">Kredi</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-4">
          {isHost ? (
            <>
              <button
                onClick={handleStart}
                disabled={!allReady}
                className={`flex-1 font-bold py-4 px-6 rounded-xl text-lg transition-all transform shadow-lg ${
                  allReady
                    ? 'bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-400 hover:to-yellow-500 text-black hover:scale-105'
                    : 'bg-gray-600 text-gray-400 cursor-not-allowed'
                }`}
              >
                {allReady ? '🎮 Oyunu Başlat' : '⏳ Oyuncu Bekleniyor...'}
              </button>
              <button
                onClick={handleExit}
                className="bg-red-600/80 hover:bg-red-500 text-white font-bold py-4 px-6 rounded-xl transition-all"
              >
                ✕ Kapat
              </button>
            </>
          ) : (
            <>
              <div className="flex-1 bg-black/30 rounded-xl p-4 text-center border border-green-600/30">
                <p className="text-green-300 animate-pulse">Host oyunu başlatmasını bekliyor...</p>
              </div>
              <button
                onClick={handleExit}
                className="bg-red-600/80 hover:bg-red-500 text-white font-bold py-4 px-6 rounded-xl transition-all"
              >
                ✕ Ayrıl
              </button>
            </>
          )}
        </div>

        <p className="text-center text-green-500/40 text-xs mt-6">
          Arkadaşlarına oda kodunu paylaşarak odaya davet edebilirsin!
        </p>
      </div>
    </div>
  );
}
