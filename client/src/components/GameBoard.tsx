import { GameAttempt } from "@shared/schema";
import { useState, useEffect } from "react";

interface GameBoardProps {
  attempts: GameAttempt[];
  currentGuess: string;
  currentAttempt: number;
  wordLength: number;
  maxAttempts: number;
  gameStatus: string;
}

export function GameBoard({ 
  attempts, 
  currentGuess, 
  currentAttempt, 
  wordLength, 
  maxAttempts, 
  gameStatus 
}: GameBoardProps) {
  const [blinkingRow, setBlinkingRow] = useState<number | null>(null);

  // Check for absent letters in the latest attempt and trigger blinking
  useEffect(() => {
    if (attempts.length > 0) {
      const latestAttempt = attempts[attempts.length - 1];
      // Blink if there are any absent letters (grey) in the row
      const hasAbsentLetters = latestAttempt.results.some(result => result.status === 'absent');
      
      if (hasAbsentLetters) {
        setBlinkingRow(attempts.length - 1);
        // Remove blinking after animation completes
        const timer = setTimeout(() => setBlinkingRow(null), 1000);
        return () => clearTimeout(timer);
      }
    }
  }, [attempts]);
  
  const renderTile = (letter: string, status?: 'correct' | 'present' | 'absent', isCurrentGuess = false) => {
    let bgColor = "bg-background border-border";
    let textColor = "text-foreground";
    
    if (status === 'correct') {
      bgColor = "bg-green-600 border-green-500";
      textColor = "text-white";
    } else if (status === 'present') {
      bgColor = "bg-yellow-600 border-yellow-500";
      textColor = "text-white";
    } else if (status === 'absent') {
      bgColor = "bg-gray-600 border-gray-500";
      textColor = "text-white";
    } else if (isCurrentGuess && letter) {
      bgColor = "bg-primary/10 border-primary";
      textColor = "text-foreground";
    } else if (isCurrentGuess) {
      bgColor = "bg-background border-border animate-pulse";
      textColor = "text-muted-foreground";
    }
    
    return (
      <div 
        className={`w-14 h-14 border-2 rounded-md flex items-center justify-center text-2xl font-bold transition-all ${bgColor} ${textColor}`}
        data-testid={`tile-${letter || 'empty'}`}
      >
        {letter}
      </div>
    );
  };

  const renderRow = (rowIndex: number) => {
    const tiles = [];
    
    if (rowIndex < attempts.length) {
      // Completed attempt
      const attempt = attempts[rowIndex];
      for (let i = 0; i < wordLength; i++) {
        const letter = attempt.guess[i];
        const status = attempt.results[i]?.status;
        tiles.push(<div key={`${rowIndex}-${i}`}>{renderTile(letter, status)}</div>);
      }
    } else if (rowIndex === currentAttempt && gameStatus === "playing") {
      // Current guess row
      for (let i = 0; i < wordLength; i++) {
        const letter = currentGuess[i] || "";
        tiles.push(<div key={`${rowIndex}-${i}`}>{renderTile(letter, undefined, true)}</div>);
      }
    } else {
      // Empty row
      for (let i = 0; i < wordLength; i++) {
        tiles.push(<div key={`${rowIndex}-${i}`}>{renderTile("")}</div>);
      }
    }
    
    const isBlinking = blinkingRow === rowIndex;
    
    return (
      <div 
        key={rowIndex} 
        className={`flex justify-center gap-2 ${isBlinking ? 'row-blink' : ''}`} 
        data-testid={`row-${rowIndex}`}
      >
        {tiles}
      </div>
    );
  };

  return (
    <div className="flex flex-col items-center space-y-3">
      <div className="space-y-2" data-testid="game-grid">
        {Array.from({ length: maxAttempts }, (_, i) => renderRow(i))}
      </div>
      
      <div className="text-center mt-4">
        <div className="text-muted-foreground text-sm" data-testid="text-game-status">
          {gameStatus === "playing" 
            ? "Enter your guess..." 
            : gameStatus === "won" 
            ? "🎉 Congratulations! You won!" 
            : "Game over! Try again?"}
        </div>
        <div className="flex items-center justify-center space-x-4 text-xs text-muted-foreground mt-2">
          <span>Attempts: <span className="text-primary font-bold" data-testid="text-current-attempt">{currentAttempt}</span>/{maxAttempts}</span>
          <span>Word: <span className="text-primary font-bold" data-testid="text-word-length">{wordLength}</span> letters</span>
        </div>
      </div>
    </div>
  );
}
