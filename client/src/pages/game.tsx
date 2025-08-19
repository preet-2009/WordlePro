import { useState, useEffect, useCallback } from "react";
import { useLocation, Link } from "wouter";
import { ArrowLeft } from "lucide-react";
import { GameBoard } from "@/components/GameBoard";
import { VirtualKeyboard } from "@/components/VirtualKeyboard";
import { GameStats } from "@/components/GameStats";
import { GameControls } from "@/components/GameControls";
import { GameCompleteModal } from "@/components/GameCompleteModal";
import { useToast } from "@/hooks/use-toast";
import { GameState, GuessResult } from "@shared/schema";
import { validateGuess, getLetterStatuses } from "@/lib/gameLogic";

export default function Game() {
  const { toast } = useToast();
  const [location] = useLocation();
  const searchParams = new URLSearchParams(location.split('?')[1] || '');
  const mode = (searchParams.get('mode') as 'unlimited' | 'daily') || 'unlimited';
  const length = parseInt(searchParams.get('length') || '5');
  
  const [gameState, setGameState] = useState<GameState>({
    currentAttempt: 0,
    maxAttempts: 6,
    currentGuess: "",
    attempts: [],
    gameStatus: "playing",
    targetWord: "",
    wordLength: length,
    gameType: mode,
    startTime: Date.now(),
    hintsUsed: 0,
    hintsRemaining: 3,
  });

  const [sessionId, setSessionId] = useState<string>("");
  const [showCompleteModal, setShowCompleteModal] = useState(false);
  const [gameTime, setGameTime] = useState(0);
  const [letterStatuses, setLetterStatuses] = useState<Record<string, 'correct' | 'present' | 'absent' | 'unused'>>({});

  // Initialize game on component mount
  useEffect(() => {
    if (!sessionId) {
      createNewGame(length, mode);
    }
  }, []);

  // Timer effect
  useEffect(() => {
    if (gameState.gameStatus === "playing") {
      const interval = setInterval(() => {
        setGameTime(Date.now() - gameState.startTime);
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [gameState.gameStatus, gameState.startTime]);

  // Format time as MM:SS
  const formatTime = (ms: number) => {
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  // Create new game session
  const createNewGame = async (wordLength: number, gameType: 'unlimited' | 'daily') => {
    try {
      const userId = localStorage.getItem('userId') || `user_${Date.now()}`;
      if (!localStorage.getItem('userId')) {
        localStorage.setItem('userId', userId);
      }

      const response = await fetch('/api/game/new', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          wordLength,
          gameType,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message);
      }

      const session = await response.json();
      setSessionId(session.id);
      setGameState({
        currentAttempt: 0,
        maxAttempts: 6,
        currentGuess: "",
        attempts: [],
        gameStatus: "playing",
        targetWord: "",
        wordLength,
        gameType,
        startTime: Date.now(),
        hintsUsed: 0,
        hintsRemaining: 3,
      });
      setGameTime(0);
      setLetterStatuses({});
      setShowCompleteModal(false);
      
      toast({
        title: "New Game Started",
        description: `${wordLength}-letter ${gameType} game created!`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to create new game",
        variant: "destructive",
      });
    }
  };

  // Submit guess
  const submitGuess = async () => {
    if (!sessionId) return;
    if (gameState.currentGuess.length !== gameState.wordLength) {
      toast({
        title: "Invalid Guess",
        description: `Guess must be ${gameState.wordLength} letters long`,
        variant: "destructive",
      });
      return;
    }

    try {
      const response = await fetch(`/api/game/${sessionId}/guess`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ guess: gameState.currentGuess }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message);
      }

      const result = await response.json();
      
      const newAttempt = {
        guess: gameState.currentGuess.toUpperCase(),
        results: result.results,
        timestamp: Date.now(),
      };

      const newAttempts = [...gameState.attempts, newAttempt];
      const newLetterStatuses = getLetterStatuses(newAttempts);

      setGameState(prev => ({
        ...prev,
        attempts: newAttempts,
        currentAttempt: prev.currentAttempt + 1,
        currentGuess: "",
        gameStatus: result.gameStatus,
        targetWord: result.targetWord || "",
      }));

      setLetterStatuses(newLetterStatuses);

      if (result.gameStatus === "won") {
        setTimeout(() => setShowCompleteModal(true), 500);
        toast({
          title: "Congratulations!",
          description: `You won in ${result.attempts} attempts!`,
        });
      } else if (result.gameStatus === "lost") {
        setTimeout(() => setShowCompleteModal(true), 500);
        toast({
          title: "Game Over",
          description: `The word was: ${result.targetWord}`,
          variant: "destructive",
        });
      }

    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to submit guess",
        variant: "destructive",
      });
    }
  };

  // Handle letter input
  const handleLetterInput = useCallback((letter: string) => {
    if (gameState.gameStatus !== "playing") return;
    if (gameState.currentGuess.length >= gameState.wordLength) return;
    
    setGameState(prev => ({
      ...prev,
      currentGuess: prev.currentGuess + letter.toUpperCase(),
    }));
  }, [gameState.gameStatus, gameState.currentGuess.length, gameState.wordLength]);

  // Handle delete letter
  const handleDeleteLetter = useCallback(() => {
    if (gameState.gameStatus !== "playing") return;
    
    setGameState(prev => ({
      ...prev,
      currentGuess: prev.currentGuess.slice(0, -1),
    }));
  }, [gameState.gameStatus]);

  // Handle keyboard events
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (gameState.gameStatus !== "playing") return;
      
      if (e.key === "Enter") {
        submitGuess();
      } else if (e.key === "Backspace") {
        handleDeleteLetter();
      } else if (/^[A-Za-z]$/.test(e.key)) {
        handleLetterInput(e.key);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [gameState.gameStatus, handleLetterInput, handleDeleteLetter, submitGuess]);

  // Use hint
  const useHint = async () => {
    if (!sessionId || gameState.hintsRemaining <= 0) return;

    try {
      const response = await fetch(`/api/game/${sessionId}/hint`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message);
      }

      const result = await response.json();
      
      setGameState(prev => ({
        ...prev,
        hintsUsed: prev.hintsUsed + 1,
        hintsRemaining: result.hintsRemaining,
      }));

      toast({
        title: "Hint",
        description: result.hint,
      });

    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to get hint",
        variant: "destructive",
      });
    }
  };



  return (
    <div className="screen-container slide-in">
      <div className="elegant-card max-w-6xl w-full mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center">
            <Link href={`/select-length?mode=${mode}`}>
              <button className="nav-button p-2 mr-4" data-testid="button-back">
                <ArrowLeft size={20} />
              </button>
            </Link>
            <div>
              <h1 className="text-2xl font-bold">
                {length} Letters • {mode === 'daily' ? 'Daily Challenge' : 'Unlimited Mode'}
              </h1>
              <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                <span>Time: <span className="text-primary font-mono" data-testid="text-game-timer">{formatTime(gameTime)}</span></span>
                <span>Hints: {gameState.hintsRemaining}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Game Controls */}
        <GameControls
          wordLength={gameState.wordLength}
          gameType={gameState.gameType}
          onNewGame={createNewGame}
          onUseHint={useHint}
          hintsRemaining={gameState.hintsRemaining}
          gameStatus={gameState.gameStatus}
        />

        {/* Game Board */}
        <div className="flex justify-center mb-8">
          <div className="w-full max-w-md md:max-w-lg">
            <GameBoard
              attempts={gameState.attempts}
              currentGuess={gameState.currentGuess}
              currentAttempt={gameState.currentAttempt}
              wordLength={gameState.wordLength}
              maxAttempts={gameState.maxAttempts}
              gameStatus={gameState.gameStatus}
            />
          </div>
        </div>

        {/* Virtual Keyboard */}
        <VirtualKeyboard
          onLetterClick={handleLetterInput}
          onDeleteClick={handleDeleteLetter}
          onEnterClick={submitGuess}
          letterStatuses={letterStatuses}
          disabled={gameState.gameStatus !== "playing"}
        />

        {/* Quick Actions */}
        <div className="mt-8 flex flex-wrap gap-4 justify-center">
          <Link href="/stats">
            <button className="nav-button" data-testid="button-view-stats">
              View Statistics
            </button>
          </Link>
          <Link href="/select-mode">
            <button className="nav-button" data-testid="button-new-game">
              New Game
            </button>
          </Link>
          <Link href="/">
            <button className="nav-button" data-testid="button-home">
              Home
            </button>
          </Link>
        </div>
      </div>

      {/* Game Complete Modal */}
      <GameCompleteModal
        isOpen={showCompleteModal}
        onClose={() => setShowCompleteModal(false)}
        gameState={gameState}
        gameTime={gameTime}
        onPlayAgain={() => createNewGame(gameState.wordLength, gameState.gameType)}
      />
    </div>
  );
}
