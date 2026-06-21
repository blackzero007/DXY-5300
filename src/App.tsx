import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { Navigation } from "@/components/Navigation";
import { GamePage } from "@/pages/GamePage";
import { BattlePage } from "@/pages/BattlePage";
import { LeaderboardPage } from "@/pages/LeaderboardPage";
import { HistoryPage } from "@/pages/HistoryPage";
import { AchievementsPage } from "@/pages/AchievementsPage";

export default function App() {
  return (
    <Router>
      <div className="w-full h-full">
        <Navigation />
        <Routes>
          <Route path="/" element={<GamePage />} />
          <Route path="/battle" element={<BattlePage />} />
          <Route path="/leaderboard" element={<LeaderboardPage />} />
          <Route path="/achievements" element={<AchievementsPage />} />
          <Route path="/history" element={<HistoryPage />} />
        </Routes>
      </div>
    </Router>
  );
}
