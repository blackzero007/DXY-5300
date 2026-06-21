import React, { useState } from 'react';
import { useGameStore } from '@/store/gameStore';
import { RotateCcw, Play, Pause, Eye, Edit3, User, Undo2, Redo2, Lightbulb, Volume2, VolumeX, Download, Copy, Check, Keyboard, Flame } from 'lucide-react';
import { getPlayerName, savePlayerName } from '@/utils/storage';
import { audioManager } from '@/utils/audioManager';
import { MazeCanvasRef } from './MazeCanvas';
import { exportMazeAsImage, copyMazeToClipboard, generateFilename } from '@/utils/exportUtils';
import { Algorithm } from '@/types';

const algorithmLabels: Record<Algorithm, string> = {
  prim: 'Prim',
  dfs: 'DFS',
  kruskal: 'Kruskal',
  wilson: 'Wilson',
};

interface GameControlsProps {
  canvasRef: React.RefObject<MazeCanvasRef>;
}

export const GameControls: React.FC<GameControlsProps> = ({ canvasRef }) => {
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
    soundEnabled,
    volume,
    setSoundEnabled,
    setVolume,
    difficulty,
    elapsedTime,
    heatmapEnabled,
    toggleHeatmap,
    togglePause,
  } = useGameStore();

  const playClick = () => {
    if (soundEnabled) {
      audioManager.playClick();
    }
  };

  const [playerName, setPlayerName] = useState(getPlayerName());
  const [isEditingName, setIsEditingName] = useState(false);
  const [tempName, setTempName] = useState(playerName);
  const [exportStatus, setExportStatus] = useState<'idle' | 'exporting' | 'success' | 'error'>('idle');
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copying' | 'success' | 'error'>('idle');

  const handleSaveName = () => {
    playClick();
    if (tempName.trim()) {
      savePlayerName(tempName.trim());
      setPlayerName(tempName.trim());
      setIsEditingName(false);
    }
  };

  const handleReplay = () => {
    playClick();
    if (bestRecord) {
      startReplay();
    }
  };

  const getWatermarkOptions = () => ({
    date: maze?.date || '',
    difficulty,
    time: elapsedTime,
    playerName,
  });

  const handleExport = async () => {
    const canvas = canvasRef.current?.getCanvas();
    if (!canvas || !maze) return;

    setExportStatus('exporting');
    try {
      const options = getWatermarkOptions();
      const filename = generateFilename(options);
      await exportMazeAsImage(canvas, options, filename);
      setExportStatus('success');
      setTimeout(() => setExportStatus('idle'), 2000);
    } catch {
      setExportStatus('error');
      setTimeout(() => setExportStatus('idle'), 2000);
    }
  };

  const handleCopy = async () => {
    const canvas = canvasRef.current?.getCanvas();
    if (!canvas || !maze) return;

    setCopyStatus('copying');
    try {
      const options = getWatermarkOptions();
      await copyMazeToClipboard(canvas, options);
      setCopyStatus('success');
      setTimeout(() => setCopyStatus('idle'), 2000);
    } catch {
      setCopyStatus('error');
      setTimeout(() => setCopyStatus('idle'), 3000);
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
                playClick();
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
          <div>算法: {algorithmLabels[maze.algorithm]}</div>
          <div>种子: {maze.seed.toString(36)}</div>
        </div>
      )}

      <div className="flex flex-col gap-2">
        {(gameStatus === 'playing' || gameStatus === 'idle' || gameStatus === 'paused') && (
          <button
            onClick={() => {
              playClick();
              togglePause();
            }}
            className={`flex items-center justify-center gap-2 w-full ${gameStatus === 'paused' ? 'btn-neon-green' : 'btn-neon-cyan'}`}
            title="暂停/继续 (空格)"
          >
            {gameStatus === 'paused' ? (
              <><Play className="w-4 h-4" /><span>继续游戏</span></>
            ) : (
              <><Pause className="w-4 h-4" /><span>暂停游戏</span></>
            )}
          </button>
        )}

        {gameStatus === 'playing' && (
          <div className="flex gap-2">
            <button
              onClick={() => {
                playClick();
                undo();
              }}
              disabled={!canUndo()}
              className="btn-neon-cyan flex items-center justify-center gap-1 flex-1 disabled:opacity-40 disabled:cursor-not-allowed"
              title="撤销 (Ctrl+Z)"
            >
              <Undo2 className="w-4 h-4" />
              <span className="text-sm">撤销</span>
            </button>
            <button
              onClick={() => {
                playClick();
                redo();
              }}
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
            onClick={() => {
              playClick();
              showHintPath();
            }}
            disabled={hintPath.length > 0}
            className="btn-neon-yellow flex items-center justify-center gap-2 w-full disabled:opacity-40 disabled:cursor-not-allowed"
            title="提示/求解 (Ctrl+H)"
          >
            <Lightbulb className="w-4 h-4" />
            <span>{hintPath.length > 0 ? '提示已显示' : '提示/求解'}</span>
          </button>
        )}

        <div className="flex items-center justify-between py-2 px-3 bg-dark-700/50 rounded-lg border border-white/10">
          <div className="flex items-center gap-2">
            <Flame className={`w-4 h-4 ${heatmapEnabled ? 'text-orange-500' : 'text-gray-500'}`} />
            <span className={`text-sm ${heatmapEnabled ? 'text-orange-400' : 'text-gray-400'}`}>热度图模式</span>
          </div>
          <button
            onClick={() => {
              playClick();
              toggleHeatmap();
            }}
            className={`w-12 h-6 rounded-full transition-colors duration-300 ${
              heatmapEnabled ? 'bg-gradient-to-r from-blue-500 to-red-500' : 'bg-gray-600'
            }`}
            title="显示/隐藏历史路径热力图"
          >
            <div
              className={`w-5 h-5 bg-white rounded-full shadow transform transition-transform duration-300 ${
                heatmapEnabled ? 'translate-x-6' : 'translate-x-0.5'
              }`}
            />
          </button>
        </div>

        {heatmapEnabled && (
          <div className="text-xs text-gray-500 px-1">
            <div className="flex items-center justify-between mb-1">
              <span className="text-blue-400">低频</span>
              <div className="flex-1 h-2 mx-2 rounded bg-gradient-to-r from-blue-500 via-green-500 to-red-500" />
              <span className="text-red-400">高频</span>
            </div>
            <div className="text-center text-gray-500">显示所有历史记录中格子被访问的频次</div>
          </div>
        )}

        {gameStatus === 'completed' && (
          <div className="space-y-2 mb-2">
            <div className="text-sm text-gray-400 font-mono mb-1">导出图片</div>
            <div className="flex gap-2">
              <button
                onClick={handleExport}
                disabled={exportStatus === 'exporting' || copyStatus === 'copying'}
                className="btn-neon-cyan flex-1 flex items-center justify-center gap-1 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {exportStatus === 'success' ? (
                  <><Check className="w-4 h-4" /><span>已下载</span></>
                ) : (
                  <><Download className="w-4 h-4" /><span>导出</span></>
                )}
              </button>
              <button
                onClick={handleCopy}
                disabled={exportStatus === 'exporting' || copyStatus === 'copying'}
                className="btn-neon-purple flex-1 flex items-center justify-center gap-1 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {copyStatus === 'success' ? (
                  <><Check className="w-4 h-4" /><span>已复制</span></>
                ) : (
                  <><Copy className="w-4 h-4" /><span>复制</span></>
                )}
              </button>
            </div>
            {(exportStatus === 'error' || copyStatus === 'error') && (
              <div className="text-xs text-red-400 text-center">
                {exportStatus === 'error' ? '导出失败' : '复制失败'}
              </div>
            )}
          </div>
        )}

        <button
          onClick={() => {
            playClick();
            resetGame();
          }}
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

        <div className="mt-4 pt-4 border-t border-white/10">
          <div className="text-sm text-gray-400 font-mono mb-3 flex items-center gap-2">
            <Keyboard className="w-4 h-4" />
            键盘快捷键
          </div>
          <div className="space-y-2 text-xs text-gray-400">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1">
                <div className="flex">
                  <kbd className="px-2 py-1 bg-dark-700 rounded border border-gray-600 text-gray-300 font-mono">↑</kbd>
                  <kbd className="px-2 py-1 bg-dark-700 rounded border border-gray-600 text-gray-300 font-mono ml-0.5">↓</kbd>
                  <kbd className="px-2 py-1 bg-dark-700 rounded border border-gray-600 text-gray-300 font-mono ml-0.5">←</kbd>
                  <kbd className="px-2 py-1 bg-dark-700 rounded border border-gray-600 text-gray-300 font-mono ml-0.5">→</kbd>
                </div>
              </div>
              <span className="text-gray-500">移动</span>
            </div>
            <div className="flex items-center justify-between">
              <kbd className="px-2 py-1 bg-dark-700 rounded border border-gray-600 text-gray-300 font-mono">Space</kbd>
              <span className="text-gray-500">暂停/继续</span>
            </div>
            <div className="flex items-center justify-between">
              <kbd className="px-2 py-1 bg-dark-700 rounded border border-gray-600 text-gray-300 font-mono">Shift</kbd>
              <span className="text-gray-500">加速移动</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1">
                <kbd className="px-2 py-1 bg-dark-700 rounded border border-gray-600 text-gray-300 font-mono">Ctrl</kbd>
                <span className="text-gray-500">+</span>
                <kbd className="px-2 py-1 bg-dark-700 rounded border border-gray-600 text-gray-300 font-mono">Z</kbd>
              </div>
              <span className="text-gray-500">撤销</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1">
                <kbd className="px-2 py-1 bg-dark-700 rounded border border-gray-600 text-gray-300 font-mono">Ctrl</kbd>
                <span className="text-gray-500">+</span>
                <kbd className="px-2 py-1 bg-dark-700 rounded border border-gray-600 text-gray-300 font-mono">Y</kbd>
              </div>
              <span className="text-gray-500">重做</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1">
                <kbd className="px-2 py-1 bg-dark-700 rounded border border-gray-600 text-gray-300 font-mono">Ctrl</kbd>
                <span className="text-gray-500">+</span>
                <kbd className="px-2 py-1 bg-dark-700 rounded border border-gray-600 text-gray-300 font-mono">H</kbd>
              </div>
              <span className="text-gray-500">提示</span>
            </div>
          </div>
        </div>

        <div className="mt-4 pt-4 border-t border-white/10">
          <div className="text-sm text-gray-400 font-mono mb-3">音效设置</div>
          
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              {soundEnabled ? (
                <Volume2 className="w-4 h-4 text-neon-cyan" />
              ) : (
                <VolumeX className="w-4 h-4 text-gray-500" />
              )}
              <span className="text-xs text-gray-400">音效</span>
            </div>
            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              className={`w-12 h-6 rounded-full transition-colors duration-300 ${
                soundEnabled ? 'bg-neon-cyan' : 'bg-gray-600'
              }`}
            >
              <div
                className={`w-5 h-5 bg-white rounded-full shadow transform transition-transform duration-300 ${
                  soundEnabled ? 'translate-x-6' : 'translate-x-0.5'
                }`}
              />
            </button>
          </div>

          <div className="flex items-center gap-3">
            <VolumeX className="w-3 h-3 text-gray-500" />
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={volume}
              onChange={(e) => setVolume(parseFloat(e.target.value))}
              disabled={!soundEnabled}
              className="flex-1 h-2 bg-dark-700 rounded-lg appearance-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed accent-neon-cyan"
            />
            <Volume2 className="w-3 h-3 text-gray-500" />
            <span className="text-xs text-gray-400 font-mono w-8">
              {Math.round(volume * 100)}%
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
