import React from 'react';
import { useTheme } from '@/hooks/useTheme';
import { Palette, Check } from 'lucide-react';
import { MazeThemeId } from '@/types';

export const ThemeSelector: React.FC = () => {
  const { mazeTheme, setMazeTheme, mazeThemeList } = useTheme();

  return (
    <div className="glass-card p-4 neon-border-purple">
      <div className="text-sm text-gray-400 font-mono mb-3 flex items-center gap-2">
        <Palette className="w-4 h-4 text-neon-purple" />
        视觉主题
      </div>

      <div className="grid grid-cols-2 gap-2">
        {mazeThemeList.map((theme) => {
          const isActive = mazeTheme === (theme.id as MazeThemeId);
          return (
            <button
              key={theme.id}
              onClick={() => setMazeTheme(theme.id as MazeThemeId)}
              className={`relative p-3 rounded-lg border-2 transition-all duration-300 text-left
                ${isActive
                  ? 'border-neon-purple bg-neon-purple/10 shadow-neon-purple/30 scale-[1.02]'
                  : 'border-white/10 bg-dark-800/40 hover:border-white/30 hover:bg-dark-800/60'
                }`}
            >
              {isActive && (
                <div className="absolute top-1.5 right-1.5 w-5 h-5 bg-neon-purple rounded-full flex items-center justify-center">
                  <Check className="w-3 h-3 text-white" />
                </div>
              )}

              <div className="flex gap-1 mb-2">
                {theme.previewColors.map((color, idx) => (
                  <div
                    key={idx}
                    className="w-4 h-4 rounded-full border border-white/20"
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>

              <div className={`text-xs font-bold mb-0.5 ${
                isActive ? 'text-neon-purple' : 'text-gray-200'
              }`}>
                {theme.name}
              </div>

              <div className="text-[10px] text-gray-500 leading-tight line-clamp-2">
                {theme.description}
              </div>
            </button>
          );
        })}
      </div>

      <div className="mt-3 pt-3 border-t border-white/10">
        <div className="flex items-center justify-between text-xs text-gray-500">
          <span>当前主题</span>
          <span className="text-neon-cyan font-mono font-bold">
            {mazeThemeList.find(t => t.id === mazeTheme)?.name}
          </span>
        </div>
      </div>
    </div>
  );
};
