import React, { useState } from 'react';
import { useGameStore } from '@/store/gameStore';
import { Algorithm, CornerPosition, CustomMazeConfig } from '@/types';
import { Wrench, ArrowUpRight, ArrowDownRight, ArrowUpLeft, ArrowDownLeft, Shuffle, TreeDeciduous, GitBranch, Waypoints } from 'lucide-react';
import { audioManager } from '@/utils/audioManager';

interface CustomMazeFormProps {
  onCancel?: () => void;
}

const cornerOptions: { value: CornerPosition; label: string; icon: React.ReactNode }[] = [
  { value: 'top-left', label: '左上角', icon: <ArrowUpLeft className="w-4 h-4" /> },
  { value: 'top-right', label: '右上角', icon: <ArrowUpRight className="w-4 h-4" /> },
  { value: 'bottom-left', label: '左下角', icon: <ArrowDownLeft className="w-4 h-4" /> },
  { value: 'bottom-right', label: '右下角', icon: <ArrowDownRight className="w-4 h-4" /> },
];

const algorithmOptions: { value: Algorithm; label: string; icon: React.ReactNode; desc: string }[] = [
  { value: 'prim', label: 'Prim算法', icon: <TreeDeciduous className="w-4 h-4" />, desc: '最短路径更均匀' },
  { value: 'dfs', label: 'DFS算法', icon: <Shuffle className="w-4 h-4" />, desc: '分支更长更曲折' },
  { value: 'kruskal', label: 'Kruskal算法', icon: <GitBranch className="w-4 h-4" />, desc: '完全随机迷宫' },
  { value: 'wilson', label: 'Wilson算法', icon: <Waypoints className="w-4 h-4" />, desc: '均匀无偏生成' },
];

