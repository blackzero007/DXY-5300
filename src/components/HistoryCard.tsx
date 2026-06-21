import React, { useState, useMemo } from 'react';
import { GameRecord, Difficulty, DIFFICULTY_CONFIG, CustomMazeRecord } from '@/types';
import { formatTime } from '@/utils/dateUtils';
import { Clock, Calendar, Target, Eye, RotateCcw } from 'lucide-react';
import { getCustomMazeRecords, getMazeDataForRecord } from '@/utils/storage';
import { MazeThumbnail } from './MazeThumbnail';

interface HistoryCardProps {
  record: GameRecord;
  onReplay: (record: GameRecord) => void;
  onRechallenge: (record: GameRecord) => void;
}

const difficultyStyles: Record<Difficulty, { iconColor: string; textColor: string }> = {
  easy: { iconColor: 'text-neon-green', textColor: 'text-neon-green' },
  medium: { iconColor: 'text-neon-cyan', textColor: 'text-neon-cyan' },
  hard: { iconColor: 'text-neon-pink', textColor: 'text-neon-pink' },
  custom: { iconColor: 'text-neon-yellow', textColor: 'text-neon-yellow' },
};

export const HistoryCard: React.FC<HistoryCardProps> = ({ record, onReplay, onRechallenge }) => {
  const [isHovered, setIsHovered] = useState(false);

  const styles = difficultyStyles[record.difficulty];

  const customRecord = useMemo<CustomMazeRecord | undefined>(() => {
    if (record.difficulty !== 'custom') return undefined;
    const customRecords = getCustomMazeRecords();
    return customRecords.find(cr => cr.time === record.time && cr.pathLength === record.path.length);
  }, [record]);

  const mazeData = useMemo(() => getMazeDataForRecord(record), [record]);

  const sizeLabel = record.difficulty === 'custom'
    ? customRecord
      ? `${customRecord.size.width}×${customRecord.size.height}`
      : '自定义'
    : `${DIFFICULTY_CONFIG[record.difficulty].width}×${DIFFICULTY_CONFIG[record.difficulty].height}`;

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
      <div className="flex items-start gap-4">
        {mazeData && (
          <div className="relative flex-shrink-0">
            <MazeThumbnail
              cells={mazeData.cells}
              path={record.path}
              start={mazeData.start}
              end={mazeData.end}
              size={80}
            />
            {isHovered && (
              <div className="absolute left-full ml-3 top-0 z-50 pointer-events-none">
                <div className="p-2 rounded-xl bg-dark-900/95 backdrop-blur-md border border-neon-cyan/30 shadow-2xl">
                  <MazeThumbnail
                    cells={mazeData.cells}
                    path={record.path}
                    start={mazeData.start}
                    end={mazeData.end}
                    size={200}
                  />
                  <div className="text-center mt-2 text-xs text-gray-400 font-mono">
                    {sizeLabel} · {record.path.length} 步
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
        <div className="flex-1 min-w-0">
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
                  {record.difficulty === 'custom' && customRecord && (
                    <span className="text-xs ml-1 opacity-70">({customRecord.config.algorithm.toUpperCase()})</span>
                  )}
                </span>
                <span className="text-xs text-gray-500">
                  {sizeLabel}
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
            <div className="flex gap-2">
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
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onRechallenge(record);
                }}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-neon-purple/10 text-neon-purple hover:bg-neon-purple/20 transition-all duration-300 hover:shadow-neon-purple"
              >
                <RotateCcw className="w-4 h-4" />
                <span className="font-mono text-sm">再次挑战</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
