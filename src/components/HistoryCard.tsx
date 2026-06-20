import React, { useState } from 'react';
import { GameRecord, Difficulty, DIFFICULTY_CONFIG } from '@/types';
import { formatTime } from '@/utils/dateUtils';
import { Play, Clock, Calendar, Target, Eye } from 'lucide-react';

interface HistoryCardProps {
  record: GameRecord;
  onReplay: (record: GameRecord) => void;
}

const difficultyStyles: Record<Difficulty, { iconColor: string; textColor: string }> = {
  easy: { iconColor: 'text-neon-green', textColor: 'text-neon-green' },
  medium: { iconColor: 'text-neon-cyan', textColor: 'text-neon-cyan' },
  hard: { iconColor: 'text-neon-pink', textColor: 'text-neon-pink' },
};

export const HistoryCard: React.FC<HistoryCardProps> = ({ record, onReplay }) => {
  const [isHovered, setIsHovered] = useState(false);

  const styles = difficultyStyles[record.difficulty];

  return (
    <div
      className={`
        glass-card p-5 transition-all duration-300 cursor-pointer
        hover:scale-[1.02] hover:shadow-neon-cyan/20
        ${isHovered ? 'border-neon-cyan/50' : 'border-white/10'}
      `}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="flex items-start justify-between mb-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Calendar className="w-4 h-4 text-gray-400" />
            <span className="text-sm text-gray-400 font-mono">{record.date}</span>
          </div>
          <div className="flex items-center gap-2">
            <Target className={`w-4 h-4 ${styles.iconColor}`} />
            <span className={`font-mono ${styles.textColor}`}>
              {DIFFICULTY_CONFIG[record.difficulty].label}
            </span>
            <span className="text-xs text-gray-500">
              {DIFFICULTY_CONFIG[record.difficulty].width}×{DIFFICULTY_CONFIG[record.difficulty].height}
            </span>
          </div>
        </div>
        <div className="text-right">
          <div className="flex items-center gap-1 text-gray-400 text-sm">
            <Clock className="w-3 h-3" />
            <span className="font-mono neon-text-cyan text-2xl font-display">
              {formatTime(record.time)}
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="text-sm text-gray-500 font-mono">
          路径长度: {record.path.length} 步
        </div>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onReplay(record);
          }}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-neon-cyan/10 text-neon-cyan hover:bg-neon-cyan/20 transition-all duration-300 hover:shadow-neon-cyan"
        >
          <Eye className="w-4 h-4" />
          <span className="font-mono text-sm">回放路径</span>
        </button>
      </div>
    </div>
  );
};
