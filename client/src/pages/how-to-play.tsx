import { Link } from 'wouter';
import { ArrowLeft, CheckCircle, X, AlertCircle } from 'lucide-react';

export default function HowToPlay() {
  return (
    <div className="screen-container">
      <div className="elegant-card max-w-3xl w-full slide-in">
        <div className="flex items-center mb-6">
          <Link href="/">
            <button className="nav-button p-2 mr-4" data-testid="button-back">
              <ArrowLeft size={20} />
            </button>
          </Link>
          <h1 className="text-2xl font-bold">How to Play</h1>
        </div>

        <div className="space-y-8">
          {/* Basic Rules */}
          <section>
            <h2 className="text-xl font-semibold mb-4 flex items-center">
              Game Rules
            </h2>
            <div className="elegant-card bg-secondary">
              <ul className="space-y-2 text-sm">
                <li>• Guess the hidden word in 6 attempts or less</li>
                <li>• Each guess must be a valid word from the Oxford dictionary</li>
                <li>• After each guess, letter colors will show how close you are</li>
                <li>• Choose from 5, 6, or 7-letter words for different difficulty levels</li>
                <li>• Play unlimited games or take on the daily challenge</li>
              </ul>
            </div>
          </section>

          {/* Color Guide */}
          <section>
            <h2 className="text-xl font-semibold mb-4 flex items-center">
              Color Guide
            </h2>
            <div className="space-y-3">
              <div className="elegant-card bg-secondary flex items-center space-x-4">
                <div className="game-tile correct">W</div>
                <div>
                  <div className="font-medium text-green-400">Green - Correct</div>
                  <div className="text-sm text-muted-foreground">Letter is in the word and in the right position</div>
                </div>
              </div>

              <div className="elegant-card bg-secondary flex items-center space-x-4">
                <div className="game-tile present">O</div>
                <div>
                  <div className="font-medium text-yellow-500">Yellow - Present</div>
                  <div className="text-sm text-muted-foreground">Letter is in the word but in the wrong position</div>
                </div>
              </div>

              <div className="elegant-card bg-secondary flex items-center space-x-4">
                <div className="game-tile absent">R</div>
                <div>
                  <div className="font-medium text-muted-foreground">Gray - Absent</div>
                  <div className="text-sm text-muted-foreground">Letter is not in the word anywhere</div>
                </div>
              </div>
            </div>
          </section>

          {/* Example Game */}
          <section>
            <h2 className="text-xl font-semibold mb-4 flex items-center">
              Example Game
            </h2>
            <div className="elegant-card bg-secondary">
              <p className="text-sm mb-4">Let's say the hidden word is <strong>"PLANT"</strong></p>
              
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <div className="flex space-x-1">
                    <div className="game-tile absent">A</div>
                    <div className="game-tile absent">D</div>
                    <div className="game-tile absent">O</div>
                    <div className="game-tile absent">R</div>
                    <div className="game-tile absent">E</div>
                  </div>
                  <span className="text-sm">1st guess: ADORE - No letters match</span>
                </div>

                <div className="flex items-center space-x-2">
                  <div className="flex space-x-1">
                    <div className="game-tile present">P</div>
                    <div className="game-tile absent">I</div>
                    <div className="game-tile absent">L</div>
                    <div className="game-tile absent">O</div>
                    <div className="game-tile present">T</div>
                  </div>
                  <span className="text-sm">2nd guess: PILOT - P and T are in the word, wrong positions</span>
                </div>

                <div className="flex items-center space-x-2">
                  <div className="flex space-x-1">
                    <div className="game-tile correct">P</div>
                    <div className="game-tile correct">L</div>
                    <div className="game-tile correct">A</div>
                    <div className="game-tile correct">N</div>
                    <div className="game-tile correct">T</div>
                  </div>
                  <span className="text-sm">3rd guess: PLANT - Perfect! All letters correct</span>
                </div>
              </div>
            </div>
          </section>

          {/* Strategy Tips */}
          <section>
            <h2 className="text-xl font-semibold mb-4 flex items-center">
              Pro Tips & Strategy
            </h2>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="elegant-card bg-secondary">
                <h3 className="font-semibold mb-2">Starting Words</h3>
                <ul className="text-sm space-y-1">
                  <li>• Use words with common vowels (A, E, I, O, U)</li>
                  <li>• Include frequent consonants (R, S, T, L, N)</li>
                  <li>• Good starters: ARISE, AUDIO, STORE</li>
                  <li>• Avoid repeated letters in first guess</li>
                </ul>
              </div>

              <div className="elegant-card bg-secondary">
                <h3 className="font-semibold mb-2">Advanced Strategy</h3>
                <ul className="text-sm space-y-1">
                  <li>• Eliminate common letters first</li>
                  <li>• Pay attention to letter frequency</li>
                  <li>• Use yellow letters in different positions</li>
                  <li>• Don't forget about letter patterns</li>
                </ul>
              </div>
            </div>
          </section>

          {/* Game Modes */}
          <section>
            <h2 className="text-xl font-semibold mb-4 flex items-center">
              Game Modes
            </h2>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="elegant-card bg-secondary">
                <h3 className="font-semibold mb-2 flex items-center">
                  Daily Challenge
                </h3>
                <ul className="text-sm space-y-1">
                  <li>• One puzzle per day for each word length</li>
                  <li>• Compare your progress with others</li>
                  <li>• Perfect for building consistent habits</li>
                  <li>• Track your daily streak</li>
                </ul>
              </div>

              <div className="elegant-card bg-secondary">
                <h3 className="font-semibold mb-2 flex items-center">
                  Unlimited Mode
                </h3>
                <ul className="text-sm space-y-1">
                  <li>• Play as many puzzles as you want</li>
                  <li>• Perfect for practice and skill building</li>
                  <li>• Try different word lengths</li>
                  <li>• Build up your statistics</li>
                </ul>
              </div>
            </div>
          </section>

          {/* Features */}
          <section>
            <h2 className="text-xl font-semibold mb-4 flex items-center">
              Special Features
            </h2>
            <div className="elegant-card bg-secondary">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <h3 className="font-semibold mb-2">Hint System</h3>
                  <p className="text-sm text-muted-foreground">Get up to 3 hints per game to help you solve challenging words</p>
                </div>
                <div>
                  <h3 className="font-semibold mb-2">Statistics</h3>
                  <p className="text-sm text-muted-foreground">Track your progress, win rate, and guess distribution</p>
                </div>
                <div>
                  <h3 className="font-semibold mb-2">Mobile Friendly</h3>
                  <p className="text-sm text-muted-foreground">Optimized for both desktop and mobile play</p>
                </div>
                <div>
                  <h3 className="font-semibold mb-2">Oxford Dictionary</h3>
                  <p className="text-sm text-muted-foreground">Complete word database with authentic dictionary words</p>
                </div>
              </div>
            </div>
          </section>
        </div>

        <div className="mt-8 text-center">
          <Link href="/select-mode">
            <button className="nav-button text-lg px-8 py-3" data-testid="button-start-playing">
              Start Playing Now
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
}