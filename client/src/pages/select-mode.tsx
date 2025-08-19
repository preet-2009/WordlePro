import { Link } from 'wouter';
import { ArrowLeft } from 'lucide-react';

export default function SelectMode() {
  return (
    <div className="screen-container">
      <div className="elegant-card max-w-lg w-full slide-in">
        <div className="flex items-center mb-6">
          <Link href="/">
            <button className="nav-button p-2 mr-4" data-testid="button-back">
              <ArrowLeft size={20} />
            </button>
          </Link>
          <h1 className="text-2xl font-bold">Choose Game Mode</h1>
        </div>

        <div className="space-y-6">
          <div className="elegant-card bg-secondary hover:bg-secondary/80 transition-colors">
            <h2 className="text-xl font-semibold mb-2">Daily Challenge</h2>
            <p className="text-sm text-muted-foreground mb-4">
              One puzzle per day for each word length. Compare your progress with others!
            </p>
            <div className="space-y-2">
              <Link href="/select-length?mode=daily">
                <button className="nav-button w-full" data-testid="button-daily-challenge">
                  Play Daily Challenge
                </button>
              </Link>
            </div>
          </div>

          <div className="elegant-card bg-secondary hover:bg-secondary/80 transition-colors">
            <h2 className="text-xl font-semibold mb-2">Unlimited Mode</h2>
            <p className="text-sm text-muted-foreground mb-4">
              Play as many puzzles as you want. Perfect for practice and improving your skills!
            </p>
            <div className="space-y-2">
              <Link href="/select-length?mode=unlimited">
                <button className="nav-button w-full" data-testid="button-unlimited-mode">
                  Play Unlimited
                </button>
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-8 text-center">
          <p className="text-sm text-muted-foreground">
            Both modes feature words from the complete Oxford dictionary
          </p>
        </div>
      </div>
    </div>
  );
}