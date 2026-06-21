import React, { useState } from 'react';
import { useGameStore } from '@/store/gameStore';
import { RotateCcw, Play, Pause, Eye, Edit3, User, Undo2, Redo2, Lightbulb } from 'lucide-react';
import { getPlayerName, savePlayerName } from '@/utils/storage';

export const GameControls: React.FC = () => {
  const {
    gameStatus,
    resetGame,
    bestRecord,
    maze,
    startReplay,
    undo,
    redo,
    canUndo,
    canRedo,
    showHintPath,
    hintPath,
  } = useGameStore();

  const [playerName, setPlayerName] = useState(getPlayerName());
  const [isEditingName, setIsEditingName] = useState(false);
  const [tempName, setTempName] = useState(playerName);

  const handleSaveName = () => {
    if (tempName.trim()) {
      savePlayerName(tempName.trim());
      setPlayerName(tempName.trim());
      setIsEditingName(false);
    }
  };

  const handleReplay = () => {
    if (bestRecord) {
      startReplay();
    }
  };

  return (
    <div className="glass-card p-4 neon-border-purple">
      <div className="mb-4">
        <div className="text-sm text-gray-400 font-mono mb-2">玩家名称</div>
        {isEditingName ? (
          <div className="flex gap-2">
            <input
              type="text"
              value={tempName}
              onChange={(e) => setTempName(e.target.value)}
              className="flex-1 bg-dark-700 border border-neon-purple/50 rounded px-3 py-2 text-white font-mono focus:outline-none focus:border-neon-purple"
              maxLength={20}
              autoFocus
              onKeyDown={(e) => e.key === 'Enter' && handleSaveName()}
            />
            <button
              onClick={handleSaveName}
              className="btn-neon-purple text-sm px-3 py-1"
            >
              保存
            </button>
          </div>
        ) : (
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <User className="w-4 h-4 text-neon-purple" />
              <span className="font-mono text-neon-purple">{playerName}</span>
            </div>
            <button
              onClick={() => {
                setTempName(playerName);
                setIsEditingName(true);
              }}
              className="text-gray-400 hover:text-neon-purple transition-colors"
            >
              <Edit3 className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {maze && (
        <div className="mb-4 text-xs text-gray-500 font-mono">
          <div>日期: {maze.date}</div>
          <div>算法: {maze.algorithm === 'prim' ? 'Prim' : 'DFS'}</div>
          <div>种子: {maze.seed.toString(36)}</div>
        </div>
      )}

      <div className="flex flex-col gap-2">
        {gameStatus === 'playing' && (
          <div className="flex gap-2">
            <button
              onClick={undo}
              disabled={!canUndo()}
              className="btn-neon-cyan flex items-center justify-center gap-1 flex-1 disabled:opacity-40 disabled:cursor-not-allowed"
              title="撤销 (Ctrl+Z)"
            >
              <Undo2 className="w-4 h-4" />
              <span className="text-sm">撤销</span>
            </button>
            <button
              onClick={redo}
              disabled={!canRedo()}
              className="btn-neon-purple flex items-center justify-center gap-1 flex-1 disabled:opacity-40 disabled:cursor-not-allowed"
              title="重做 (Ctrl+Y / Ctrl+Shift+Z)"
            >
              <Redo2 className="w-4 h-4" />
              <span className="text-sm">重做</span>
            </button>
          </div>
        )}

        {gameStatus === 'playing' && (
          <button
            onClick={showHintPath}
            disabled={hintPath.length > 0}
            className="btn-neon-yellow flex items-center justify-center gap-2 w-full disabled:opacity-40 disabled:cursor-not-allowed"
            title="提示/求解 (Ctrl+H)"
          >
            <Lightbulb className="w-4 h-4" />
            <span>{hintPath.length > 0 ? '提示已显示' : '提示/求解'}</span>
          </button>
        )}

        <button
          onClick={resetGame}
          className="btn-neon-cyan flex items-center justify-center gap-2 w-full"
        >
          <RotateCcw className="w-4 h-4" />
          <span>{gameStatus === 'completed' ? '重新挑战' : '重置'}</span>
        </button>

        {bestRecord && gameStatus !== 'replaying' && (
          <button
            onClick={handleReplay}
            className="btn-neon-purple flex items-center justify-center gap-2 w-full"
          >
            <Eye className="w-4 h-4" />
            <span>查看最佳路径</span>
          </button>
        )}

        {gameStatus === 'playing' && (
          <div className="text-center text-sm text-neon-green animate-pulse-neon mt-2">
            <Play className="w-4 h-4 inline mr-1" />
            正在绘制路径...
          </div>
        )}

        {gameStatus === 'idle' && (
          <div className="text-center text-sm text-gray-400 mt-2">
            <Play className="w-4 h-4 inline mr-1" />
            从起点开始绘制路径
          </div>
        )}
      </div>
    </div>
  );
};
