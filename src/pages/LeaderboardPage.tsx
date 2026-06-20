import React from 'react';
import { LeaderboardTable } from '@/components/LeaderboardTable';

export const LeaderboardPage: React.FC = () => {
  return (
    <div className="w-full h-full pt-16 p-8 overflow-auto">
      <LeaderboardTable />
    </div>
  );
};
