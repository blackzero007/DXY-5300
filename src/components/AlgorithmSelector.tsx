import React from 'react';
import { useGameStore } from '@/store/gameStore';
import { Algorithm } from '@/types';
import { TreeDeciduous, Shuffle, GitBranch, Waypoints } from 'lucide-react';
import { audioManager } from '@/utils/audioManager';

const algorithmOptions: { value: Algorithm; label: string; icon: React.ReactNode; desc: string }[] = [
  { value: 'prim', label: 'Prim', icon: <TreeDeciduous className="w-4 h-4" />, desc: '均匀分支' },
  { value: 'dfs', label: 'DFS', icon: <Shuffle className="w-4 h-4" />, desc: '长径曲折' },
  { value: 'kruskal', label: 'Kruskal', icon: <GitBranch className="w-4 h-4" />, desc: '随机迷宫' },
  { value: 'wilson', label: 'Wilson', icon: <Waypoints className="w-4 h-4" />, desc: '均匀生成' },
];

export const AlgorithmSelector: React.FC = () => {
  const { algorithm, setAlgorithm, gameStatus, soundEnabled, gamePlayMode } = useGameStore();

  const handleAlgorithmChange = (newAlgorithm: Algorithm) => {
    if (gameStatus === 'playing' || gameStatus === 'paused') return;
    if (gamePlayMode !== 'standard') return;
    if (soundEnabled) {
      audioManager.playClick();
    }
    setAlgorithm(newAlgorithm);
  };

  const disabled = gameStatus === 'playing' || gameStatus === 'paused' || gamePlayMode !== 'standard';

  return (
    <div className="glass-card p-4 neon-border-purple">
      <div className="text-sm text-gray-400 font-mono mb-3">生成算法</div>
      <div className="grid grid-cols-2 gap-2">
        {algorithmOptions.map((opt) => {
          const isActive = algorithm === opt.value && gamePlayMode === 'standard';
          return (
            <button
              key={opt.value}
              onClick={() => handleAlgorithmChange(opt.value)}
              disabled={disabled}
              className={`
                flex flex-col items-center gap-1 px-3 py-2 rounded-lg transition-all duration-200
                ${isActive
                  ? 'bg-neon-cyan/20 border-2 border-neon-cyan text-neon-cyan'
                  : 'bg-transparent border-2 border-neon-purple/30 text-gray-400 hover:border-neon-purple/60'
                }
                ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
              `}
            >
              <div className="flex items-center gap-1.5">
                {opt.icon}
                <span className="font-mono text-xs font-bold">{opt.label}</span>
              </div>
              <span className="text-[10px] opacity-70">{opt.desc}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