export const CustomMazeForm: React.FC<CustomMazeFormProps> = ({ onCancel }) => {
  const { generateNewCustomMaze, gameStatus, soundEnabled, setGamePlayMode } = useGameStore();
  const [width, setWidth] = useState(15);
  const [height, setHeight] = useState(15);
  const [algorithm, setAlgorithm] = useState<Algorithm>('prim');
  const [startCorner, setStartCorner] = useState<CornerPosition>('top-left');
  const [endCorner, setEndCorner] = useState<CornerPosition>('bottom-right');
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const validate = (): boolean => {
    const newErrors: { [key: string]: string } = {};
    if (width < 5 || width > 50) newErrors.width = '宽度范围为 5-50';
    if (height < 5 || height > 50) newErrors.height = '高度范围为 5-50';
    if (startCorner === endCorner) newErrors.positions = '起点和终点不能相同';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleGenerate = () => {
    if (!validate()) return;
    if (gameStatus === 'playing') return;

    if (soundEnabled) {
      audioManager.playClick();
    }

    const config: CustomMazeConfig = {
      width: Math.floor(width),
      height: Math.floor(height),
      algorithm,
      startCorner,
      endCorner,
    };
    generateNewCustomMaze(config);
  };

  const handleBackToStandard = () => {
    if (soundEnabled) {
      audioManager.playClick();
    }
    setGamePlayMode('standard');
    onCancel?.();
  };

  const disabled = gameStatus === 'playing';

  return (
    <div className="glass-card p-4 neon-border-yellow">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Wrench className="w-5 h-5 text-neon-yellow" />
          <div className="text-sm text-neon-yellow font-mono font-bold neon-text-yellow">
            自定义迷宫
          </div>
        </div>
        <button
          onClick={handleBackToStandard}
          disabled={disabled}
          className="text-xs text-gray-400 hover:text-neon-purple transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          返回标准
        </button>
      </div>

      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-gray-400 font-mono mb-1">
              宽度 (5-50)
            </label>
            <input
              type="number"
              min={5}
              max={50}
              value={width}
              onChange={(e) => setWidth(Number(e.target.value))}
              disabled={disabled}
              className={`
                w-full px-3 py-2 bg-black/40 border-2 rounded-lg
                font-mono text-sm text-white
                focus:outline-none transition-all duration-200
                ${errors.width
                  ? 'border-neon-pink focus:border-neon-pink'
                  : 'border-neon-purple/30 focus:border-neon-yellow'
                }
                disabled:opacity-50 disabled:cursor-not-allowed
              `}
            />
            {errors.width && (
              <div className="text-xs text-neon-pink mt-1">{errors.width}</div>
            )}
          </div>
          <div>
            <label className="block text-xs text-gray-400 font-mono mb-1">
              高度 (5-50)
            </label>
            <input
              type="number"
              min={5}
              max={50}
              value={height}
              onChange={(e) => setHeight(Number(e.target.value))}
              disabled={disabled}
              className={`
                w-full px-3 py-2 bg-black/40 border-2 rounded-lg
                font-mono text-sm text-white
                focus:outline-none transition-all duration-200
                ${errors.height
                  ? 'border-neon-pink focus:border-neon-pink'
                  : 'border-neon-purple/30 focus:border-neon-yellow'
                }
                disabled:opacity-50 disabled:cursor-not-allowed
              `}
            />
            {errors.height && (
              <div className="text-xs text-neon-pink mt-1">{errors.height}</div>
            )}
          </div>
        </div>

        <div>
          <label className="block text-xs text-gray-400 font-mono mb-2">
            生成算法
          </label>
          <div className="grid grid-cols-2 gap-2">
            {algorithmOptions.map((opt) => {
              const isActive = algorithm === opt.value;
              return (
                <button
                  key={opt.value}
                  onClick={() => !disabled && setAlgorithm(opt.value)}
                  disabled={disabled}
                  className={`
                    flex flex-col items-center gap-1 px-3 py-2 rounded-lg transition-all duration-200
                    ${isActive
                      ? 'bg-neon-yellow/20 border-2 border-neon-yellow text-neon-yellow'
                      : 'bg-transparent border-2 border-neon-purple/30 text-gray-400 hover:border-neon-purple/60'
                    }
                    disabled:opacity-50 disabled:cursor-not-allowed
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

        <div>
          <label className="block text-xs text-gray-400 font-mono mb-2">
            起点位置
          </label>
          <div className="grid grid-cols-4 gap-2">
            {cornerOptions.map((opt) => {
              const isActive = startCorner === opt.value;
              return (
                <button
                  key={opt.value}
                  onClick={() => !disabled && setStartCorner(opt.value)}
                  disabled={disabled}
                  className={`
                    flex flex-col items-center gap-1 px-2 py-2 rounded-lg transition-all duration-200
                    ${isActive
                      ? 'bg-neon-green/20 border-2 border-neon-green text-neon-green'
                      : 'bg-transparent border-2 border-neon-purple/30 text-gray-400 hover:border-neon-green/60'
                    }
                    disabled:opacity-50 disabled:cursor-not-allowed
                  `}
                >
                  {opt.icon}
                  <span className="text-[10px] font-mono">{opt.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="block text-xs text-gray-400 font-mono mb-2">
            终点位置
          </label>
          <div className="grid grid-cols-4 gap-2">
            {cornerOptions.map((opt) => {
              const isActive = endCorner === opt.value;
              return (
                <button
                  key={opt.value}
                  onClick={() => !disabled && setEndCorner(opt.value)}
                  disabled={disabled}
                  className={`
                    flex flex-col items-center gap-1 px-2 py-2 rounded-lg transition-all duration-200
                    ${isActive
                      ? 'bg-neon-pink/20 border-2 border-neon-pink text-neon-pink'
                      : 'bg-transparent border-2 border-neon-purple/30 text-gray-400 hover:border-neon-pink/60'
                    }
                    disabled:opacity-50 disabled:cursor-not-allowed
                  `}
                >
                  {opt.icon}
                  <span className="text-[10px] font-mono">{opt.label}</span>
                </button>
              );
            })}
          </div>
          {errors.positions && (
            <div className="text-xs text-neon-pink mt-1">{errors.positions}</div>
          )}
        </div>

        <button
          onClick={handleGenerate}
          disabled={disabled}
          className={`
            w-full py-3 rounded-lg font-mono font-bold
            transition-all duration-200
            ${disabled
              ? 'bg-gray-700 text-gray-500 cursor-not-allowed'
              : 'bg-gradient-to-r from-neon-yellow to-neon-green text-black hover:shadow-lg hover:shadow-neon-yellow/50 active:scale-[0.98]'
            }
          `}
        >
          {disabled ? '游戏进行中...' : '生成迷宫'}
        </button>
      </div>
    </div>
  );
};
