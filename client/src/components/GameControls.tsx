import { useState } from "react";

interface GameControlsProps {
  wordLength: number;
  gameType: 'unlimited' | 'daily';
  onNewGame: (wordLength: number, gameType: 'unlimited' | 'daily') => void;
  onUseHint: () => void;
  hintsRemaining: number;
  gameStatus: string;
}

export function GameControls({ 
  wordLength, 
  gameType, 
  onNewGame, 
  onUseHint, 
  hintsRemaining, 
  gameStatus 
}: GameControlsProps) {
  const [selectedWordLength, setSelectedWordLength] = useState(wordLength);
  const [selectedGameType, setSelectedGameType] = useState(gameType);

  const handleNewGame = () => {
    onNewGame(selectedWordLength, selectedGameType);
  };

  return (
    <div className="mb-6">
      <div className="flex justify-center gap-2">
        <button
          onClick={handleNewGame}
          className="nav-button"
          data-testid="button-new-game"
        >
          🎮 New Game
        </button>
        <button
          onClick={onUseHint}
          disabled={hintsRemaining === 0 || gameStatus !== "playing"}
          className="nav-button disabled:opacity-50 disabled:cursor-not-allowed"
          data-testid="button-use-hint"
        >
          💡 Hint ({hintsRemaining})
        </button>
      </div>
    </div>
  );
}