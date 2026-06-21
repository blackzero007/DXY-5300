import React, { useState, useEffect } from 'react';
import { Difficulty, LeaderboardType, DIFFICULTY_CONFIG, LeaderboardEntry } from '@/types';
import { getLeaderboard, getPlayerName, getFullLeaderboard } from '@/utils/storage';
import { formatTime, getTodayString } from '@/utils/dateUtils';
import { Trophy, Medal, Award, Calendar, TrendingUp, User } from 'lucide-react';
import { PlayerAvatar } from '@/components/PlayerAvatar';
import { getPlayerColor } from '@/lib/utils';

export const LeaderboardTable: React.FC = () => {
  const [type, setType] = useState<LeaderboardType>('daily');
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [playerName, setPlayerName] = useState<string>('');
  const [playerRankInfo, setPlayerRankInfo] = useState<{
    rank: number;
    entry: LeaderboardEntry | null;
    totalPlayers: number;
    adjacentEntries: LeaderboardEntry[];
  } | null>(null);

  useEffect(() => {
    const data = getLeaderboard(type, difficulty);
    setEntries(data);

    const name = getPlayerName();
    setPlayerName(name);

    const fullLeaderboard = getFullLeaderboard(type, difficulty);
    const playerIndex = fullLeaderboard.findIndex(e => e.playerName === name);

    if (playerIndex === -1) {
      setPlayerRankInfo(null);
    } else {
      const playerEntry = fullLeaderboard[playerIndex];
      const adjacent: LeaderboardEntry[] = [];
      if (playerIndex > 0) {
        adjacent.push(fullLeaderboard[playerIndex - 1]);
      }
      adjacent.push(playerEntry);
      if (playerIndex < fullLeaderboard.length - 1) {
        adjacent.push(fullLeaderboard[playerIndex + 1]);
      }

      setPlayerRankInfo({
        rank: playerEntry.rank,
        entry: playerEntry,
        totalPlayers: fullLeaderboard.length,
        adjacentEntries: adjacent,
      });
    }
  }, [type, difficulty]);

  const difficulties: Difficulty[] = ['easy', 'medium', 'hard'];
  const types: { value: LeaderboardType; label: string; icon: React.ReactNode }[] = [
    { value: 'daily', label: '日榜', icon: <Calendar className="w-4 h-4" /> },
    { value: 'weekly', label: '周榜', icon: <TrendingUp className="w-4 h-4" /> },
  ];

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Trophy className="w-6 h-6 text-yellow-400 drop-shadow-[0_0_10px_rgba(251,191,36,0.8)]" />;
      case 2:
        return <Medal className="w-5 h-5 text-gray-300 drop-shadow-[0_0_8px_rgba(209,213,219,0.6)]" />;
      case 3:
        return <Award className="w-5 h-5 text-amber-600 drop-shadow-[0_0_8px_rgba(217,119,6,0.6)]" />;
      default:
        return <span className="w-6 h-6 flex items-center justify-center text-gray-500 font-mono text-sm">{rank}</span>;
    }
  };

  const getRankStyle = (rank: number, isPlayer: boolean = false) => {
    if (isPlayer) {
      return 'bg-gradient-to-r from-neon-cyan/30 to-neon-purple/20 border-neon-cyan/50 shadow-[0_0_20px_rgba(0,255,255,0.3)]';
    }
    switch (rank) {
      case 1:
        return 'bg-gradient-to-r from-yellow-500/20 to-amber-500/10 border-yellow-500/30';
      case 2:
        return 'bg-gradient-to-r from-gray-400/20 to-gray-300/10 border-gray-400/30';
      case 3:
        return 'bg-gradient-to-r from-amber-600/20 to-orange-500/10 border-amber-600/30';
      default:
        return 'bg-dark-800/50 border-white/5';
    }
  };

  const isPlayerInTop10 = playerRankInfo && playerRankInfo.rank <= 10;
  const showMyRankSection = playerRankInfo && playerRankInfo.rank > 10;

  const renderEntry = (entry: LeaderboardEntry, index: number, isPlayer: boolean = false, keyPrefix: string = '') => {
    const playerColor = getPlayerColor(entry.playerName);
    return (
      <div
        key={`${keyPrefix}${entry.playerName}-${entry.rank}`}
        className={`
          flex items-center gap-4 p-4 rounded-lg border transition-all duration-300 relative overflow-hidden
          ${getRankStyle(entry.rank, isPlayer)}
          ${entry.rank <= 3 && !isPlayer ? 'animate-pulse-neon' : ''}
          ${isPlayer ? 'ring-2 ring-neon-cyan/50' : ''}
        `}
        style={{
          animationDelay: `${index * 100}ms`,
        }}
      >
        <div
          className="absolute left-0 top-0 bottom-0 w-1"
          style={{ backgroundColor: isPlayer ? '#00ffff' : playerColor }}
        />
        <div className="flex-shrink-0 pl-2">
          {isPlayer ? (
            <div className="w-6 h-6 flex items-center justify-center">
              <User className="w-5 h-5 text-neon-cyan" />
            </div>
          ) : (
            getRankIcon(entry.rank)
          )}
        </div>
        <PlayerAvatar playerName={entry.playerName} size="md" />
        <div className="flex-grow">
          <div className="flex items-center gap-2">
            <span className={`font-mono ${isPlayer ? 'text-neon-cyan font-bold' : 'text-white'}`}>
              {entry.playerName}
              {isPlayer && <span className="ml-2 text-xs text-neon-cyan/70">(我)</span>}
            </span>
            <span
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: isPlayer ? '#00ffff' : playerColor }}
            />
          </div>
          <div className="text-xs text-gray-500">
            {entry.date}
          </div>
        </div>
        <div className="text-right">
          <div className={`font-display text-xl ${isPlayer ? 'neon-text-cyan' : entry.rank === 1 ? 'neon-text-yellow' : entry.rank === 2 ? 'text-gray-300' : entry.rank === 3 ? 'text-amber-500' : 'neon-text-cyan'}`}>
            {formatTime(entry.time)}
          </div>
          {isPlayer && (
            <div className="text-xs text-gray-400 font-mono mt-1">
              第 {entry.rank} 名
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="w-full max-w-4xl mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-display neon-text-cyan mb-2">排行榜</h1>
        <p className="text-gray-400 font-mono text-sm">挑战最快通关时间！</p>
      </div>

      <div className="flex flex-wrap justify-center gap-4 mb-8">
        <div className="glass-card p-2 flex gap-1">
          {types.map((t) => (
            <button
              key={t.value}
              onClick={() => setType(t.value)}
              className={`
                flex items-center gap-2 px-4 py-2 rounded-lg font-mono text-sm transition-all duration-300
                ${type === t.value
                  ? 'bg-neon-cyan/20 text-neon-cyan shadow-neon-cyan'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
                }
              `}
            >
              {t.icon}
              {t.label}
            </button>
          ))}
        </div>

        <div className="glass-card p-2 flex gap-1">
          {difficulties.map((d) => (
            <button
              key={d}
              onClick={() => setDifficulty(d)}
              className={`
                px-4 py-2 rounded-lg font-mono text-sm transition-all duration-300
                ${difficulty === d
                  ? 'bg-neon-purple/20 text-neon-purple shadow-neon-purple'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
                }
              `}
            >
              {DIFFICULTY_CONFIG[d].label}
            </button>
          ))}
        </div>
      </div>

      <div className="glass-card neon-border-purple p-6">
        <div className="text-sm text-gray-400 font-mono mb-4">
          {type === 'daily' ? '今日' : '本周'} · {DIFFICULTY_CONFIG[difficulty].label} · {getTodayString()}
        </div>

        {entries.length === 0 ? (
          <div className="text-center py-16">
            <Trophy className="w-16 h-16 text-gray-600 mx-auto mb-4 opacity-30" />
            <p className="text-gray-500 font-mono">暂无记录</p>
            <p className="text-gray-600 text-sm mt-2">成为第一个完成挑战的玩家吧！</p>
          </div>
        ) : (
          <div className="space-y-2">
            {entries.map((entry, index) =>
              renderEntry(entry, index, entry.playerName === playerName, 'top-')
            )}

            {showMyRankSection && (
              <>
                <div className="flex items-center gap-4 py-2">
                  <div className="flex-grow h-px bg-gradient-to-r from-transparent via-neon-purple/30 to-transparent" />
                  <span className="text-xs text-gray-500 font-mono px-3">
                    · 我的排名 ·
                  </span>
                  <div className="flex-grow h-px bg-gradient-to-r from-transparent via-neon-purple/30 to-transparent" />
                </div>

                {playerRankInfo.adjacentEntries.map((entry, index) =>
                  renderEntry(entry, index, entry.playerName === playerName, 'my-')
                )}

                <div className="text-center text-xs text-gray-500 font-mono pt-2">
                  共 {playerRankInfo.totalPlayers} 位玩家参与排名
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
