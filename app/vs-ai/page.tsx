"use client";

import { useState, useCallback, useRef } from "react";
import { Chess, Square } from "chess.js";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ChessBoard } from "../components/Chessboard";
import { useBackground } from "@/app/context/BackgroundContext";

type Difficulty = "easy" | "medium" | "hard";

interface VerboseMove {
  from: Square;
  to: Square;
  san: string;
  piece: string;
  captured?: string;
  promotion?: string;
  flags: string;
}

const PIECE_VALUES: Record<string, number> = {
  p: 1,
  n: 3,
  b: 3,
  r: 5,
  q: 9,
  k: 0,
};

// ───────────────── AI LOGIC (FIXED) ─────────────────

function evaluateBoard(chess: Chess): number {
  const board = chess.board();
  let score = 0;

  for (const row of board) {
    for (const piece of row) {
      if (!piece) continue;
      const value = PIECE_VALUES[piece.type];
      score += piece.color === "b" ? value : -value;
    }
  }

  if (chess.isCheckmate()) return 10000;

  return score;
}

function minimax(chess: Chess, depth: number, isMaximizing: boolean): number {
  if (depth === 0 || chess.isGameOver()) {
    return evaluateBoard(chess);
  }

  const moves = chess.moves({ verbose: true }) as VerboseMove[];

  if (isMaximizing) {
    let maxEval = -Infinity;
    for (const move of moves) {
      chess.move(move);
      const evalScore = minimax(chess, depth - 1, false);
      chess.undo();
      maxEval = Math.max(maxEval, evalScore);
    }
    return maxEval;
  } else {
    let minEval = Infinity;
    for (const move of moves) {
      chess.move(move);
      const evalScore = minimax(chess, depth - 1, true);
      chess.undo();
      minEval = Math.min(minEval, evalScore);
    }
    return minEval;
  }
}

function makeBotMove(chess: Chess, difficulty: Difficulty): boolean {
  const moves = chess.moves({ verbose: true }) as VerboseMove[];
  if (moves.length === 0) return false;

  const depthMap = {
    easy: 1,
    medium: 2,
    hard: 3,
  };

  const depth = depthMap[difficulty];

  let bestMove = null;
  let bestScore = -Infinity;

  for (const move of moves) {
    chess.move(move);
    const score = minimax(chess, depth - 1, false);
    chess.undo();

    if (score > bestScore) {
      bestScore = score;
      bestMove = move;
    }
  }

  // Add human-like mistakes
  const blunderChance =
    difficulty === "easy" ? 0.3 : difficulty === "medium" ? 0.15 : 0.05;

  if (Math.random() < blunderChance) {
    chess.move(moves[Math.floor(Math.random() * moves.length)]);
  } else {
    chess.move(bestMove!);
  }

  return true;
}

// ───────────────── COMPONENT ─────────────────

export default function VsAIPage() {
  const { selected: bg } = useBackground();
  const chessRef = useRef<Chess | null>(null);

  const [fen, setFen] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [targets, setTargets] = useState<string[]>([]);
  const [difficulty, setDifficulty] = useState<Difficulty>("medium");
  const [status, setStatus] = useState<"setup" | "playing" | "finished">(
    "setup",
  );
  const [result, setResult] = useState<string | null>(null);
  const [botThinking, setBotThinking] = useState(false);
  const [isCheck, setIsCheck] = useState(false);

  const difficultyRef = useRef<Difficulty>("medium");
  const myChessColor = "w";

  const bgStyle = bg.src
    ? {
        backgroundImage: `url(${bg.src})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }
    : { backgroundColor: "#0f172a" };

  const syncState = useCallback(() => {
    const c = chessRef.current;
    if (!c) return;
    setFen(c.fen());
    setIsCheck(c.isCheck());
  }, []);

  const checkGameOver = useCallback((c: Chess, lastMover: "player" | "bot") => {
    if (!c.isGameOver()) return false;

    setStatus("finished");
    setIsCheck(false);

    if (c.isCheckmate()) {
      setResult(
        lastMover === "player"
          ? "Checkmate — You win! 🎉"
          : "Checkmate — Bot wins!",
      );
    } else if (c.isStalemate()) {
      setResult("Draw — stalemate");
    } else if (c.isInsufficientMaterial()) {
      setResult("Draw — insufficient material");
    } else {
      setResult("Draw");
    }

    return true;
  }, []);

  const scheduleBotMove = useCallback(() => {
    setBotThinking(true);

    setTimeout(() => {
      const c = chessRef.current;
      if (!c) return;

      makeBotMove(c, difficultyRef.current);

      syncState();
      setBotThinking(false);
      checkGameOver(c, "bot");
    }, 400);
  }, [syncState, checkGameOver]);

  const initGame = (diff: Difficulty) => {
    chessRef.current = new Chess();
    difficultyRef.current = diff;

    setDifficulty(diff);
    setStatus("playing");
    setResult(null);
    setSelected(null);
    setTargets([]);
    setBotThinking(false);

    syncState();
  };

  const handleSquareClick = (sq: string) => {
    const c = chessRef.current;
    if (!c || status !== "playing" || botThinking) return;

    if (selected && targets.includes(sq)) {
      const move = c.move({
        from: selected as Square,
        to: sq as Square,
        promotion: "q",
      });

      if (!move) return;

      setSelected(null);
      setTargets([]);
      syncState();

      if (!checkGameOver(c, "player")) {
        scheduleBotMove();
      }

      return;
    }

    const piece = c.get(sq as Square);

    if (piece && piece.color === myChessColor) {
      const moves = c.moves({
        square: sq as Square,
        verbose: true,
      }) as VerboseMove[];

      setSelected(sq);
      setTargets(moves.map((m) => m.to));
    } else {
      setSelected(null);
      setTargets([]);
    }
  };

  if (status === "setup") {
    return (
      <main
        className="min-h-screen flex items-center justify-center"
        style={bgStyle}
      >
        <Button onClick={() => initGame(difficulty)}>Start Game</Button>
      </main>
    );
  }

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center"
      style={bgStyle}
    >
      <ChessBoard
        fen={fen ?? new Chess().fen()}
        selectedSquare={selected}
        legalTargets={targets}
        onSquareClick={handleSquareClick}
      />

      <AnimatePresence>
        {isCheck && (
          <motion.div className="text-red-500 font-bold mt-2">
            Check!
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {status === "finished" && (
          <motion.div className="mt-4 bg-slate-800 p-4 rounded-xl text-center">
            <h3 className="text-white font-bold">{result}</h3>
            <Button onClick={() => setStatus("setup")}>Play Again</Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
