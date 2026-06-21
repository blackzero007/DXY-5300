import React, { useEffect, useState, useCallback } from 'react';
import { Achievement } from '@/types';
import { RARITY_COLORS } from '@/utils/achievements';
import { Trophy, X } from 'lucide-react';

interface AchievementToastProps {
  achievement: Achievement | null;
  onClose: () => void;
}

export const AchievementToast: React.FC<AchievementToastProps> = ({ achievement, onClose }) => {
  const [isVisible, setIsVisible] = useState(false);
  const [isExiting, setIsExiting] = useState(false);

  const handleClose = useCallback(() => {
    setIsExiting(true);
    setTimeout(() => {
      setIsVisible(false);
      onClose();
    }, 300);
  }, [onClose]);

  useEffect(() => {
    if (achievement) {
      setIsExiting(false);
      setIsVisible(true);
      const timer = setTimeout(() => {
        handleClose();
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [achievement, handleClose]);

  if (!achievement || !isVisible) return null;

  const colors = RARITY_COLORS[achievement.rarity];

  return (
    <div className="fixed top-20 right-4 z-50 flex items-end justify-end pointer-events-none">
      <div
        className={`
          glass-card border-2 p-4 w-80 flex items-start gap-3
          pointer-events-auto
          ${colors.border}
          ${colors.glow ? `shadow-lg ${colors.glow}` : ''}
          transform transition-all duration-300
          ${isExiting ? 'translate-x-full opacity-0' : 'translate-x-0 opacity-100'}
        `}
        style={{
          animation: isExiting ? 'none' : 'slide-in-right 0.4s ease-out',
        }}
      >
        <div className={`text-4xl flex-shrink-0 ${colors.text}`}>
          {achievement.icon}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center gap-2">
              <Trophy className={`w-4 h-4 ${colors.text}`} />
              <span className={`text-xs font-mono ${colors.text} uppercase tracking-wider`}>
                成就解锁
              </span>
            </div>
            <button
              onClick={handleClose}
              className="text-gray-400 hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <h3 className={`text-lg font-display ${colors.text} mb-1`}>
            {achievement.name}
          </h3>
          <p className="text-sm text-gray-400">
            {achievement.description}
          </p>
        </div>
      </div>

      <style>{`
        @keyframes slide-in-right {
          0% {
            transform: translateX(100%);
            opacity: 0;
          }
          60% {
            transform: translateX(-10px);
          }
          100% {
            transform: translateX(0);
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
};
