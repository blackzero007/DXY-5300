import React from 'react';
import { useGameStore } from '@/store/gameStore';
import { formatTime } from '@/utils/dateUtils';
import { Clock } from 'lucide-react';

export const BattleTimer: React.FC = () => {
  const { player1, player2, gameStatus } = useGameStore();

  return (
    <div className="glass-card p-4 neon-border-cyan">
      <div className="flex items-center gap-3 mb-3">
        <Clock className="w-5 h-5 text-neon-cyan" />
        <span className="text-sm text-gray-400 font-mono">对战计时</span>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="bg-cyan-500/10 border border-cyan-400/20 rounded-lg p-3 text-center">
          <div className="flex items-center justify-center gap-1.5 mb-1">
            <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: '#22d3ee', boxShadow: '0 0 6px #22d3ee' }} />
            <span className="text-xs text-cyan-300 font-mono">P1</span>
          </div>
          <div className="text-2xl font-display neon-text-cyan">
            {formatTime(player1.elapsedTime)}
          </div>
          {player1.finished && (
            <div className="text-xs text-neon-green mt-1">✓ 完成</div>
          )}
        </div>

        <div className="bg-pink-500/10 border border-pink-400/20 rounded-lg p-3 text-center">
          <div className="flex items-center justify-center gap-1.5 mb-1">
            <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: '#ec4899', boxShadow: '0 0 6px #ec4899' }} />
            <span className="text-xs text-pink-300 font-mono">P2</span>
          </div>
          <div className="text-2xl font-display neon-text-pink">
            {formatTime(player2.elapsedTime)}
          </div>
          {player2.finished && (
            <div className="text-xs text-neon-green mt-1">✓ 完成</div>
          )}
        </div>
      </div>

      {gameStatus === 'idle' && (
        <div className="text-center text-sm text-gray-400 mt-3">
          双方从起点开始绘制路径
        </div>
      )}
      {gameStatus === 'playing' && (
        <div className="text-center text-sm text-neon-green animate-pulse-neon mt-3">
          对战进行中...
        </div>
      )}
    </div>
  );
};
