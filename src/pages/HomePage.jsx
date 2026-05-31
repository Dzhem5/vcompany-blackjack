import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createRoom, joinRoom, subscribeToRoom } from '../utils/firebase';
import { useGame } from '../context/GameContext';

export default function HomePage() {
  const [mode, setMode] = useState('menu'); // menu, create, join
  const [name, setName] = useState('');
  const [roomCode, setRoomCode] = useState('');
  const [settings, setSettings] = useState({
    minBet: 10,
    maxBet: 1000,
    startingCredits: 1000,
    maxPlayers: 4,
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { join } = useGame();
  const navigate = useNavigate();

  const handleCreate = async () => {
    if (!name.trim()) {
      setError('İsim giriniz!');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const { roomCode: code, playerId } = await createRoom(name.trim(), settings);
      join(code, playerId);
      navigate(`/lobby/${code}`);
    } catch (e) {
      setError(e.message || 'Oda oluşturulamadı!');
    }
    setLoading(false);
  };

  const handleJoin = async () => {
    if (!name.trim()) {
      setError('İsim giriniz!');
      return;
    }
    if (!roomCode.trim()) {
      setError('Oda kodu giriniz!');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const { roomCode: code, playerId } = await joinRoom(roomCode.trim().toUpperCase(), name.trim());
      join(code, playerId);
      navigate(`/lobby/${code}`);
    } catch (e) {
      setError(e.message || 'Odaya katılınamadı!');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-900 via-green-800 to-emerald-900 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        {/* Logo */}
        <div className="text-center mb-8">
          <h1 className="text-6xl font-bold text-yellow-400 mb-2 drop-shadow-lg">
            ♠ Blackjack
          </h1>
          <p className="text-green-300 text-lg">V Company Multiplayer Casino</p>
        </div>

        {/* Main Menu */}
        {mode === 'menu' && (
          <div className="bg-black/40 backdrop-blur-sm rounded-2xl p-8 shadow-2xl border border-yellow-600/30">
            <button
              onClick={() => setMode('create')}
              className="w-full bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-400 hover:to-yellow-500 text-black font-bold py-4 px-6 rounded-xl mb-4 text-lg transition-all transform hover:scale-105 shadow-lg"
            >
              🎴 Oda Kur
            </button>
            <button
              onClick={() => setMode('join')}
              className="w-full bg-gradient-to-r from-green-500 to-green-600 hover:from-green-400 hover:to-green-500 text-white font-bold py-4 px-6 rounded-xl mb-4 text-lg transition-all transform hover:scale-105 shadow-lg"
            >
              🚪 Katıl
            </button>
            <div className="mt-6 text-center text-green-400/60 text-sm">
              <p>Arkadaşlarınla online Blackjack oyna!</p>
              <p className="mt-1">Kredi sistemi ile gerçek casino deneyimi</p>
            </div>
          </div>
        )}

        {/* Create Room */}
        {mode === 'create' && (
          <div className="bg-black/40 backdrop-blur-sm rounded-2xl p-8 shadow-2xl border border-yellow-600/30">
            <button onClick={() => setMode('menu')} className="text-yellow-400 mb-4 hover:text-yellow-300">
              ← Geri
            </button>
            <h2 className="text-2xl font-bold text-yellow-400 mb-6">Oda Kur</h2>
            
            {error && (
              <div className="bg-red-500/20 border border-red-500 text-red-300 px-4 py-2 rounded-lg mb-4 text-sm">
                {error}
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="text-green-300 text-sm block mb-1">Adınız</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-black/50 border border-green-600/50 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-yellow-500 transition-colors"
                  placeholder="İsminizi girin..."
                  maxLength={15}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-green-300 text-sm block mb-1">Min. Bahis</label>
                  <input
                    type="number"
                    value={settings.minBet}
                    onChange={(e) => setSettings({...settings, minBet: parseInt(e.target.value) || 10})}
                    className="w-full bg-black/50 border border-green-600/50 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-yellow-500"
                    min={1}
                  />
                </div>
                <div>
                  <label className="text-green-300 text-sm block mb-1">Maks. Bahis</label>
                  <input
                    type="number"
                    value={settings.maxBet}
                    onChange={(e) => setSettings({...settings, maxBet: parseInt(e.target.value) || 1000})}
                    className="w-full bg-black/50 border border-green-600/50 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-yellow-500"
                    min={1}
                  />
                </div>
              </div>

              <div>
                <label className="text-green-300 text-sm block mb-1">Başlangıç Kredisi</label>
                <input
                  type="number"
                  value={settings.startingCredits}
                  onChange={(e) => setSettings({...settings, startingCredits: parseInt(e.target.value) || 1000})}
                  className="w-full bg-black/50 border border-green-600/50 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-yellow-500"
                  min={100}
                />
              </div>

              <div>
                <label className="text-green-300 text-sm block mb-1">Maks. Oyuncu</label>
                <select
                  value={settings.maxPlayers}
                  onChange={(e) => setSettings({...settings, maxPlayers: parseInt(e.target.value)})}
                  className="w-full bg-black/50 border border-green-600/50 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-yellow-500"
                >
                  <option value={2}>2 Oyuncu</option>
                  <option value={3}>3 Oyuncu</option>
                  <option value={4}>4 Oyuncu</option>
                  <option value={5}>5 Oyuncu</option>
                  <option value={6}>6 Oyuncu</option>
                </select>
              </div>

              <button
                onClick={handleCreate}
                disabled={loading}
                className="w-full bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-400 hover:to-yellow-500 disabled:opacity-50 text-black font-bold py-4 px-6 rounded-xl text-lg transition-all transform hover:scale-105 shadow-lg mt-6"
              >
                {loading ? '⏳ Oluşturuluyor...' : '🎮 Oda Oluştur'}
              </button>
            </div>
          </div>
        )}

        {/* Join Room */}
        {mode === 'join' && (
          <div className="bg-black/40 backdrop-blur-sm rounded-2xl p-8 shadow-2xl border border-yellow-600/30">
            <button onClick={() => setMode('menu')} className="text-yellow-400 mb-4 hover:text-yellow-300">
              ← Geri
            </button>
            <h2 className="text-2xl font-bold text-yellow-400 mb-6">Odaya Katıl</h2>
            
            {error && (
              <div className="bg-red-500/20 border border-red-500 text-red-300 px-4 py-2 rounded-lg mb-4 text-sm">
                {error}
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="text-green-300 text-sm block mb-1">Adınız</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-black/50 border border-green-600/50 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-yellow-500 transition-colors"
                  placeholder="İsminizi girin..."
                  maxLength={15}
                />
              </div>

              <div>
                <label className="text-green-300 text-sm block mb-1">Oda Kodu</label>
                <input
                  type="text"
                  value={roomCode}
                  onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                  className="w-full bg-black/50 border border-green-600/50 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-yellow-500 transition-colors text-center text-2xl tracking-widest font-mono"
                  placeholder="XXXXXX"
                  maxLength={6}
                />
              </div>

              <button
                onClick={handleJoin}
                disabled={loading}
                className="w-full bg-gradient-to-r from-green-500 to-green-600 hover:from-green-400 hover:to-green-500 disabled:opacity-50 text-white font-bold py-4 px-6 rounded-xl text-lg transition-all transform hover:scale-105 shadow-lg mt-6"
              >
                {loading ? '⏳ Katılıyor...' : '🚪 Katıl'}
              </button>
            </div>
          </div>
        )}

        <div className="text-center mt-6 text-green-500/40 text-xs">
          V Company © 2026
        </div>
      </div>
    </div>
  );
}
