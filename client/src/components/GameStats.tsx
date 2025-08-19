import { useQuery } from "@tanstack/react-query";
import { GameStats as GameStatsType } from "@shared/schema";

export function GameStats() {
  const userId = localStorage.getItem('userId') || `user_${Date.now()}`;
  
  const { data: stats, isLoading } = useQuery<GameStatsType>({
    queryKey: ['/api/stats', userId],
    enabled: !!userId,
  });

  if (isLoading) {
    return (
      <div className="tech-glass rounded-xl p-6">
        <h3 className="text-lg font-orbitron text-tech-cyan mb-4 flex items-center">
          <i className="fas fa-trophy mr-2"></i>Statistics
        </h3>
        <div className="animate-pulse">
          <div className="grid grid-cols-2 gap-4">
            {Array.from({ length: 4 }, (_, i) => (
              <div key={i} className="text-center">
                <div className="h-8 bg-tech-gray rounded mb-2"></div>
                <div className="h-4 bg-tech-gray rounded"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const winRate = stats && stats.gamesPlayed > 0 
    ? Math.round((stats.gamesWon / stats.gamesPlayed) * 100)
    : 0;

  const guessDistribution = stats?.guessDistribution 
    ? JSON.parse(stats.guessDistribution)
    : { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 };

  const maxGuessCount = Math.max(...Object.values(guessDistribution).map(Number), 1);

  return (
    <div className="tech-glass rounded-xl p-6">
      <h3 className="text-lg font-orbitron text-tech-cyan mb-4 flex items-center">
        <i className="fas fa-trophy mr-2"></i>Statistics
      </h3>
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="text-center">
          <div className="text-2xl font-bold text-tech-cyan" data-testid="text-games-played">
            {stats?.gamesPlayed || 0}
          </div>
          <div className="text-xs text-gray-400">Games Played</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-tech-green" data-testid="text-win-rate">
            {winRate}%
          </div>
          <div className="text-xs text-gray-400">Win Rate</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-tech-blue" data-testid="text-current-streak">
            {stats?.currentStreak || 0}
          </div>
          <div className="text-xs text-gray-400">Current Streak</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-purple-400" data-testid="text-max-streak">
            {stats?.maxStreak || 0}
          </div>
          <div className="text-xs text-gray-400">Max Streak</div>
        </div>
      </div>
      
      {/* Guess Distribution */}
      <div className="mt-6">
        <h4 className="text-sm font-orbitron text-tech-cyan mb-3">Guess Distribution</h4>
        <div className="space-y-1">
          {Object.entries(guessDistribution).map(([attempt, count]) => {
            const percentage = maxGuessCount > 0 ? (Number(count) / maxGuessCount) * 100 : 0;
            return (
              <div key={attempt} className="flex items-center gap-2">
                <span className="text-xs w-4">{attempt}</span>
                <div className="flex-1 bg-tech-gray rounded-full h-4">
                  <div 
                    className="bg-tech-green h-4 rounded-full transition-all duration-500" 
                    style={{ width: `${Math.max(percentage, 8)}%` }}
                    data-testid={`bar-attempt-${attempt}`}
                  ></div>
                </div>
                <span className="text-xs text-gray-400 w-6">{Number(count)}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
