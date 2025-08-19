import { GameState } from "@shared/schema";

interface GameCompleteModalProps {
  isOpen: boolean;
  onClose: () => void;
  gameState: GameState;
  gameTime: number;
  onPlayAgain: () => void;
}

export function GameCompleteModal({ 
  isOpen, 
  onClose, 
  gameState, 
  gameTime, 
  onPlayAgain 
}: GameCompleteModalProps) {
  if (!isOpen) return null;

  const formatTime = (ms: number) => {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const shareResult = () => {
    const attempts = gameState.attempts.length;
    const maxAttempts = gameState.maxAttempts;
    const result = gameState.gameStatus === "won" ? `${attempts}/${maxAttempts}` : "X/6";
    
    let grid = "";
    gameState.attempts.forEach(attempt => {
      attempt.results.forEach(result => {
        if (result.status === 'correct') {
          grid += "🟩";
        } else if (result.status === 'present') {
          grid += "🟨";
        } else {
          grid += "⬛";
        }
      });
      grid += "\n";
    });
    
    const shareText = `TechWordle ${gameState.wordLength}-letter ${result}\n\n${grid}\nTime: ${formatTime(gameTime)}\n\nPlay at: ${window.location.href}`;
    
    if (navigator.share) {
      navigator.share({
        title: 'TechWordle Result',
        text: shareText,
      });
    } else {
      navigator.clipboard.writeText(shareText);
      // You could add a toast here to indicate text was copied
    }
  };

  const accuracy = gameState.attempts.length > 0 
    ? Math.round((gameState.attempts.reduce((acc, attempt) => {
        const correctLetters = attempt.results.filter(r => r.status === 'correct').length;
        return acc + (correctLetters / gameState.wordLength);
      }, 0) / gameState.attempts.length) * 100)
    : 0;

  return (
    <div 
      className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50"
      onClick={onClose}
      data-testid="modal-game-complete"
    >
      <div 
        className="tech-glass rounded-xl p-8 max-w-md w-full mx-4 animate-float"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="text-center">
          <div className="text-6xl mb-4">
            {gameState.gameStatus === "won" ? "🎉" : "😔"}
          </div>
          <h2 className="text-2xl font-orbitron font-bold text-tech-cyan mb-4">
            {gameState.gameStatus === "won" ? "Congratulations!" : "Game Over!"}
          </h2>
          <p className="text-gray-300 mb-6">
            {gameState.gameStatus === "won" 
              ? `You solved the puzzle in ${gameState.attempts.length} attempts!`
              : `The word was: ${gameState.targetWord}`
            }
          </p>
          
          <div className="grid grid-cols-3 gap-4 mb-6 text-center">
            <div>
              <div className="text-xl font-bold text-tech-cyan" data-testid="text-final-attempts">
                {gameState.gameStatus === "won" ? gameState.attempts.length : "X"}
              </div>
              <div className="text-xs text-gray-400">Attempts</div>
            </div>
            <div>
              <div className="text-xl font-bold text-tech-green" data-testid="text-final-accuracy">
                {accuracy}%
              </div>
              <div className="text-xs text-gray-400">Accuracy</div>
            </div>
            <div>
              <div className="text-xl font-bold text-tech-blue" data-testid="text-final-time">
                {formatTime(gameTime)}
              </div>
              <div className="text-xs text-gray-400">Time</div>
            </div>
          </div>
          
          <div className="flex gap-3">
            <button
              className="flex-1 bg-tech-green hover:bg-tech-green/80 text-white py-3 rounded-lg font-bold transition-all"
              onClick={() => {
                onPlayAgain();
                onClose();
              }}
              data-testid="button-play-again"
            >
              Play Again
            </button>
            <button
              className="flex-1 bg-tech-blue hover:bg-tech-blue/80 text-white py-3 rounded-lg font-bold transition-all"
              onClick={shareResult}
              data-testid="button-share-result"
            >
              Share
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
