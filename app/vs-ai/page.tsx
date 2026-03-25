"use client";
import { useState, useCallback } from "react";
import { Chess, Square } from "chess.js";
import { motion, AnimatePresence } from "framer-motion";
import { RotateCcw, Bot } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MoveList } from "../components/Movelist";
import { ChessBoard } from "../components/Chessboard";
import { useBackground } from "@/app/context/BackgroundContext";

// ─────────────────────────────────────────────────────────────────────
// Client-side AI (random-capture bot)
// For a stronger AI, swap makeBotMove() with a Stockfish WASM call
// ─────────────────────────────────────────────────────────────────────
type Difficulty = "easy" | "medium" | "hard";
interface VerboseMove {
  from: Square;
  to: Square;
  san: string;
  piece: string;
  captured?: string;
  promotion?: string;
}

const PIECE_VALUES: Record<string, number> = {
  p: 1,
  n: 3,
  b: 3,
  r: 5,
  q: 9,
  k: 0,
};

function makeBotMove(chess: Chess, difficulty: Difficulty): void {
  const moves = chess.moves({ verbose: true }) as VerboseMove[];
  if (moves.length === 0) return;

  if (difficulty === "easy") {
    chess.move(moves[Math.floor(Math.random() * moves.length)]);
    return;
  }

  if (difficulty === "medium") {
    const captures = moves.filter((m) => m.captured);
    chess.move(
      captures.length > 0
        ? captures[Math.floor(Math.random() * captures.length)]
        : moves[Math.floor(Math.random() * moves.length)],
    );
    return;
  }

  // hard — simple material + safety evaluation
  let bestMove = moves[0];
  let bestScore = -Infinity;
  for (const move of moves) {
    chess.move(move);
    let score = move.captured ? PIECE_VALUES[move.captured] * 10 : 0;
    if (chess.isCheckmate()) score += 10000;
    if (chess.isCheck()) score += 5;
    const responses = chess.moves({ verbose: true }) as VerboseMove[];
    const captureLoss = responses
      .filter((r) => r.to === move.to && r.captured)
      .reduce((acc, r) => Math.max(acc, PIECE_VALUES[r.piece] * 10), 0);
    score -= captureLoss;
    chess.undo();
    if (score > bestScore) {
      bestScore = score;
      bestMove = move;
    }
  }
  chess.move(bestMove);
}

