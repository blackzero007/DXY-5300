import React, { useEffect, useState } from 'react';
import { useGameStore } from '@/store/gameStore';
import { MazeCanvas } from '@/components/MazeCanvas';
import { Timer } from '@/components/Timer';
import { DifficultySelector } from '@/components/DifficultySelector';
import { GameControls } from '@/components/GameControls';
import { Confetti } from '@/components/Confetti';
import { StreakBanner } from '@/components/StreakBanner';
import { GameRecord } from '@/types';

export const GamePage: React.FC = () => {
  const { maze, generateNewMaze, gameStatus, bestRecord } = useGameStore();
  const [replayRecord, setReplayRecord] = useState<GameRecord | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);

  useEffect(() => {
    if (!maze) {
      generateNewMaze();
    }
  }, [maze, generateNewMaze]);

  useEffect(() => {
    if (gameStatus === 'completed') {
      setShowConfetti(true);
      const timer = setTimeout(() => setShowConfetti(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [gameStatus]);

  const handleReplayComplete = () => {
    setReplayRecord(null);
  };

  const replayPath = replayRecord?.path || (gameStatus === 'replaying' ? bestRecord?.path : undefined);

  return (
    <div className="w-full h-full pt-16 flex flex-col lg:flex-row">
      <Confetti active={showConfetti} count={100} />

      <div className="w-full lg:w-64 p-4 flex flex-col gap-4 order-2 lg:order-1">
        <StreakBanner />
        <Timer />
        <DifficultySelector />
      </div>

      <div className="flex-1 p-4 order-1 lg:order-2 min-h-0">
        {maze && (
          <MazeCanvas
            replayPath={replayPath}
            replaySpeed={1.5}
            onReplayComplete={handleReplayComplete}
          />
        )}
      </div>

      <div className="w-full lg:w-72 p-4 flex flex-col gap-4 order-3">
        <GameControls />
      </div>
    </div>
  );
};
