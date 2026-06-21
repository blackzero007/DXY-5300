import React, { useState } from 'react';
import { X, Download, Copy, RotateCcw, Eye, Check } from 'lucide-react';
import { useGameStore } from '@/store/gameStore';
import { formatTime } from '@/utils/dateUtils';
import { exportMazeAsImage, copyMazeToClipboard, generateFilename, WatermarkOptions } from '@/utils/exportUtils';
import { getPlayerName } from '@/utils/storage';

interface CompletionModalProps {
  canvasRef: React.RefObject<HTMLCanvasElement>;
  onClose: () => void;
}

export const CompletionModal: React.FC<CompletionModalProps> = ({ canvasRef, onClose }) => {
  const { maze, elapsedTime, difficulty, resetGame, bestRecord, startReplay } = useGameStore();
  const [exportStatus, setExportStatus] = useState<'idle' | 'exporting' | 'success' | 'error'>('idle');
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copying' | 'success' | 'error'>('idle');
  const [statusMessage, setStatusMessage] = useState('');

  if (!maze) return null;

  const isNewRecord = bestRecord?.time === elapsedTime;
  const playerName = getPlayerName();

  const getWatermarkOptions = (): WatermarkOptions => ({
    date: maze.date,
    difficulty,
    time: elapsedTime,
    playerName,
  });

  const playClick = () => {
    // No-op for now, sound can be added later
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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm">
      <div className="glass-card neon-border-pink p-6 w-full max-w-md mx-4 relative animate-bounce-in">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center mb-6">
          <div className="text-6xl mb-4">🎉</div>
          <h2 className="text-2xl font-display neon-text-pink mb-2">恭喜完成！</h2>
          {isNewRecord && (
            <div className="inline-block px-3 py-1 bg-neon-yellow/20 border border-neon-yellow/50 rounded-full text-neon-yellow text-sm mb-2">
              🏆 新纪录！
            </div>
          )}
          <div className="text-5xl font-display neon-text-cyan my-4">
            {formatTime(elapsedTime)}
          </div>
          {bestRecord && bestRecord.time !== elapsedTime && (
            <div className="text-sm text-gray-400">
              最佳记录: <span className="text-neon-purple">{formatTime(bestRecord.time)}</span>
            </div>
          )}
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
            <div>难度: <span className="text-neon-purple">{maze.difficulty}</span></div>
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
            transform: scale(1.05);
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
