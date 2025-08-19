import { Link, useLocation } from 'wouter';
import { ArrowLeft, Zap, Clock, Brain } from 'lucide-react';
import { useMemo } from 'react';

export default function SelectLength() {
  const [location] = useLocation();
  const searchParams = new URLSearchParams(location.split('?')[1] || '');
  const mode = searchParams.get('mode') || 'unlimited';

  const modeConfig = useMemo(() => {
    return {
      daily: {
        title: 'Daily Challenge',
        description: 'One puzzle per day for each length',
        icon: Clock
      },
      unlimited: {
        title: 'Unlimited Mode',  
        description: 'Play as many as you want',
        icon: Zap
      }
    };
  }, []);

  const difficulties = [
    {
      length: 5,
      title: '5 Letters',
      description: 'Perfect for beginners',
      difficulty: 'Easy',
      color: 'text-green-500',
      examples: 'HOUSE, PLANT, MUSIC'
    },
    {
      length: 6,
      title: '6 Letters',
      description: 'Moderate challenge',
      difficulty: 'Medium',
      color: 'text-yellow-500',
      examples: 'GARDEN, FRANCE, PYTHON'
    },
    {
      length: 7,
      title: '7 Letters',
      description: 'Expert level',
      difficulty: 'Hard',
      color: 'text-red-500',
      examples: 'JOURNEY, EXAMPLE, SCIENCE'
    }
  ];

  return (
    <div className="screen-container">
      <div className="elegant-card max-w-2xl w-full slide-in">
        <div className="flex items-center mb-6">
          <Link href="/select-mode">
            <button className="nav-button p-2 mr-4" data-testid="button-back">
              <ArrowLeft size={20} />
            </button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold">{modeConfig[mode as keyof typeof modeConfig]?.title}</h1>
            <p className="text-muted-foreground">{modeConfig[mode as keyof typeof modeConfig]?.description}</p>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {difficulties.map((difficulty) => (
            <Link key={difficulty.length} href={`/game?mode=${mode}&length=${difficulty.length}`}>
              <div className="elegant-card hover:scale-105 cursor-pointer group" data-testid={`card-length-${difficulty.length}`}>
                <div className="text-center">
                  <div className={`text-3xl font-bold mb-2 ${difficulty.color}`}>{difficulty.length}</div>
                  <h3 className="text-xl font-semibold mb-1">{difficulty.title}</h3>
                  <p className="text-sm text-muted-foreground mb-2">{difficulty.description}</p>
                  <div className={`inline-block px-3 py-1 rounded-full text-xs font-medium mb-3 ${difficulty.color} bg-secondary`}>
                    {difficulty.difficulty}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Examples: {difficulty.examples}
                  </p>
                </div>
              </div>
            </Link>
          ))}
        </div>

        <div className="mt-8 p-4 bg-secondary/50 rounded-lg">
          <div className="flex items-center mb-2">
            <Brain className="w-5 h-5 mr-2 text-primary" />
            <span className="font-medium">Pro Tips:</span>
          </div>
          <ul className="text-sm text-muted-foreground space-y-1">
            <li>• Start with common vowels (A, E, I, O, U)</li>
            <li>• Use frequent consonants (R, S, T, L, N)</li>
            <li>• Pay attention to letter positions and patterns</li>
            <li>• Use the hint system if you get stuck!</li>
          </ul>
        </div>
      </div>
    </div>
  );
}