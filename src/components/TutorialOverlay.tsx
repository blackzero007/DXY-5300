import React, { useState, useEffect, useRef, useCallback } from 'react';
import { ChevronRight, ChevronLeft, X, MapPin, Play, Trophy, Clock, Target } from 'lucide-react';
import { MazeCanvasRef, MarkerScreenPositions } from '@/components/MazeCanvas';

interface TutorialStep {
  id: number;
  title: string;
  description: string;
  icon: React.ReactNode;
  highlightArea?: {
    selector?: string;
    position: 'left' | 'right' | 'center' | 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  };
  spotlight?: boolean;
}

interface TutorialOverlayProps {
  canvasRef: React.RefObject<MazeCanvasRef | null>;
  onComplete: () => void;
  onSkip: () => void;
}

const tutorialSteps: TutorialStep[] = [
  {
    id: 1,
    title: '欢迎来到迷宫探险！',
    description: '每一局迷宫都有起点和终点。青色光点是你的出发点，粉色光点是目的地。你的任务是找到从起点到终点的路径。',
    icon: <MapPin className="w-8 h-8 text-neon-cyan" />,
    highlightArea: {
      position: 'center',
    },
    spotlight: true,
  },
  {
    id: 2,
    title: '拖拽绘制路径',
    description: '从青色起点开始，按住鼠标左键（或用手指触摸）并拖动，沿着可行的通道绘制路径，直到抵达粉色终点。路径不能穿过墙壁哦！',
    icon: <Play className="w-8 h-8 text-neon-purple" />,
    highlightArea: {
      position: 'center',
    },
    spotlight: true,
  },
  {
    id: 3,
    title: '计时器与难度',
    description: '左侧面板显示当前用时和历史最佳记录。可以选择不同的难度等级：简单(10×10)、中等(20×20)、困难(30×30)，难度越高迷宫越复杂！',
    icon: <Clock className="w-8 h-8 text-neon-pink" />,
    highlightArea: {
      position: 'left',
    },
    spotlight: false,
  },
  {
    id: 4,
    title: '完成后查看排行榜',
    description: '成功完成迷宫后，你的成绩会自动记录。点击顶部导航栏的"排行榜"可以查看每日和每周的排名，看看你能排第几名吧！',
    icon: <Trophy className="w-8 h-8 text-neon-yellow" />,
    highlightArea: {
      position: 'top-right',
    },
    spotlight: false,
  },
];

