import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { HistoryCard } from '@/components/HistoryCard';
import { GameRecord, Difficulty, DIFFICULTY_CONFIG } from '@/types';
import { getGameRecords } from '@/utils/storage';
import { History, Filter, ArrowLeft } from 'lucide-react';
import { useGameStore } from '@/store/gameStore';

export const HistoryPage: React.FC = () => {
  const navigate = useNavigate();
  const { generateNewMaze, setDifficulty, setPendingRechallengeRecord } = useGameStore();
  const [records, setRecords] = useState<GameRecord[]>([]);
  const [filterDifficulty, setFilterDifficulty] = useState<Difficulty | 'all'>('all');

  useEffect(() => {
    const data = getGameRecords().sort((a, b) => b.createdAt - a.createdAt);
    setRecords(data);
  }, []);

  const filteredRecords = filterDifficulty === 'all'
    ? records
    : records.filter(r => r.difficulty === filterDifficulty);

  const handleReplay = (record: GameRecord) => {
    setDifficulty(record.difficulty, true);
    generateNewMaze();
    navigate('/');
  };

  const handleRechallenge = (record: GameRecord) => {
    setPendingRechallengeRecord(record);
    navigate('/');
  };

  return (
    <div className="w-full h-full pt-16 p-8 overflow-auto">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-gray-400 hover:text-neon-cyan transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="font-mono">返回游戏</span>
          </button>
        </div>

        <div className="text-center mb-8">
          <h1 className="text-3xl font-display neon-text-purple mb-2">历史记录</h1>
          <p className="text-gray-400 font-mono text-sm">查看你的所有挑战记录</p>
        </div>

        <div className="glass-card p-2 mb-6 inline-flex gap-1">
          <button
            onClick={() => setFilterDifficulty('all')}
            className={`
              flex items-center gap-2 px-4 py-2 rounded-lg font-mono text-sm transition-all duration-300
              ${filterDifficulty === 'all'
                ? 'bg-neon-purple/20 text-neon-purple shadow-neon-purple'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
              }
            `}
          >
            <Filter className="w-4 h-4" />
            全部
          </button>
          {(['easy', 'medium', 'hard'] as Difficulty[]).map((d) => (
            <button
              key={d}
              onClick={() => setFilterDifficulty(d)}
              className={`
                px-4 py-2 rounded-lg font-mono text-sm transition-all duration-300
                ${filterDifficulty === d
                  ? 'bg-neon-purple/20 text-neon-purple shadow-neon-purple'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
                }
              `}
            >
              {DIFFICULTY_CONFIG[d].label}
            </button>
          ))}
        </div>

        {filteredRecords.length === 0 ? (
          <div className="text-center py-20">
            <History className="w-20 h-20 text-gray-600 mx-auto mb-4 opacity-30" />
            <p className="text-gray-500 font-mono text-lg">暂无历史记录</p>
            <p className="text-gray-600 mt-2">开始你的第一次迷宫挑战吧！</p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {filteredRecords.map((record) => (
              <HistoryCard
                key={record.id}
                record={record}
                onReplay={handleReplay}
                onRechallenge={handleRechallenge}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
