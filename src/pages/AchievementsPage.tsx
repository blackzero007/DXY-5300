import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Trophy, Lock, Filter } from 'lucide-react';
import { ACHIEVEMENT_LIST, RARITY_COLORS, RARITY_LABELS, CATEGORY_LABELS } from '@/utils/achievements';
import { getUnlockedAchievements } from '@/utils/storage';
import { Achievement, UnlockedAchievement, AchievementId } from '@/types';
import { getAchievementProgress } from '@/utils/achievementService';

type FilterType = 'all' | 'unlocked' | 'locked' | 'completion' | 'speed' | 'skill' | 'social';

export const AchievementsPage: React.FC = () => {
  const navigate = useNavigate();
  const [unlocked, setUnlocked] = useState<UnlockedAchievement[]>([]);
  const [filter, setFilter] = useState<FilterType>('all');

  useEffect(() => {
    setUnlocked(getUnlockedAchievements());
  }, []);

  const isUnlocked = (id: AchievementId): boolean => {
    return unlocked.some(a => a.id === id);
  };

  const getUnlockedAt = (id: AchievementId): number | null => {
    const achievement = unlocked.find(a => a.id === id);
    return achievement ? achievement.unlockedAt : null;
  };

  const filteredAchievements = ACHIEVEMENT_LIST.filter(achievement => {
    switch (filter) {
      case 'unlocked':
        return isUnlocked(achievement.id);
      case 'locked':
        return !isUnlocked(achievement.id);
      case 'completion':
      case 'speed':
      case 'skill':
      case 'social':
        return achievement.category === filter;
      default:
        return true;
    }
  });

  const unlockedCount = ACHIEVEMENT_LIST.filter(a => isUnlocked(a.id)).length;
  const totalCount = ACHIEVEMENT_LIST.length;
  const progress = totalCount > 0 ? (unlockedCount / totalCount) * 100 : 0;

  const formatDate = (timestamp: number): string => {
    return new Date(timestamp).toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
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
          <h1 className="text-3xl font-display neon-text-yellow mb-2">成就系统</h1>
          <p className="text-gray-400 font-mono text-sm">解锁成就，证明你的实力</p>
        </div>

        <div className="glass-card p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <Trophy className="w-8 h-8 text-neon-yellow" />
              <div>
                <h2 className="text-xl font-display text-white">总进度</h2>
                <p className="text-sm text-gray-400 font-mono">
                  已解锁 {unlockedCount} / {totalCount} 个成就
                </p>
              </div>
            </div>
            <div className="text-3xl font-display neon-text-yellow">
              {Math.round(progress)}%
            </div>
          </div>
          <div className="w-full h-3 bg-gray-700 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-neon-yellow to-neon-pink rounded-full transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <div className="glass-card p-2 mb-6 inline-flex flex-wrap gap-1">
          <button
            onClick={() => setFilter('all')}
            className={`
              flex items-center gap-2 px-4 py-2 rounded-lg font-mono text-sm transition-all duration-300
              ${filter === 'all'
                ? 'bg-neon-yellow/20 text-neon-yellow shadow-neon-yellow'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
              }
            `}
          >
            <Filter className="w-4 h-4" />
            全部
          </button>
          <button
            onClick={() => setFilter('unlocked')}
            className={`
              px-4 py-2 rounded-lg font-mono text-sm transition-all duration-300
              ${filter === 'unlocked'
                ? 'bg-neon-green/20 text-neon-green shadow-neon-green'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
              }
            `}
          >
            已解锁
          </button>
          <button
            onClick={() => setFilter('locked')}
            className={`
              px-4 py-2 rounded-lg font-mono text-sm transition-all duration-300
              ${filter === 'locked'
                ? 'bg-gray-500/20 text-gray-400'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
              }
            `}
          >
            未解锁
          </button>
          {(['completion', 'speed', 'skill', 'social'] as const).map((category) => (
            <button
              key={category}
              onClick={() => setFilter(category)}
              className={`
                px-4 py-2 rounded-lg font-mono text-sm transition-all duration-300
                ${filter === category
                  ? 'bg-neon-purple/20 text-neon-purple shadow-neon-purple'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
                }
              `}
            >
              {CATEGORY_LABELS[category]}
            </button>
          ))}
        </div>

        {filteredAchievements.length === 0 ? (
          <div className="text-center py-20">
            <Lock className="w-20 h-20 text-gray-600 mx-auto mb-4 opacity-30" />
            <p className="text-gray-500 font-mono text-lg">暂无成就</p>
            <p className="text-gray-600 mt-2">尝试不同的筛选条件</p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredAchievements.map((achievement) => (
              <AchievementCard
                key={achievement.id}
                achievement={achievement}
                unlocked={isUnlocked(achievement.id)}
                unlockedAt={getUnlockedAt(achievement.id)}
                formatDate={formatDate}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

interface AchievementCardProps {
  achievement: Achievement;
  unlocked: boolean;
  unlockedAt: number | null;
  formatDate: (timestamp: number) => string;
}

const AchievementCard: React.FC<AchievementCardProps> = ({
  achievement,
  unlocked,
  unlockedAt,
  formatDate,
}) => {
  const colors = RARITY_COLORS[achievement.rarity];
  const progress = getAchievementProgress(achievement.id);

  return (
    <div
      className={`
        glass-card border-2 p-5 transition-all duration-300
        ${unlocked
          ? `${colors.border} ${colors.bg} ${colors.glow ? `shadow-lg ${colors.glow}` : ''}`
          : 'border-gray-700 bg-gray-800/50 opacity-60'
        }
        hover:scale-[1.02]
      `}
    >
      <div className="flex items-start gap-4">
        <div className={`text-5xl flex-shrink-0 ${unlocked ? '' : 'grayscale'}`}>
          {achievement.icon}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-1">
            <span className={`text-xs font-mono uppercase tracking-wider ${colors.text}`}>
              {RARITY_LABELS[achievement.rarity]}
            </span>
            {unlocked ? (
              <Trophy className="w-4 h-4 text-neon-green" />
            ) : (
              <Lock className="w-4 h-4 text-gray-500" />
            )}
          </div>
          <h3 className={`text-lg font-display ${unlocked ? colors.text : 'text-gray-400'} mb-1`}>
            {achievement.name}
          </h3>
          <p className="text-sm text-gray-400 mb-3">
            {achievement.description}
          </p>
          
          {!unlocked && progress && (
            <div className="mb-3">
              <div className="flex justify-between text-xs text-gray-500 mb-1">
                <span>进度</span>
                <span>{progress.current} / {progress.target}</span>
              </div>
              <div className="w-full h-2 bg-gray-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-neon-cyan/50 rounded-full transition-all duration-500"
                  style={{ width: `${(progress.current / progress.target) * 100}%` }}
                />
              </div>
            </div>
          )}

          {unlocked && unlockedAt && (
            <p className="text-xs text-gray-500 font-mono">
              解锁于: {formatDate(unlockedAt)}
            </p>
          )}

          <div className="flex gap-2 mt-2">
            <span className="text-xs px-2 py-1 rounded bg-white/10 text-gray-400">
              {CATEGORY_LABELS[achievement.category]}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
