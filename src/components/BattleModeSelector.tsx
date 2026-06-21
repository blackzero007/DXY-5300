import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, User, Swords } from 'lucide-react';
import { useGameStore } from '@/store/gameStore';
import { audioManager } from '@/utils/audioManager';

export const BattleModeSelector: React.FC = () => {
  const navigate = useNavigate();
  const { soundEnabled, setGameMode } = useGameStore();

  const playClick = () => {
    if (soundEnabled) audioManager.playClick();
  };

  const handleSelectMode = (mode: 'single' | 'battle') => {
    playClick();
    setGameMode(mode);
    if (mode === 'battle') {
      navigate('/battle');
    } else {
      navigate('/');
    }
  };

  return (
    <div className="glass-card p-6 neon-border-purple">
      <div className="text-sm text-gray-400 font-mono mb-4 flex items-center gap-2">
        <Swords className="w-5 h-5 text-neon-purple" />
        游戏模式
      </div>
      <div className="flex flex-col gap-3">
        <button
          onClick={() => handleSelectMode('single')}
          className="flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-300 bg-neon-cyan/10 border-2 border-neon-cyan/50 hover:bg-neon-cyan/20 hover:shadow-neon-cyan"
        >
          <User className="w-5 h-5 text-neon-cyan" />
          <div className="text-left">
            <div className="font-mono font-bold neon-text-cyan">单人模式</div>
            <div className="text-xs text-gray-500">独自挑战迷宫</div>
          </div>
        </button>
        <button
          onClick={() => handleSelectMode('battle')}
          className="flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-300 bg-neon-pink/10 border-2 border-neon-pink/50 hover:bg-neon-pink/20 hover:shadow-neon-pink"
        >
          <Users className="w-5 h-5 text-neon-pink" />
          <div className="text-left">
            <div className="font-mono font-bold neon-text-pink">双人对战</div>
            <div className="text-xs text-gray-500">同一设备多人竞速</div>
          </div>
        </button>
      </div>
    </div>
  );
};