export const TutorialOverlay: React.FC<TutorialOverlayProps> = ({ canvasRef, onComplete, onSkip }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const [markerPositions, setMarkerPositions] = useState<MarkerScreenPositions | null>(null);
  const overlayRef = useRef<HTMLDivElement>(null);

  const updateMarkerPositions = useCallback(() => {
    if (canvasRef.current) {
      const positions = canvasRef.current.getMarkerScreenPositions();
      if (positions) {
        setMarkerPositions(positions);
      }
    }
  }, [canvasRef]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(true);
      updateMarkerPositions();
    }, 600);
    return () => clearTimeout(timer);
  }, [updateMarkerPositions]);

  useEffect(() => {
    window.addEventListener('resize', updateMarkerPositions);
    return () => window.removeEventListener('resize', updateMarkerPositions);
  }, [updateMarkerPositions]);

  useEffect(() => {
    if (currentStep === 0 || currentStep === 1) {
      const raf = requestAnimationFrame(() => {
        updateMarkerPositions();
      });
      return () => cancelAnimationFrame(raf);
    }
  }, [currentStep, updateMarkerPositions]);

  const step = tutorialSteps[currentStep];
  const isLastStep = currentStep === tutorialSteps.length - 1;
  const isFirstStep = currentStep === 0;

  const handleNext = () => {
    if (isLastStep) {
      handleComplete();
    } else {
      setCurrentStep(prev => prev + 1);
    }
  };

  const handlePrev = () => {
    if (!isFirstStep) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const handleComplete = () => {
    setIsVisible(false);
    setTimeout(() => onComplete(), 300);
  };

  const handleSkipClick = () => {
    setIsVisible(false);
    setTimeout(() => onSkip(), 300);
  };

  const getTooltipPosition = () => {
    switch (step.highlightArea?.position) {
      case 'left':
        return 'left-4 top-1/2 -translate-y-1/2 lg:left-72';
      case 'right':
        return 'right-4 top-1/2 -translate-y-1/2';
      case 'top-right':
        return 'right-4 top-20';
      case 'top-left':
        return 'left-4 top-20';
      case 'bottom-left':
        return 'left-4 bottom-4';
      case 'bottom-right':
        return 'right-4 bottom-4';
      case 'center':
      default:
        return 'left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2';
    }
  };

  const getTooltipMaxWidth = () => {
    switch (step.highlightArea?.position) {
      case 'left':
      case 'right':
        return 'max-w-sm';
      case 'center':
      default:
        return 'max-w-md';
    }
  };

  const startPos = markerPositions?.start;
  const endPos = markerPositions?.end;

  return (
    <div
      ref={overlayRef}
      className={`fixed inset-0 z-[100] transition-opacity duration-300 ${
        isVisible ? 'opacity-100' : 'opacity-0 pointer-events-none'
      }`}
    >
      <div className="absolute inset-0 bg-dark-900/80 backdrop-blur-sm" />

      {step.spotlight && startPos && endPos && (
        <div className="absolute inset-0 pointer-events-none">
          <svg className="absolute inset-0 w-full h-full">
            <defs>
              <mask id="spotlight-mask-start">
                <rect width="100%" height="100%" fill="white" />
                <circle
                  cx={startPos.x}
                  cy={startPos.y}
                  r="100"
                  fill="black"
                  className="animate-pulse"
                />
              </mask>
              <mask id="spotlight-mask-end">
                <rect width="100%" height="100%" fill="white" />
                <circle
                  cx={endPos.x}
                  cy={endPos.y}
                  r="100"
                  fill="black"
                  className="animate-pulse"
                />
              </mask>
            </defs>
            <rect
              width="100%"
              height="100%"
              fill="rgba(15, 23, 42, 0.4)"
              mask="url(#spotlight-mask-start)"
            />
            <rect
              width="100%"
              height="100%"
              fill="rgba(15, 23, 42, 0.4)"
              mask="url(#spotlight-mask-end)"
            />
          </svg>

          <div
            className="absolute w-16 h-16 rounded-full animate-ping opacity-30"
            style={{
              left: startPos.x - 32,
              top: startPos.y - 32,
              background: 'radial-gradient(circle, #22d3ee 0%, transparent 70%)',
            }}
          />
          <div
            className="absolute w-16 h-16 rounded-full animate-ping opacity-30"
            style={{
              left: endPos.x - 32,
              top: endPos.y - 32,
              background: 'radial-gradient(circle, #ec4899 0%, transparent 70%)',
              animationDelay: '0.5s',
            }}
          />

          <div
            className="absolute w-6 h-6 rounded-full border-4 border-neon-cyan animate-bounce"
            style={{
              left: startPos.x - 12,
              top: startPos.y - 12,
              boxShadow: '0 0 20px #22d3ee, 0 0 40px #22d3ee',
            }}
          />
          <div
            className="absolute w-6 h-6 rounded-full border-4 border-neon-pink animate-bounce"
            style={{
              left: endPos.x - 12,
              top: endPos.y - 12,
              boxShadow: '0 0 20px #ec4899, 0 0 40px #ec4899',
              animationDelay: '0.3s',
            }}
          />

          <div
            className="absolute text-xs font-mono text-neon-cyan neon-text-cyan whitespace-nowrap"
            style={{
              left: startPos.x - 24,
              top: startPos.y - 36,
            }}
          >
            起点（青色）
          </div>
          <div
            className="absolute text-xs font-mono text-neon-pink neon-text-pink whitespace-nowrap"
            style={{
              left: endPos.x - 24,
              top: endPos.y - 36,
            }}
          >
            终点（粉色）
          </div>
        </div>
      )}

      {step.highlightArea?.position === 'left' && (
        <div className="absolute left-0 top-16 bottom-0 w-64 lg:w-80 border-2 border-neon-cyan/50 rounded-r-2xl m-2 animate-pulse pointer-events-none"
          style={{ boxShadow: 'inset 0 0 30px rgba(34, 211, 238, 0.2)' }}
        />
      )}
      {step.highlightArea?.position === 'top-right' && (
        <div className="absolute right-4 top-4 px-4 py-2 border-2 border-neon-yellow/50 rounded-xl animate-pulse pointer-events-none"
          style={{ boxShadow: '0 0 30px rgba(250, 204, 21, 0.3)' }}
        >
          <span className="text-xs font-mono text-neon-yellow">排行榜</span>
        </div>
      )}

      <div
        className={`absolute ${getTooltipPosition()} ${getTooltipMaxWidth()} w-[calc(100%-2rem)] sm:w-auto`}
      >
        <div className="glass-card p-6 neon-border-purple relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-neon-cyan via-neon-purple to-neon-pink opacity-60" />

          <button
            onClick={handleSkipClick}
            className="absolute top-3 right-3 p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-all"
            aria-label="跳过教程"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex gap-4 mb-4">
            <div className="flex-shrink-0 w-14 h-14 rounded-xl bg-gradient-to-br from-neon-purple/30 to-neon-cyan/30 border border-neon-purple/50 flex items-center justify-center">
              {step.icon}
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-mono text-neon-purple bg-neon-purple/20 px-2 py-0.5 rounded">
                  步骤 {currentStep + 1} / {tutorialSteps.length}
                </span>
              </div>
              <h3 className="text-xl font-display neon-text-cyan">
                {step.title}
              </h3>
            </div>
          </div>

          <p className="text-gray-300 leading-relaxed mb-6">
            {step.description}
          </p>

          {currentStep === 1 && (
            <div className="mb-6 p-4 rounded-xl bg-white/5 border border-white/10">
              <div className="flex items-start gap-3">
                <Target className="w-5 h-5 text-neon-cyan flex-shrink-0 mt-0.5" />
                <div className="text-sm">
                  <div className="text-gray-200 font-mono mb-1">小提示</div>
                  <div className="text-gray-400">
                    可以随时按 <kbd className="px-1.5 py-0.5 bg-gray-700 rounded text-neon-cyan text-xs">Ctrl+Z</kbd> 撤销上一步，或使用键盘方向键移动。
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="flex justify-center gap-1.5 mb-5">
            {tutorialSteps.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentStep(idx)}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  idx === currentStep
                    ? 'w-8 bg-neon-cyan shadow-neon-cyan'
                    : idx < currentStep
                    ? 'w-4 bg-neon-purple/60'
                    : 'w-4 bg-gray-600'
                }`}
                aria-label={`跳转到步骤 ${idx + 1}`}
              />
            ))}
          </div>

          <div className="flex items-center justify-between gap-3">
            <button
              onClick={handleSkipClick}
              className="px-4 py-2 text-sm font-mono text-gray-400 hover:text-white hover:bg-white/5 rounded-lg transition-all"
            >
              跳过教程
            </button>

            <div className="flex items-center gap-2">
              <button
                onClick={handlePrev}
                disabled={isFirstStep}
                className={`p-2.5 rounded-lg transition-all ${
                  isFirstStep
                    ? 'text-gray-600 bg-gray-800/30 cursor-not-allowed'
                    : 'text-gray-300 bg-white/5 hover:bg-white/10 hover:text-white'
                }`}
                aria-label="上一步"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              <button
                onClick={handleNext}
                className="flex items-center gap-2 px-5 py-2.5 rounded-lg font-mono font-bold transition-all btn-neon-cyan"
              >
                <span>{isLastStep ? '开始游戏' : '下一步'}</span>
                {!isLastStep && <ChevronRight className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
