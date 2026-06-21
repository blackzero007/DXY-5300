import React, { useEffect, useState, useRef } from 'react';
import { useGameStore } from '@/store/gameStore';
import { MazeCanvas, MazeCanvasRef } from '@/components/MazeCanvas';
import { Timer } from '@/components/Timer';
import { DifficultySelector } from '@/components/DifficultySelector';
import { GameControls } from '@/components/GameControls';
import { ThemeSelector } from '@/components/ThemeSelector';
import { Confetti } from '@/components/Confetti';
import { StreakBanner } from '@/components/StreakBanner';
import { CompletionModal } from '@/components/CompletionModal';
import { AchievementToast } from '@/components/AchievementToast';
import { BattleModeSelector } from '@/components/BattleModeSelector';
import { GameRecord, Achievement } from '@/types';

export const GamePage: React.FC = () => {
  const { maze, generateNewMaze, gameStatus, bestRecord, newlyUnlockedAchievements, clearNewlyUnlockedAchievements } = useGameStore();
  const [replayRecord, setReplayRecord] = useState<GameRecord | null>(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const [showCompletionModal, setShowCompletionModal] = useState(false);
  const [currentToastAchievement, setCurrentToastAchievement] = useState<Achievement | null>(null);
  const [toastQueue, setToastQueue] = useState<Achievement[]>([]);
  const mazeCanvasRef = useRef<MazeCanvasRef>(null);

  useEffect(() => {
    if (!maze) {
      generateNewMaze();
    }
  }, [maze, generateNewMaze]);

  useEffect(() => {
    if (gameStatus === 'completed') {
      setShowConfetti(true);
      setShowCompletionModal(true);
      const timer = setTimeout(() => setShowConfetti(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [gameStatus]);

  useEffect(() => {
    if (newlyUnlockedAchievements.length > 0) {
      setToastQueue(prev => [...prev, ...newlyUnlockedAchievements]);
      clearNewlyUnlockedAchievements();
    }
  }, [newlyUnlockedAchievements, clearNewlyUnlockedAchievements]);

  useEffect(() => {
    if (!currentToastAchievement && toastQueue.length > 0) {
      const [next, ...rest] = toastQueue;
      setCurrentToastAchievement(next);
      setToastQueue(rest);
    }
  }, [currentToastAchievement, toastQueue]);

  const handleToastClose = () => {
    setCurrentToastAchievement(null);
  };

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
        <ThemeSelector />
        <BattleModeSelector />
      </div>

      <div className="flex-1 p-4 order-1 lg:order-2 min-h-0">
        {maze && (
          <MazeCanvas
            ref={mazeCanvasRef}
            replayPath={replayPath}
            replaySpeed={1.5}
            onReplayComplete={handleReplayComplete}
          />
        )}
      </div>

      <div className="w-full lg:w-72 p-4 flex flex-col gap-4 order-3">
        <GameControls canvasRef={mazeCanvasRef} />
      </div>

      {showCompletionModal && gameStatus === 'completed' && mazeCanvasRef.current && (
        <CompletionModal
          canvasRef={{ current: mazeCanvasRef.current.getCanvas() }}
          onClose={() => setShowCompletionModal(false)}
        />
      )}

      <AchievementToast
        achievement={currentToastAchievement}
        onClose={handleToastClose}
      />
    </div>
  );
};