export default function VsAIPage() {
  const { selected: bg } = useBackground();

  const [chess, setChess] = useState<Chess | null>(null);
  const [moveHistory, setMoveHistory] = useState<string[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [targets, setTargets] = useState<string[]>([]);
  const [difficulty, setDifficulty] = useState<Difficulty>("medium");
  const [status, setStatus] = useState<"setup" | "playing" | "finished">(
    "setup",
  );
  const [result, setResult] = useState<string | null>(null);
  // BUG FIX: track whether the bot is currently "thinking" to prevent
  // the player clicking while the bot move is pending.
  const [botThinking, setBotThinking] = useState(false);

  const playerColor = "white"; // player always white for now

  const bgStyle = bg.src
    ? {
        backgroundImage: `url(${bg.src})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }
    : { backgroundColor: "#0f172a" /* slate-900 fallback for "felt" */ };

  const initGame = useCallback((diff: Difficulty) => {
    const c = new Chess();
    setChess(c);
    setMoveHistory([]);
    setDifficulty(diff);
    setStatus("playing");
    setResult(null);
    setSelected(null);
    setTargets([]);
    setBotThinking(false);
  }, []);

  const handleSquareClick = useCallback(
    (sq: string) => {
      // Guard: don't allow interaction while bot is thinking or game isn't active.
      if (!chess || status !== "playing" || botThinking) return;

      if (selected && targets.includes(sq)) {
        // ── Apply the player's move on a FRESH instance ───────────────
        // Never mutate the `chess` state object. Always clone from its
        // FEN first, apply the move, then immediately call setChess with
        // the new instance. This means React state is always consistent
        // with what the closures see — no stale references anywhere.
        const playerChess = new Chess(chess.fen());
        playerChess.move({
          from: selected as Square,
          to: sq as Square,
          promotion: "q",
        });

        const fenAfterPlayer = playerChess.fen();

        // Commit player move to React state immediately.
        setChess(new Chess(fenAfterPlayer));
        setMoveHistory([...playerChess.history()]);
        setSelected(null);
        setTargets([]);

        // Check game over after player's move.
        if (playerChess.isGameOver()) {
          setStatus("finished");
          setResult(playerChess.isCheckmate() ? "You win!" : "Draw");
          return;
        }

        // Lock the board while bot thinks.
        setBotThinking(true);

        // Capture only the plain FEN string and difficulty — no Chess objects.
        // This makes the closure completely independent of React state.
        const fenSnapshot = fenAfterPlayer;
        const diffSnapshot = difficulty;

        setTimeout(() => {
          // ✅ Use fenSnapshot (captured before setState), NOT chess.fen()
          const chessCopy = new Chess(fenSnapshot);
          makeBotMove(chessCopy, diffSnapshot);

          const updatedChess = new Chess(chessCopy.fen());
          setMoveHistory([...chessCopy.history()]);
          setChess(updatedChess);
          setBotThinking(false); // ✅ unlock the board

          if (chessCopy.isGameOver()) {
            setStatus("finished");
            setResult(chessCopy.isCheckmate() ? "Bot wins!" : "Draw");
          }
        }, 400);

        return;
      }

      // Piece selection — only allow selecting the player's own pieces on their turn.
      const piece = chess.get(sq as Square);
      const myChessColor = playerColor === "white" ? "w" : "b";
      if (
        piece &&
        piece.color === myChessColor &&
        chess.turn() === myChessColor
      ) {
        const legalMoves = chess.moves({ square: sq as Square, verbose: true });
        setSelected(sq);
        setTargets(legalMoves.map((m) => (m as VerboseMove).to));
      } else {
        setSelected(null);
        setTargets([]);
      }
    },
    [chess, status, selected, targets, difficulty, botThinking],
  );

  if (status === "setup") {
    return (
      <main
        className="min-h-screen flex flex-col items-center justify-center px-6 relative"
        style={bgStyle}
      >
        {/* Overlay */}
        {bg.overlay && (
          <div
            className="absolute inset-0 pointer-events-none"
            style={{ background: bg.overlay }}
          />
        )}

        <div className="relative z-10 w-full flex flex-col items-center">
          <div className="w-full max-w-sm p-6 rounded-2xl bg-slate-800/90 border border-slate-700">
            <div className="text-5xl mb-4 text-center">🤖</div>
            <h1 className="text-2xl font-black text-white mb-2 text-center">
              Play vs AI
            </h1>
            <p className="text-slate-400 text-sm mb-6 text-center">
              You play White
            </p>
            <div className="flex gap-2 mb-6">
              {(["easy", "medium", "hard"] as Difficulty[]).map((d) => (
                <button
                  key={d}
                  onClick={() => setDifficulty(d)}
                  className={`flex-1 py-2.5 rounded-xl text-sm font-semibold capitalize transition-all ${
                    difficulty === d
                      ? "bg-amber-500 text-black"
                      : "bg-slate-700 text-slate-300 hover:bg-slate-600"
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
            <Button
              className="w-full py-5 bg-amber-500 hover:bg-amber-400 text-black font-bold"
              onClick={() => initGame(difficulty)}
            >
              <Bot className="mr-2 h-5 w-5" /> Start Game
            </Button>
          </div>
        </div>
      </main>
    );
  }

  if (!chess) return null;

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center p-4 relative"
      style={bgStyle}
    >
      {/* Overlay */}
      {bg.overlay && (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{ background: bg.overlay }}
        />
      )}

      <div className="relative z-10 w-full flex flex-col items-center">
        {/* Header */}
        <header className="w-full max-w-md flex items-center justify-between mb-6">
          <span className="text-white font-bold capitalize">
            vs AI ({difficulty})
            {botThinking && (
              <span className="ml-2 text-amber-400 text-sm font-normal animate-pulse">
                🤖 thinking…
              </span>
            )}
          </span>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setStatus("setup")}
            className="text-slate-400 hover:text-white"
          >
            <RotateCcw size={14} className="mr-1" /> New Game
          </Button>
        </header>

        <ChessBoard
          fen={chess.fen()}
          selectedSquare={selected}
          legalTargets={targets}
          onSquareClick={handleSquareClick}
          flipped={false}
          disabled={
            status !== "playing" ||
            botThinking ||
            chess.fen().split(" ")[1] !== (playerColor === "white" ? "w" : "b")
          }
        />

        <MoveList moves={moveHistory} className="mt-6 w-full max-w-md" />
      </div>

      <AnimatePresence>
        {status === "finished" && (
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            className="fixed bottom-6 left-4 right-4 max-w-md mx-auto bg-slate-800 border border-slate-600 rounded-2xl p-5 text-center shadow-2xl z-40"
          >
            <div className="text-4xl mb-2">
              {result?.includes("win") ? "🏆" : "🤝"}
            </div>
            <h3 className="text-xl font-black text-white mb-4">{result}</h3>
            <Button
              className="bg-amber-500 hover:bg-amber-400 text-black font-bold"
              onClick={() => setStatus("setup")}
            >
              Play Again
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
