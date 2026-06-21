import React from 'react';
import { X, RotateCcw, Trophy } from 'lucide-react';
import { useGameStore } from '@/store/gameStore';
import { formatTime } from '@/utils/dateUtils';

interface BattleResultModalProps {
  onClose: () => void;
}

export const BattleResultModal: React.FC<BattleResultModalProps> = ({ onClose }) => {
  const { winner, player1, player2, resetBattleGame } = useGameStore();

  const p1Time = player1.finishTime ?? player1.elapsedTime;
  const p2Time = player2.finishTime ?? player2.elapsedTime;

  const handleRematch = () => {
    resetBattleGame();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
      <div className="glass-card neon-border-pink p-6 w-full max-w-md mx-4 relative animate-bounce-in">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center mb-6">
          <div className="text-6xl mb-4">⚔️</div>
          <h2 className="text-2xl font-display neon-text-pink mb-2">对战结束！</h2>

          {winner && (
            <div className="inline-block px-4 py-2 rounded-lg bg-neon-yellow/20 border border-neon-yellow/50 mb-4">
              <div className="flex items-center gap-2 justify-center">
                <Trophy className="w-5 h-5 text-neon-yellow" />
                <span className={`font-display font-bold text-lg ${winner === 1 ? 'neon-text-cyan' : 'neon-text-pink'}`}>
                  玩家 {winner} 获胜！
                </span>
                <Trophy className="w-5 h-5 text-neon-yellow" />
              </div>
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-cyan-500/10 border border-cyan-400/30 rounded-lg p-4 text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: '#22d3ee', boxShadow: '0 0 8px #22d3ee' }} />
              <span className="font-mono font-bold neon-text-cyan">玩家 1</span>
            </div>
            <div className="text-3xl font-display neon-text-cyan">
              {formatTime(p1Time)}
            </div>
            <div className="text-xs text-gray-500 mt-1">
              路径: {player1.path.length} 步
            </div>
            {winner === 1 && (
              <div className="mt-2 text-xs text-neon-yellow font-mono">🏆 胜利</div>
            )}
          </div>

          <div className="bg-pink-500/10 border border-pink-400/30 rounded-lg p-4 text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <div className="w-3 h-3 rounded-full" style={{ backgroundColor: '#ec4899', boxShadow: '0 0 8px #ec4899' }} />
              <span className="font-mono font-bold neon-text-pink">玩家 2</span>
            </div>
            <div className="text-3xl font-display neon-text-pink">
              {formatTime(p2Time)}
            </div>
            <div className="text-xs text-gray-500 mt-1">
              路径: {player2.path.length} 步
            </div>
            {winner === 2 && (
              <div className="mt-2 text-xs text-neon-yellow font-mono">🏆 胜利</div>
            )}
          </div>
        </div>

        <button
          onClick={handleRematch}
          className="btn-neon-green flex items-center justify-center gap-2 w-full"
        >
          <RotateCcw className="w-4 h-4" />
          <span>再来一局</span>
        </button>
      </div>

      <style>{`
        @keyframes bounce-in {
          0% { opacity: 0; transform: scale(0.5); }
          70% { opacity: 1; transform: scale(1.05); }
          100% { opacity: 1; transform: scale(1); }
        }
        .animate-bounce-in {
          animation: bounce-in 0.4s ease-out;
        }
      `}</style>
    </div>
  );
};
