import React from 'react';
import { cn, getPlayerColor, getPlayerInitial } from '@/lib/utils';

interface PlayerAvatarProps {
  playerName: string;
  size?: 'sm' | 'md' | 'lg';
  showIndicator?: boolean;
  className?: string;
}

const sizeClasses = {
  sm: 'w-8 h-8 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-12 h-12 text-base',
};

const indicatorSizeClasses = {
  sm: 'w-2.5 h-2.5',
  md: 'w-3 h-3',
  lg: 'w-3.5 h-3.5',
};

export const PlayerAvatar: React.FC<PlayerAvatarProps> = ({
  playerName,
  size = 'md',
  showIndicator = false,
  className,
}) => {
  const color = getPlayerColor(playerName);
  const initial = getPlayerInitial(playerName);

  return (
    <div className={cn('relative inline-flex shrink-0', className)}>
      <div
        className={cn(
          'rounded-full flex items-center justify-center font-bold text-white shadow-lg',
          sizeClasses[size]
        )}
        style={{
          backgroundColor: color,
          boxShadow: `0 0 12px ${color}50`,
        }}
      >
        {initial}
      </div>
      {showIndicator && (
        <span
          className={cn(
            'absolute -bottom-0.5 -right-0.5 rounded-full border-2 border-dark-900',
            indicatorSizeClasses[size]
          )}
          style={{ backgroundColor: color }}
        />
      )}
    </div>
  );
};
