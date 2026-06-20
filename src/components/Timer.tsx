import React from 'react';
import { useGameStore } from '@/store/gameStore';
import { formatTime } from '@/utils/dateUtils';
import { Clock } from 'lucide-react';

export const Timer: React.FC = () => {
  const { elapsedTime, gameStatus, bestRecord } = useGameStore();

  return (
    <div className="glass-card p-4 neon-border-cyan">
      <div className="flex items-center gap-3 mb-3">
        <Clock className="w-5 h-5 text-neon-cyan" />
        <span className="text-sm text-gray-400 font-mono">当前用时</span>
      </div>
      <div className="text-4xl font-display neon-text-cyan tracking-wider">
        {formatTime(elapsedTime)}
      </div>
      
      {bestRecord && gameStatus !== 'replaying' && (
        <div className="mt-4 pt-4 border-t border-white/10">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs text-gray-500 font-mono">最佳记录</span>
          </div>
          <div className="text-xl font-mono neon-text-purple">
            {formatTime(bestRecord.time)}
          </div>
          <div className="text-xs text-gray-500 mt-1">
            由 {bestRecord.playerName} 创造
          </div>
        </div>
      )}

      {gameStatus === 'completed' && (
        <div className="mt-4 pt-4 border-t border-neon-pink/30">
          <div className="text-center">
            <div className="text-sm text-neon-pink mb-1">🎉 完成！</div>
            <div className="text-2xl font-display neon-text-pink">
              {formatTime(elapsedTime)}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
