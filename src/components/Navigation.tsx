import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Trophy, History, Hexagon, Award, Swords } from 'lucide-react';
import { useGameStore } from '@/store/gameStore';
import { audioManager } from '@/utils/audioManager';

export const Navigation: React.FC = () => {
  const location = useLocation();
  const { soundEnabled } = useGameStore();

  const navItems = [
    { path: '/', label: '游戏', icon: <Home className="w-5 h-5" /> },
    { path: '/battle', label: '对战', icon: <Swords className="w-5 h-5" /> },
    { path: '/leaderboard', label: '排行榜', icon: <Trophy className="w-5 h-5" /> },
    { path: '/achievements', label: '成就', icon: <Award className="w-5 h-5" /> },
    { path: '/history', label: '历史记录', icon: <History className="w-5 h-5" /> },
  ];

  const playClick = () => {
    if (soundEnabled) {
      audioManager.playClick();
    }
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 backdrop-blur-md bg-dark-900/80 border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="relative">
              <Hexagon className="w-10 h-10 text-neon-cyan animate-pulse-neon" />
              <Hexagon className="w-10 h-10 text-neon-purple absolute top-0 left-0 animate-spin" style={{ animationDuration: '10s', opacity: 0.5 }} />
            </div>
            <div>
              <h1 className="font-display text-lg neon-text-cyan group-hover:neon-text-purple transition-colors">
                迷宫探险
              </h1>
              <p className="text-xs text-gray-500 font-mono">DAILY MAZE</p>
            </div>
          </Link>

          <div className="flex items-center gap-2">
            {navItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={playClick}
                  className={`
                    flex items-center gap-2 px-4 py-2 rounded-lg font-mono text-sm transition-all duration-300
                    ${isActive
                      ? 'bg-neon-cyan/20 text-neon-cyan shadow-neon-cyan/30'
                      : 'text-gray-400 hover:text-white hover:bg-white/5'
                    }
                  `}
                >
                  {item.icon}
                  <span className="hidden sm:inline">{item.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </nav>
  );
};
