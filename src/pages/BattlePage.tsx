import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGameStore } from '@/store/gameStore';
import { BattleMazeCanvas, BattleMazeCanvasRef } from '@/components/BattleMazeCanvas';
import { BattleTimer } from '@/components/BattleTimer';
import { BattleResultModal } from '@/components/BattleResultModal';
import { DifficultySelector } from '@/components/DifficultySelector';
import { ThemeSelector } from '@/components/ThemeSelector';
import { Confetti } from '@/components/Confetti';
import { RotateCcw, ArrowLeft, Keyboard, Pause, Play } from 'lucide-react';

export const BattlePage: React.FC = () => {
  const navigate = useNavigate();
  const { maze, generateNewMaze, gameStatus, player1, player2, winner, resetBattleGame, setGameMode, togglePause } = useGameStore();
  const [showConfetti, setShowConfetti] = useState(false);
  const [showResultModal, setShowResultModal] = useState(false);
  const mazeCanvasRef = useRef<BattleMazeCanvasRef>(null);

  useEffect(() => {
    if (!maze) {
      generateNewMaze();
    }
    setGameMode('battle');
  }, [maze, generateNewMaze, setGameMode]);

  useEffect(() => {
    if (gameStatus === 'completed' && winner) {
      setShowConfetti(true);
      setShowResultModal(true);
      const timer = setTimeout(() => setShowConfetti(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [gameStatus, winner]);

  const handleRematch = () => {
    resetBattleGame();
    generateNewMaze();
  };

  const handleBackToSingle = () => {
    setGameMode('single');
    navigate('/');
  };

  return (
    <div className="w-full h-full pt-16 flex flex-col lg:flex-row">
      <Confetti active={showConfetti} count={100} />

      <div className="w-full lg:w-64 p-4 flex flex-col gap-4 order-2 lg:order-1">
        <button
          onClick={handleBackToSingle}
          className="flex items-center gap-2 text-gray-400 hover:text-neon-cyan transition-colors font-mono text-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          返回单人模式
        </button>

        <BattleTimer />
        <DifficultySelector />
        <ThemeSelector />

        {(gameStatus === 'playing' || gameStatus === 'idle' || gameStatus === 'paused') && (
          <button
            onClick={togglePause}
            className={`flex items-center justify-center gap-2 w-full ${gameStatus === 'paused' ? 'btn-neon-green' : 'btn-neon-purple'}`}
          >
            {gameStatus === 'paused' ? (
              <><Play className="w-4 h-4" /><span>继续游戏</span></>
            ) : (
              <><Pause className="w-4 h-4" /><span>暂停游戏</span></>
            )}
          </button>
        )}

        <button
          onClick={handleRematch}
          className="btn-neon-cyan flex items-center justify-center gap-2 w-full"
        >
          <RotateCcw className="w-4 h-4" />
          <span>{gameStatus === 'completed' ? '再来一局' : '重置'}</span>
        </button>
      </div>

      <div className="flex-1 p-4 order-1 lg:order-2 min-h-0">
        {maze && (
          <BattleMazeCanvas
            ref={mazeCanvasRef}
            player1Path={player1.path}
            player2Path={player2.path}
            player1State={player1}
            player2State={player2}
          />
        )}
      </div>

      <div className="w-full lg:w-72 p-4 flex flex-col gap-4 order-3">
        <div className="glass-card p-4 neon-border-purple">
          <div className="text-sm text-gray-400 font-mono mb-3 flex items-center gap-2">
            <Keyboard className="w-4 h-4" />
            操作说明
          </div>
          <div className="space-y-3">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: '#22d3ee', boxShadow: '0 0 6px #22d3ee' }} />
                <span className="text-xs font-mono text-cyan-300">玩家 1 (青色)</span>
              </div>
              <div className="text-xs text-gray-400 space-y-1 pl-4">
                <div>鼠标拖拽 / 触摸绘制</div>
                <div>
                  <kbd className="px-1.5 py-0.5 bg-dark-700 rounded border border-gray-600 text-gray-300 font-mono text-xs">W</kbd>
                  <kbd className="px-1.5 py-0.5 bg-dark-700 rounded border border-gray-600 text-gray-300 font-mono text-xs ml-0.5">A</kbd>
                  <kbd className="px-1.5 py-0.5 bg-dark-700 rounded border border-gray-600 text-gray-300 font-mono text-xs ml-0.5">S</kbd>
                  <kbd className="px-1.5 py-0.5 bg-dark-700 rounded border border-gray-600 text-gray-300 font-mono text-xs ml-0.5">D</kbd>
                  <span className="ml-1 text-gray-500">键移动</span>
                </div>
              </div>
            </div>

            <div>
              <div className="flex items-center gap-2 mb-2">
                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: '#ec4899', boxShadow: '0 0 6px #ec4899' }} />
                <span className="text-xs font-mono text-pink-300">玩家 2 (粉色)</span>
              </div>
              <div className="text-xs text-gray-400 space-y-1 pl-4">
                <div>触摸绘制 (第二个触点)</div>
                <div>
                  <kbd className="px-1.5 py-0.5 bg-dark-700 rounded border border-gray-600 text-gray-300 font-mono text-xs">↑</kbd>
                  <kbd className="px-1.5 py-0.5 bg-dark-700 rounded border border-gray-600 text-gray-300 font-mono text-xs ml-0.5">←</kbd>
                  <kbd className="px-1.5 py-0.5 bg-dark-700 rounded border border-gray-600 text-gray-300 font-mono text-xs ml-0.5">↓</kbd>
                  <kbd className="px-1.5 py-0.5 bg-dark-700 rounded border border-gray-600 text-gray-300 font-mono text-xs ml-0.5">→</kbd>
                  <span className="ml-1 text-gray-500">键移动</span>
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-white/10">
              <div className="text-xs text-gray-500 mb-2">
                💡 触摸设备支持多点触控，两人同时用手指绘制路径
              </div>
              <div className="text-xs text-gray-400 flex items-center gap-2">
                <kbd className="px-2 py-0.5 bg-dark-700 rounded border border-gray-600 text-gray-300 font-mono">Space</kbd>
                <span className="text-gray-500">暂停/继续游戏</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {showResultModal && gameStatus === 'completed' && (
        <BattleResultModal onClose={() => setShowResultModal(false)} />
      )}
    </div>
  );
};
