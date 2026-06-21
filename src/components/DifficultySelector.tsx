import React from 'react';
import { useGameStore } from '@/store/gameStore';
import { Difficulty, DIFFICULTY_CONFIG } from '@/types';
import { Zap, Target, Flame, Wrench, Lock } from 'lucide-react';
import { audioManager } from '@/utils/audioManager';

interface DifficultySelectorProps {
  onSelectCustom?: () => void;
}

const difficultyIcons: Record<Difficulty, React.ReactNode> = {
  easy: <Zap className="w-5 h-5" />,
  medium: <Target className="w-5 h-5" />,
  hard: <Flame className="w-5 h-5" />,
  custom: <Wrench className="w-5 h-5" />,
};

const difficultyStyles: Record<Difficulty, {
  activeBg: string;
  activeBorder: string;
  activeShadow: string;
  activeText: string;
  activeNeonText: string;
  iconColor: string;
}> = {
  easy: {
    activeBg: 'bg-neon-green/20',
    activeBorder: 'border-neon-green',
    activeShadow: 'shadow-neon-green',
    activeText: 'text-neon-green',
    activeNeonText: 'neon-text-green',
    iconColor: 'text-neon-green',
  },
  medium: {
    activeBg: 'bg-neon-cyan/20',
    activeBorder: 'border-neon-cyan',
    activeShadow: 'shadow-neon-cyan',
    activeText: 'text-neon-cyan',
    activeNeonText: 'neon-text-cyan',
    iconColor: 'text-neon-cyan',
  },
  hard: {
    activeBg: 'bg-neon-pink/20',
    activeBorder: 'border-neon-pink',
    activeShadow: 'shadow-neon-pink',
    activeText: 'text-neon-pink',
    activeNeonText: 'neon-text-pink',
    iconColor: 'text-neon-pink',
  },
  custom: {
    activeBg: 'bg-neon-yellow/20',
    activeBorder: 'border-neon-yellow',
    activeShadow: 'shadow-neon-yellow',
    activeText: 'text-neon-yellow',
    activeNeonText: 'neon-text-yellow',
    iconColor: 'text-neon-yellow',
  },
};

export const DifficultySelector: React.FC<DifficultySelectorProps> = ({ onSelectCustom }) => {
  const { difficulty, setDifficulty, gameStatus, soundEnabled, gamePlayMode, customMazeConfig, isDifficultyUnlocked, difficultyCompletionCount } = useGameStore();

  const difficulties: Difficulty[] = ['easy', 'medium', 'hard'];

  const getUnlockHint = (d: Difficulty): string | null => {
    if (d === 'easy') return null;
    if (d === 'medium') {
      const remaining = 3 - difficultyCompletionCount.easy;
      if (remaining > 0) {
        return `完成简单难度 ${Math.min(difficultyCompletionCount.easy, 3)}/3 次迷宫解锁`;
      }
      return null;
    }
    if (d === 'hard') {
      const remaining = 3 - difficultyCompletionCount.medium;
      if (remaining > 0) {
        return `完成中等难度 ${Math.min(difficultyCompletionCount.medium, 3)}/3 次迷宫解锁`;
      }
      return null;
    }
    return null;
  };

  const handleDifficultyChange = (newDifficulty: Difficulty) => {
    if (gameStatus === 'playing' || gameStatus === 'paused') return;
    if (!isDifficultyUnlocked(newDifficulty)) return;
    if (soundEnabled) {
      audioManager.playClick();
    }
    setDifficulty(newDifficulty);
  };

  const handleCustomClick = () => {
    if (gameStatus === 'playing' || gameStatus === 'paused') return;
    if (soundEnabled) {
      audioManager.playClick();
    }
    onSelectCustom?.();
  };

  const isCustomActive = gamePlayMode === 'custom' || difficulty === 'custom';

  return (
    <div className="glass-card p-4 neon-border-purple">
      <div className="text-sm text-gray-400 font-mono mb-3">难度选择</div>
      <div className="flex flex-col gap-2">
        {difficulties.map((d) => {
          const isActive = difficulty === d && gamePlayMode === 'standard';
          const styles = difficultyStyles[d];
          const config = DIFFICULTY_CONFIG[d];
          const unlocked = isDifficultyUnlocked(d);
          const hint = getUnlockHint(d);
          const isDisabled = gameStatus === 'playing' || gameStatus === 'paused' || !unlocked;

          return (
            <button
              key={d}
              onClick={() => handleDifficultyChange(d)}
              disabled={isDisabled}
              className={`
                flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-300
                ${isActive 
                  ? `${styles.activeBg} border-2 ${styles.activeBorder} ${styles.activeShadow}`
                  : unlocked
                    ? 'bg-transparent border-2 border-transparent hover:bg-white/5'
                    : 'bg-gray-800/30 border-2 border-gray-700/50'
                }
                ${isDisabled ? 'cursor-not-allowed' : 'cursor-pointer'}
                ${!unlocked ? 'opacity-60' : ''}
              `}
            >
              <span className={unlocked ? (isActive ? styles.iconColor : 'text-gray-400') : 'text-gray-500'}>
                {unlocked ? difficultyIcons[d] : <Lock className="w-5 h-5" />}
              </span>
              <div className="text-left flex-1">
                <div className={`font-mono font-bold ${unlocked ? (isActive ? styles.activeNeonText : 'text-gray-300') : 'text-gray-500'}`}>
                  {config.label}
                </div>
                <div className={`text-xs ${unlocked ? 'text-gray-500' : 'text-gray-600'}`}>
                  {config.width} × {config.height}
                </div>
                {!unlocked && hint && (
                  <div className="text-xs text-gray-500 mt-1 font-mono">
                    {hint}
                  </div>
                )}
              </div>
            </button>
          );
        })}

        <button
          onClick={handleCustomClick}
          disabled={gameStatus === 'playing' || gameStatus === 'paused'}
          className={`
            flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-300
            ${isCustomActive 
              ? `${difficultyStyles.custom.activeBg} border-2 ${difficultyStyles.custom.activeBorder} ${difficultyStyles.custom.activeShadow}`
              : 'bg-transparent border-2 border-transparent hover:bg-white/5 hover:border-neon-yellow/30'
            }
            ${gameStatus === 'playing' || gameStatus === 'paused' ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
          `}
        >
          <span className={isCustomActive ? difficultyStyles.custom.iconColor : 'text-gray-400'}>
            {difficultyIcons.custom}
          </span>
          <div className="text-left">
            <div className={`font-mono font-bold ${isCustomActive ? difficultyStyles.custom.activeNeonText : 'text-gray-300'}`}>
              自定义模式
            </div>
            <div className="text-xs text-gray-500">
              {customMazeConfig
                ? `${customMazeConfig.width} × ${customMazeConfig.height} · ${customMazeConfig.algorithm.toUpperCase()}`
                : '自由配置参数'}
            </div>
          </div>
        </button>
      </div>
    </div>
  );
};
