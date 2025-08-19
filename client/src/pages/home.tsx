import { Link } from 'wouter';

export default function Home() {
  return (
    <div className="screen-container">
      <div className="elegant-card max-w-md w-full text-center slide-in">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-4 bg-gradient-to-r from-yellow-400 via-orange-500 to-purple-500 bg-clip-text text-transparent">
            Wordle
          </h1>
          <p className="text-lg text-muted-foreground">
            Challenge yourself with unlimited word puzzles
          </p>
        </div>

        <div className="space-y-4">
          <Link href="/select-mode">
            <button className="nav-button w-full text-lg py-4" data-testid="button-play">
              Start Playing
            </button>
          </Link>
          
          <Link href="/stats">
            <button className="nav-button w-full" data-testid="button-stats">
              My Statistics
            </button>
          </Link>
          
          <Link href="/how-to-play">
            <button className="nav-button w-full" data-testid="button-how-to-play">
              How to Play
            </button>
          </Link>
        </div>

        <div className="mt-8 text-sm text-muted-foreground">
          <p>Presented by PreetCRE</p>
        </div>
      </div>
    </div>
  );
}