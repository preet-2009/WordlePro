import { Link } from 'wouter';
import { ArrowLeft, Trophy, Target, Flame, TrendingUp } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';

export default function Stats() {
  const userId = localStorage.getItem('userId') || `user_${Date.now()}`;
  
  const { data: stats, isLoading } = useQuery({
    queryKey: ['/api/stats', userId],
    queryFn: () => fetch(`/api/stats/${userId}`).then(res => res.json()),
  });

  if (isLoading) {
    return (
      <div className="screen-container">
        <div className="elegant-card max-w-md w-full">
          <div className="text-center">Loading your statistics...</div>
        </div>
      </div>
    );
  }

  const winRate = stats?.gamesPlayed > 0 ? Math.round((stats.gamesWon / stats.gamesPlayed) * 100) : 0;
  const avgGuesses = stats?.gamesWon > 0 ? (stats.totalGuesses / stats.gamesWon).toFixed(1) : '0.0';

  return (
    <div className="screen-container">
      <div className="elegant-card max-w-2xl w-full slide-in">
        <div className="flex items-center mb-6">
          <Link href="/">
            <button className="nav-button p-2 mr-4" data-testid="button-back">
              <ArrowLeft size={20} />
            </button>
          </Link>
          <h1 className="text-2xl font-bold">Your Statistics</h1>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="elegant-card text-center bg-secondary">
            <div className="flex justify-center mb-2">
              <Target className="w-6 h-6 text-primary" />
            </div>
            <div className="text-2xl font-bold" data-testid="stat-games-played">{stats?.gamesPlayed || 0}</div>
            <div className="text-sm text-muted-foreground">Games Played</div>
          </div>

          <div className="elegant-card text-center bg-secondary">
            <div className="flex justify-center mb-2">
              <Trophy className="w-6 h-6 text-yellow-500" />
            </div>
            <div className="text-2xl font-bold" data-testid="stat-win-rate">{winRate}%</div>
            <div className="text-sm text-muted-foreground">Win Rate</div>
          </div>

          <div className="elegant-card text-center bg-secondary">
            <div className="flex justify-center mb-2">
              <Flame className="w-6 h-6 text-orange-500" />
            </div>
            <div className="text-2xl font-bold" data-testid="stat-current-streak">{stats?.currentStreak || 0}</div>
            <div className="text-sm text-muted-foreground">Current Streak</div>
          </div>

          <div className="elegant-card text-center bg-secondary">
            <div className="flex justify-center mb-2">
              <TrendingUp className="w-6 h-6 text-green-500" />
            </div>
            <div className="text-2xl font-bold" data-testid="stat-avg-guesses">{avgGuesses}</div>
            <div className="text-sm text-muted-foreground">Avg Guesses</div>
          </div>
        </div>

        {/* Guess Distribution */}
        <div className="elegant-card bg-secondary">
          <h3 className="text-lg font-semibold mb-4 flex items-center">
            Guess Distribution
          </h3>
          <div className="space-y-2">
            {[1, 2, 3, 4, 5, 6].map((guessNum) => {
              const count = stats?.guessDistribution?.[guessNum] || 0;
              const maxCount = Math.max(...(Object.values(stats?.guessDistribution || {}) as number[]));
              const width = maxCount > 0 ? (count / maxCount) * 100 : 0;

              return (
                <div key={guessNum} className="flex items-center space-x-2">
                  <div className="w-4 text-sm font-medium">{guessNum}</div>
                  <div className="flex-1 bg-muted rounded h-6 relative overflow-hidden">
                    <div 
                      className="h-full bg-primary rounded transition-all duration-500 flex items-center justify-end pr-2"
                      style={{ width: `${width}%` }}
                      data-testid={`distribution-${guessNum}`}
                    >
                      {count > 0 && <span className="text-primary-foreground text-sm font-medium">{count}</span>}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Achievements Section */}
        <div className="elegant-card bg-secondary mt-6">
          <h3 className="text-lg font-semibold mb-4">Achievements</h3>
          <div className="grid grid-cols-2 gap-4">
            <div className={`p-3 rounded-lg border-2 ${stats?.maxStreak >= 5 ? 'border-yellow-500 bg-yellow-500/10' : 'border-muted bg-muted/50'}`}>
              <div className="text-center">
                <div className="text-2xl mb-1 text-yellow-500">★</div>
                <div className="text-sm font-medium">Hot Streak</div>
                <div className="text-xs text-muted-foreground">Win 5 in a row</div>
                <div className="text-sm">{stats?.maxStreak || 0}/5</div>
              </div>
            </div>

            <div className={`p-3 rounded-lg border-2 ${stats?.gamesPlayed >= 10 ? 'border-blue-500 bg-blue-500/10' : 'border-muted bg-muted/50'}`}>
              <div className="text-center">
                <div className="text-2xl mb-1 text-blue-500">⌘</div>
                <div className="text-sm font-medium">Dedicated</div>
                <div className="text-xs text-muted-foreground">Play 10 games</div>
                <div className="text-sm">{stats?.gamesPlayed || 0}/10</div>
              </div>
            </div>

            <div className={`p-3 rounded-lg border-2 ${winRate >= 80 ? 'border-green-500 bg-green-500/10' : 'border-muted bg-muted/50'}`}>
              <div className="text-center">
                <div className="text-2xl mb-1 text-green-500">♦</div>
                <div className="text-sm font-medium">Expert</div>
                <div className="text-xs text-muted-foreground">80% win rate</div>
                <div className="text-sm">{winRate}%</div>
              </div>
            </div>

            <div className={`p-3 rounded-lg border-2 ${stats?.gamesWon >= 50 ? 'border-purple-500 bg-purple-500/10' : 'border-muted bg-muted/50'}`}>
              <div className="text-center">
                <div className="text-2xl mb-1 text-purple-500">♔</div>
                <div className="text-sm font-medium">Champion</div>
                <div className="text-xs text-muted-foreground">Win 50 games</div>
                <div className="text-sm">{stats?.gamesWon || 0}/50</div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 text-center">
          <Link href="/select-mode">
            <button className="nav-button text-lg px-8 py-3" data-testid="button-play-again">
              Play Again
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
}