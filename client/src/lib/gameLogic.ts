import { GameAttempt, GuessResult } from "@shared/schema";

export function validateGuess(guess: string, targetWord: string): GuessResult[] {
  const results: GuessResult[] = [];
  const targetLetters = Array.from(targetWord.toUpperCase());
  const guessLetters = Array.from(guess.toUpperCase());
  
  // First pass: mark correct letters
  for (let i = 0; i < guessLetters.length; i++) {
    if (guessLetters[i] === targetLetters[i]) {
      results[i] = { letter: guessLetters[i], status: 'correct' };
      targetLetters[i] = ''; // Mark as used
      guessLetters[i] = ''; // Mark as used
    }
  }
  
  // Second pass: mark present letters
  for (let i = 0; i < guessLetters.length; i++) {
    if (guessLetters[i] !== '') {
      const targetIndex = targetLetters.findIndex(letter => letter === guessLetters[i] && letter !== '');
      if (targetIndex !== -1) {
        results[i] = { letter: guess[i].toUpperCase(), status: 'present' };
        targetLetters[targetIndex] = ''; // Mark as used
      } else {
        results[i] = { letter: guess[i].toUpperCase(), status: 'absent' };
      }
    }
  }
  
  return results;
}

export function getLetterStatuses(attempts: GameAttempt[]): Record<string, 'correct' | 'present' | 'absent' | 'unused'> {
  const statuses: Record<string, 'correct' | 'present' | 'absent' | 'unused'> = {};
  
  // Initialize all letters as unused
  for (let i = 65; i <= 90; i++) {
    statuses[String.fromCharCode(i)] = 'unused';
  }
  
  // Process attempts to determine letter statuses
  attempts.forEach(attempt => {
    attempt.results.forEach(result => {
      const letter = result.letter.toUpperCase();
      const currentStatus = statuses[letter];
      
      // Priority: correct > present > absent
      if (result.status === 'correct') {
        statuses[letter] = 'correct';
      } else if (result.status === 'present' && currentStatus !== 'correct') {
        statuses[letter] = 'present';
      } else if (result.status === 'absent' && currentStatus === 'unused') {
        statuses[letter] = 'absent';
      }
    });
  });
  
  return statuses;
}

export function isGameWon(attempts: GameAttempt[], targetWord: string): boolean {
  if (attempts.length === 0) return false;
  const lastAttempt = attempts[attempts.length - 1];
  return lastAttempt.guess.toUpperCase() === targetWord.toUpperCase();
}

export function isGameLost(attempts: GameAttempt[], maxAttempts: number): boolean {
  return attempts.length >= maxAttempts;
}
