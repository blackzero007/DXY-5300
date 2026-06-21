import React from 'react';
import { useGameStore } from '@/store/gameStore';
import { isCheckedInToday } from '@/utils/storage';
import { Flame, CheckCircle2 } from 'lucide-react';

export const StreakBanner: React.FC = () => {
  const { checkInData } = useGameStore();
  const checkedIn = isCheckedInToday();
  const streak = checkInData.streak;

  return (
    <div className="glass-card px-4 py-2 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <Flame
          className={`w-6 h-6 transition-colors duration-300 ${
            streak >= 7
              ? 'text-neon-pink'
              : streak >= 3
              ? 'text-neon-yellow'
              : 'text-neon-cyan'
          }`}
          style={
            streak > 0
              ? {
                  filter: `drop-shadow(0 0 6px ${
                    streak >= 7
                      ? '#ec4899'
                      : streak >= 3
                      ? '#fbbf24'
                      : '#22d3ee'
                  })`,
                }
              : undefined
          }
        />
        <div className="flex flex-col">
          <span className="text-xs text-gray-400 font-mono">连续签到</span>
          <span
            className={`text-lg font-display tracking-wider ${
              streak >= 7
                ? 'neon-text-pink'
                : streak >= 3
                ? 'neon-text-yellow'
                : 'neon-text-cyan'
            }`}
          >
            {streak} 天
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {checkedIn ? (
          <>
            <CheckCircle2 className="w-5 h-5 text-neon-green" />
            <span className="text-sm font-mono text-neon-green">今日已签到</span>
          </>
        ) : (
          <span className="text-sm font-mono text-gray-500">今日未签到</span>
        )}
      </div>
    </div>
  );
};
