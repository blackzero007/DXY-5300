import React, { useState, useMemo } from 'react';
import { X, Download, Copy, RotateCcw, Eye, Check, TrendingUp, TrendingDown, Footprints, Zap, Trophy, Target } from 'lucide-react';
import { useGameStore } from '@/store/gameStore';
import { formatTime } from '@/utils/dateUtils';
import { exportMazeAsImage, copyMazeToClipboard, generateFilename, WatermarkOptions } from '@/utils/exportUtils';
import { getPlayerName, getDailyRankPercentile, getDailyTotalRecords } from '@/utils/storage';
import { findShortestPath } from '@/utils/mazeGenerator';
import { DIFFICULTY_CONFIG } from '@/types';

interface CompletionModalProps {
  canvasRef: React.RefObject<HTMLCanvasElement>;
  onClose: () => void;
}

export const CompletionModal: React.FC<CompletionModalProps> = ({ canvasRef, onClose }) => {
  const { maze, elapsedTime, difficulty, resetGame, bestRecord, startReplay, currentPath } = useGameStore();
  const [exportStatus, setExportStatus] = useState<'idle' | 'exporting' | 'success' | 'error'>('idle');
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copying' | 'success' | 'error'>('idle');
  const [statusMessage, setStatusMessage] = useState('');

  const stats = useMemo(() => {
    if (!maze) return null;

    const shortestPath = findShortestPath(maze.cells, maze.start, maze.end);
    const shortestSteps = shortestPath.length - 1;
    const actualSteps = currentPath.length - 1;
    const pathEfficiency = shortestSteps > 0 ? (shortestSteps / actualSteps) * 100 : 0;

    let timeImprovement: number | null = null;
    let isImprovement = false;
    if (bestRecord && bestRecord.time !== elapsedTime) {
      const prevBest = bestRecord.time;
      timeImprovement = ((prevBest - elapsedTime) / prevBest) * 100;
      isImprovement = elapsedTime < prevBest;
    }

    const rankPercentile = getDailyRankPercentile(elapsedTime, difficulty, maze.date);
    const totalRecords = getDailyTotalRecords(difficulty, maze.date);

    const getEfficiencyGrade = (efficiency: number): { label: string; color: string } => {
      if (efficiency >= 95) return { label: '完美', color: 'text-neon-yellow' };
      if (efficiency >= 80) return { label: '优秀', color: 'text-neon-green' };
      if (efficiency >= 60) return { label: '良好', color: 'text-neon-cyan' };
      if (efficiency >= 40) return { label: '一般', color: 'text-neon-purple' };
      return { label: '待提升', color: 'text-gray-400' };
    };

    const getRankLabel = (percentile: number): { label: string; color: string } => {
      if (percentile <= 10) return { label: '顶尖', color: 'text-neon-yellow' };
      if (percentile <= 25) return { label: '上游', color: 'text-neon-green' };
      if (percentile <= 50) return { label: '中游', color: 'text-neon-cyan' };
      if (percentile <= 75) return { label: '下游', color: 'text-neon-purple' };
      return { label: '需加油', color: 'text-gray-400' };
    };

    return {
      shortestSteps,
      actualSteps,
      pathEfficiency,
      timeImprovement,
      isImprovement,
      rankPercentile,
      totalRecords,
      efficiencyGrade: getEfficiencyGrade(pathEfficiency),
      rankGrade: getRankLabel(rankPercentile),
    };
  }, [maze, currentPath, bestRecord, elapsedTime, difficulty]);

  if (!maze || !stats) return null;

  const isNewRecord = bestRecord?.time === elapsedTime;
  const playerName = getPlayerName();

  const getWatermarkOptions = (): WatermarkOptions => ({
    date: maze.date,
    difficulty,
    time: elapsedTime,
    playerName,
  });

  const playClick = () => {
  };

  const handleExport = async () => {
    if (!canvasRef.current) return;

    setExportStatus('exporting');
    setStatusMessage('正在导出图片...');

    try {
      const options = getWatermarkOptions();
      const filename = generateFilename(options);
      await exportMazeAsImage(canvasRef.current, options, filename);
      setExportStatus('success');
      setStatusMessage('图片已下载！');
      setTimeout(() => {
        setExportStatus('idle');
        setStatusMessage('');
      }, 2000);
    } catch {
      setExportStatus('error');
      setStatusMessage('导出失败，请重试');
      setTimeout(() => {
        setExportStatus('idle');
        setStatusMessage('');
      }, 2000);
    }
  };

  const handleCopy = async () => {
    if (!canvasRef.current) return;

    setCopyStatus('copying');
    setStatusMessage('正在复制到剪贴板...');

    try {
      const options = getWatermarkOptions();
      await copyMazeToClipboard(canvasRef.current, options);
      setCopyStatus('success');
      setStatusMessage('图片已复制到剪贴板！');
      setTimeout(() => {
        setCopyStatus('idle');
        setStatusMessage('');
      }, 2000);
    } catch {
      setCopyStatus('error');
      setStatusMessage('复制失败，浏览器可能不支持此功能');
      setTimeout(() => {
        setCopyStatus('idle');
        setStatusMessage('');
      }, 3000);
    }
  };

  const handleReplay = () => {
    playClick();
    if (bestRecord) {
      startReplay();
      onClose();
    }
  };

  const handleReset = () => {
    playClick();
    resetGame();
    onClose();
  };

  const difficultyLabel = DIFFICULTY_CONFIG[difficulty]?.label || difficulty;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="glass-card neon-border-pink p-6 w-full max-w-lg mx-4 relative animate-bounce-in max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center mb-6">
          <div className="text-5xl mb-3">🎉</div>
          <h2 className="text-2xl font-display neon-text-pink mb-2">恭喜完成！</h2>
          {isNewRecord && (
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-neon-yellow/20 border border-neon-yellow/50 rounded-full text-neon-yellow text-sm mb-3">
              <Trophy className="w-4 h-4" />
              <span>新纪录！</span>
            </div>
          )}
          <div className="text-4xl font-display neon-text-cyan my-3">
            {formatTime(elapsedTime)}
          </div>
          {stats.timeImprovement !== null && (
            <div className={`flex items-center justify-center gap-1 text-sm ${stats.isImprovement ? 'text-neon-green' : 'text-red-400'}`}>
              {stats.isImprovement ? (
                <TrendingUp className="w-4 h-4" />
              ) : (
                <TrendingDown className="w-4 h-4" />
              )}
              <span>
                {stats.isImprovement ? '比最佳记录快' : '比最佳记录慢'} {Math.abs(stats.timeImprovement).toFixed(1)}%
              </span>
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3 mb-6">
          <div className="bg-white/5 rounded-lg p-4 border border-white/10">
            <div className="flex items-center gap-2 text-gray-400 text-sm mb-2">
              <Footprints className="w-4 h-4" />
              <span>总步数</span>
            </div>
            <div className="text-2xl font-display text-white">
              {stats.actualSteps}
              <span className="text-sm text-gray-500 ml-1">步</span>
            </div>
          </div>

          <div className="bg-white/5 rounded-lg p-4 border border-white/10">
            <div className="flex items-center gap-2 text-gray-400 text-sm mb-2">
              <Zap className="w-4 h-4" />
              <span>路径效率</span>
            </div>
            <div className={`text-2xl font-display ${stats.efficiencyGrade.color}`}>
              {stats.pathEfficiency.toFixed(0)}%
            </div>
            <div className="text-xs text-gray-500 mt-1">
              最短路径 {stats.shortestSteps} 步
            </div>
          </div>

          <div className="bg-white/5 rounded-lg p-4 border border-white/10">
            <div className="flex items-center gap-2 text-gray-400 text-sm mb-2">
              <Target className="w-4 h-4" />
              <span>效率评级</span>
            </div>
            <div className={`text-xl font-display ${stats.efficiencyGrade.color}`}>
              {stats.efficiencyGrade.label}
            </div>
          </div>

          <div className="bg-white/5 rounded-lg p-4 border border-white/10">
            <div className="flex items-center gap-2 text-gray-400 text-sm mb-2">
              <Trophy className="w-4 h-4" />
              <span>当日排名</span>
            </div>
            <div className={`text-xl font-display ${stats.rankGrade.color}`}>
              前 {stats.rankPercentile}%
            </div>
            <div className="text-xs text-gray-500 mt-1">
              {stats.totalRecords} 人参与 · {difficultyLabel}
            </div>
          </div>
        </div>

        <div className="mb-6">
          <div className="text-sm text-gray-400 mb-2">路径效率</div>
          <div className="h-3 bg-white/10 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-1000 ${
                stats.pathEfficiency >= 80 ? 'bg-neon-green' :
                stats.pathEfficiency >= 60 ? 'bg-neon-cyan' :
                stats.pathEfficiency >= 40 ? 'bg-neon-purple' : 'bg-gray-500'
              }`}
              style={{ width: `${Math.min(stats.pathEfficiency, 100)}%` }}
            />
          </div>
          <div className="flex justify-between text-xs text-gray-500 mt-1">
            <span>0%</span>
            <span>100% (完美)</span>
          </div>
        </div>

        {statusMessage && (
          <div className={`text-center text-sm mb-4 py-2 rounded-lg ${
            exportStatus === 'success' || copyStatus === 'success'
              ? 'bg-neon-green/20 text-neon-green'
              : exportStatus === 'error' || copyStatus === 'error'
              ? 'bg-red-500/20 text-red-400'
              : 'bg-neon-purple/20 text-neon-purple'
          }`}>
            {exportStatus === 'success' || copyStatus === 'success' ? (
              <span className="flex items-center justify-center gap-2">
                <Check className="w-4 h-4" />
                {statusMessage}
              </span>
            ) : (
              statusMessage
            )}
          </div>
        )}

        <div className="space-y-3">
          <div className="flex gap-3">
            <button
              onClick={handleExport}
              disabled={exportStatus === 'exporting' || copyStatus === 'copying'}
              className="btn-neon-cyan flex-1 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {exportStatus === 'success' ? (
                <><Check className="w-4 h-4" /><span>已下载</span></>
              ) : (
                <><Download className="w-4 h-4" /><span>导出图片</span></>
              )}
            </button>
            <button
              onClick={handleCopy}
              disabled={exportStatus === 'exporting' || copyStatus === 'copying'}
              className="btn-neon-purple flex-1 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {copyStatus === 'success' ? (
                <><Check className="w-4 h-4" /><span>已复制</span></>
              ) : (
                <><Copy className="w-4 h-4" /><span>复制图片</span></>
              )}
            </button>
          </div>

          <div className="flex gap-3">
            <button
              onClick={handleReset}
              className="btn-neon-pink flex-1 flex items-center justify-center gap-2"
            >
              <RotateCcw className="w-4 h-4" />
              <span>重新挑战</span>
            </button>
            {bestRecord && (
              <button
                onClick={handleReplay}
                className="btn-neon-green flex-1 flex items-center justify-center gap-2"
              >
                <Eye className="w-4 h-4" />
                <span>最佳路径</span>
              </button>
            )}
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-white/10">
          <div className="text-xs text-gray-500 text-center space-y-1">
            <div>难度: <span className="text-neon-purple">{difficultyLabel}</span></div>
            <div>日期: <span className="text-neon-cyan">{maze.date}</span></div>
            <div className="text-gray-600">导出的图片将包含日期、难度和用时水印</div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes bounce-in {
          0% {
            opacity: 0;
            transform: scale(0.5);
          }
          70% {
            opacity: 1;
            transform: scale(1.03);
          }
          100% {
            opacity: 1;
            transform: scale(1);
          }
        }
        .animate-bounce-in {
          animation: bounce-in 0.4s ease-out;
        }
      `}</style>
    </div>
  );
};
