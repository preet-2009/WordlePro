import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertGameStatsSchema, insertGameSessionSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Get game statistics
  app.get("/api/stats/:userId", async (req, res) => {
    try {
      const { userId } = req.params;
      const stats = await storage.getGameStats(userId);
      
      if (!stats) {
        // Return default stats for new user
        const defaultStats = {
          userId,
          gamesPlayed: 0,
          gamesWon: 0,
          currentStreak: 0,
          maxStreak: 0,
          guessDistribution: "{}",
          lastPlayedDate: null,
        };
        res.json(defaultStats);
      } else {
        res.json(stats);
      }
    } catch (error) {
      res.status(500).json({ message: "Failed to get statistics" });
    }
  });

  // Update game statistics
  app.post("/api/stats/:userId", async (req, res) => {
    try {
      const { userId } = req.params;
      const stats = insertGameStatsSchema.parse(req.body);
      const updated = await storage.updateGameStats(userId, stats);
      res.json(updated);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid statistics data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to update statistics" });
      }
    }
  });

  // Get daily words
  app.get("/api/daily/:date", async (req, res) => {
    try {
      const { date } = req.params;
      const dailyWords = await storage.getDailyWords(date);
      
      if (!dailyWords) {
        res.status(404).json({ message: "No daily words found for this date" });
      } else {
        res.json(dailyWords);
      }
    } catch (error) {
      res.status(500).json({ message: "Failed to get daily words" });
    }
  });

  // Create new game session
  app.post("/api/game/new", async (req, res) => {
    try {
      const sessionData = insertGameSessionSchema.omit({ targetWord: true }).parse(req.body);
      
      // Get target word based on game type and word length
      let targetWord: string;
      
      if (sessionData.gameType === "daily") {
        const today = new Date().toISOString().split('T')[0];
        const dailyWords = await storage.getDailyWords(today);
        
        if (!dailyWords) {
          return res.status(404).json({ message: "No daily words available" });
        }
        
        if (sessionData.wordLength === 5) {
          targetWord = dailyWords.word5;
        } else if (sessionData.wordLength === 6) {
          targetWord = dailyWords.word6;
        } else if (sessionData.wordLength === 7) {
          targetWord = dailyWords.word7;
        } else {
          return res.status(400).json({ message: "Invalid word length" });
        }
      } else {
        // Unlimited mode - get random word
        targetWord = await storage.getRandomWord(sessionData.wordLength);
      }
      
      const session = await storage.createGameSession({
        ...sessionData,
        targetWord,
      });
      
      // Don't send target word to client
      const { targetWord: _, ...sessionResponse } = session;
      res.json(sessionResponse);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: "Invalid session data", errors: error.errors });
      } else {
        res.status(500).json({ message: "Failed to create game session" });
      }
    }
  });

  // Submit a guess
  app.post("/api/game/:sessionId/guess", async (req, res) => {
    try {
      const { sessionId } = req.params;
      const { guess } = req.body;
      
      if (!guess || typeof guess !== "string") {
        return res.status(400).json({ message: "Guess is required" });
      }
      
      const session = await storage.getGameSession(sessionId);
      if (!session) {
        return res.status(404).json({ message: "Game session not found" });
      }
      
      if (session.status !== "playing") {
        return res.status(400).json({ message: "Game is already completed" });
      }
      
      const upperGuess = guess.toUpperCase();
      
      // Validate guess length
      if (upperGuess.length !== session.wordLength) {
        return res.status(400).json({ message: `Guess must be ${session.wordLength} letters long` });
      }
      
      // Validate word exists
      const isValid = await storage.isValidWord(upperGuess);
      if (!isValid) {
        return res.status(400).json({ message: "Invalid word" });
      }
      
      // Calculate guess results
      const targetWord = session.targetWord.toUpperCase();
      const results = [];
      const targetLetters = Array.from(targetWord);
      const guessLetters = Array.from(upperGuess);
      
      // First pass: mark correct letters
      for (let i = 0; i < guessLetters.length; i++) {
        if (guessLetters[i] === targetLetters[i]) {
          results[i] = { letter: guessLetters[i], status: 'correct' as const };
          targetLetters[i] = ''; // Mark as used
          guessLetters[i] = ''; // Mark as used
        }
      }
      
      // Second pass: mark present letters
      for (let i = 0; i < guessLetters.length; i++) {
        if (guessLetters[i] !== '') {
          const targetIndex = targetLetters.findIndex(letter => letter === guessLetters[i] && letter !== '');
          if (targetIndex !== -1) {
            results[i] = { letter: upperGuess[i], status: 'present' as const };
            targetLetters[targetIndex] = ''; // Mark as used
          } else {
            results[i] = { letter: upperGuess[i], status: 'absent' as const };
          }
        }
      }
      
      // Update session with new attempt
      const attempts = JSON.parse(session.attempts);
      attempts.push({
        guess: upperGuess,
        results,
        timestamp: Date.now(),
      });
      
      // Check if game is won or lost
      let status = session.status;
      if (upperGuess === targetWord) {
        status = "won";
      } else if (attempts.length >= 6) {
        status = "lost";
      }
      
      const updatedSession = await storage.updateGameSession(sessionId, {
        attempts: JSON.stringify(attempts),
        status,
        endTime: status !== "playing" ? new Date() : undefined,
      });
      
      // Return results without target word (unless game is complete)
      const response = {
        results,
        gameStatus: status,
        attempts: attempts.length,
        ...(status !== "playing" && { targetWord }),
      };
      
      res.json(response);
    } catch (error) {
      res.status(500).json({ message: "Failed to process guess" });
    }
  });

  // Get game session (without target word)
  app.get("/api/game/:sessionId", async (req, res) => {
    try {
      const { sessionId } = req.params;
      const session = await storage.getGameSession(sessionId);
      
      if (!session) {
        return res.status(404).json({ message: "Game session not found" });
      }
      
      // Don't send target word unless game is complete
      const { targetWord, ...sessionData } = session;
      const response = {
        ...sessionData,
        ...(session.status !== "playing" && { targetWord }),
      };
      
      res.json(response);
    } catch (error) {
      res.status(500).json({ message: "Failed to get game session" });
    }
  });

  // Use hint
  app.post("/api/game/:sessionId/hint", async (req, res) => {
    try {
      const { sessionId } = req.params;
      const session = await storage.getGameSession(sessionId);
      
      if (!session) {
        return res.status(404).json({ message: "Game session not found" });
      }
      
      if (session.status !== "playing") {
        return res.status(400).json({ message: "Game is already completed" });
      }
      
      if (session.hintsUsed >= 3) {
        return res.status(400).json({ message: "No hints remaining" });
      }
      
      const attempts = JSON.parse(session.attempts);
      const targetWord = session.targetWord.toUpperCase();
      
      // Get already used hint positions (if the field exists, otherwise default to empty array)
      const usedHintPositions = session.usedHintPositions ? JSON.parse(session.usedHintPositions) : [];
      
      // Find all positions that haven't been guessed correctly yet and haven't been hinted
      const availablePositions = [];
      
      for (let i = 0; i < targetWord.length; i++) {
        const letter = targetWord[i];
        let alreadyCorrect = false;
        
        // Check if this position is already correct
        for (const attempt of attempts) {
          if (attempt.results[i]?.status === 'correct') {
            alreadyCorrect = true;
            break;
          }
        }
        
        // If not correct and not already hinted, add to available positions
        if (!alreadyCorrect && !usedHintPositions.includes(i)) {
          availablePositions.push(i);
        }
      }
      
      if (availablePositions.length === 0) {
        return res.status(400).json({ message: "No new hints available" });
      }
      
      // Randomly select from available positions
      const hintPosition = availablePositions[Math.floor(Math.random() * availablePositions.length)];
      const hintLetter = targetWord[hintPosition];
      
      // Add this position to used hint positions
      const newUsedHintPositions = [...usedHintPositions, hintPosition];
      
      await storage.updateGameSession(sessionId, {
        hintsUsed: session.hintsUsed + 1,
        usedHintPositions: JSON.stringify(newUsedHintPositions),
      });
      
      res.json({
        hint: `The letter at position ${hintPosition + 1} is '${hintLetter}'`,
        hintsRemaining: 2 - session.hintsUsed,
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to get hint" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
