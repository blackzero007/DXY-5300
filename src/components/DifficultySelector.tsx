import React from 'react';
import { useGameStore } from '@/store/gameStore';
import { Difficulty, DIFFICULTY_CONFIG } from '@/types';
import { Zap, Target, Flame } from 'lucide-react';
import { audioManager } from '@/utils/audioManager';

const difficultyIcons: Record<Difficulty, React.ReactNode> = {
  easy: <Zap className="w-5 h-5" />,
  medium: <Target className="w-5 h-5" />,
  hard: <Flame className="w-5 h-5" />,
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
};

export const DifficultySelector: React.FC = () => {
  const { difficulty, setDifficulty, gameStatus, soundEnabled } = useGameStore();

  const difficulties: Difficulty[] = ['easy', 'medium', 'hard'];

  const handleDifficultyChange = (newDifficulty: Difficulty) => {
    if (gameStatus !== 'playing') {
      if (soundEnabled) {
        audioManager.playClick();
      }
      setDifficulty(newDifficulty);
    }
  };

  return (
    <div className="glass-card p-4 neon-border-purple">
      <div className="text-sm text-gray-400 font-mono mb-3">难度选择</div>
      <div className="flex flex-col gap-2">
        {difficulties.map((d) => {
          const isActive = difficulty === d;
          const styles = difficultyStyles[d];
          const config = DIFFICULTY_CONFIG[d];

          return (
            <button
              key={d}
              onClick={() => handleDifficultyChange(d)}
              disabled={gameStatus === 'playing'}
              className={`
                flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-300
                ${isActive 
                  ? `${styles.activeBg} border-2 ${styles.activeBorder} ${styles.activeShadow}`
                  : 'bg-transparent border-2 border-transparent hover:bg-white/5'
                }
                ${gameStatus === 'playing' ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
              `}
            >
              <span className={isActive ? styles.iconColor : 'text-gray-400'}>
                {difficultyIcons[d]}
              </span>
              <div className="text-left">
                <div className={`font-mono font-bold ${isActive ? styles.activeNeonText : 'text-gray-300'}`}>
                  {config.label}
                </div>
                <div className="text-xs text-gray-500">
                  {config.width} × {config.height}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
