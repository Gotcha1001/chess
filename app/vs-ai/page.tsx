// "use client";

// import { useState, useCallback, useRef } from "react";
// import { Chess, Square } from "chess.js";
// import { motion, AnimatePresence } from "framer-motion";
// import { Button } from "@/components/ui/button";
// import { ChessBoard } from "../components/Chessboard";
// import { useBackground } from "@/app/context/BackgroundContext";

// type Difficulty = "easy" | "medium" | "hard";

// interface VerboseMove {
//   from: Square;
//   to: Square;
//   san: string;
//   piece: string;
//   captured?: string;
//   promotion?: string;
//   flags: string;
// }

// const PIECE_VALUES: Record<string, number> = {
//   p: 1,
//   n: 3,
//   b: 3,
//   r: 5,
//   q: 9,
//   k: 0,
// };

// // ───────────────── AI LOGIC (FIXED) ─────────────────

// function evaluateBoard(chess: Chess): number {
//   const board = chess.board();
//   let score = 0;

//   for (const row of board) {
//     for (const piece of row) {
//       if (!piece) continue;
//       const value = PIECE_VALUES[piece.type];
//       score += piece.color === "b" ? value : -value;
//     }
//   }

//   if (chess.isCheckmate()) return 10000;

//   return score;
// }

// function minimax(chess: Chess, depth: number, isMaximizing: boolean): number {
//   if (depth === 0 || chess.isGameOver()) {
//     return evaluateBoard(chess);
//   }

//   const moves = chess.moves({ verbose: true }) as VerboseMove[];

//   if (isMaximizing) {
//     let maxEval = -Infinity;
//     for (const move of moves) {
//       chess.move(move);
//       const evalScore = minimax(chess, depth - 1, false);
//       chess.undo();
//       maxEval = Math.max(maxEval, evalScore);
//     }
//     return maxEval;
//   } else {
//     let minEval = Infinity;
//     for (const move of moves) {
//       chess.move(move);
//       const evalScore = minimax(chess, depth - 1, true);
//       chess.undo();
//       minEval = Math.min(minEval, evalScore);
//     }
//     return minEval;
//   }
// }

// function makeBotMove(chess: Chess, difficulty: Difficulty): boolean {
//   const moves = chess.moves({ verbose: true }) as VerboseMove[];
//   if (moves.length === 0) return false;

//   const depthMap = {
//     easy: 1,
//     medium: 2,
//     hard: 3,
//   };

//   const depth = depthMap[difficulty];

//   let bestMove = null;
//   let bestScore = -Infinity;

//   for (const move of moves) {
//     chess.move(move);
//     const score = minimax(chess, depth - 1, false);
//     chess.undo();

//     if (score > bestScore) {
//       bestScore = score;
//       bestMove = move;
//     }
//   }

//   // Add human-like mistakes
//   const blunderChance =
//     difficulty === "easy" ? 0.3 : difficulty === "medium" ? 0.15 : 0.05;

//   if (Math.random() < blunderChance) {
//     chess.move(moves[Math.floor(Math.random() * moves.length)]);
//   } else {
//     chess.move(bestMove!);
//   }

//   return true;
// }

// // ───────────────── COMPONENT ─────────────────

// export default function VsAIPage() {
//   const { selected: bg } = useBackground();
//   const chessRef = useRef<Chess | null>(null);

//   const [fen, setFen] = useState<string | null>(null);
//   const [selected, setSelected] = useState<string | null>(null);
//   const [targets, setTargets] = useState<string[]>([]);
//   const [difficulty, setDifficulty] = useState<Difficulty>("medium");
//   const [status, setStatus] = useState<"setup" | "playing" | "finished">(
//     "setup",
//   );
//   const [result, setResult] = useState<string | null>(null);
//   const [botThinking, setBotThinking] = useState(false);
//   const [isCheck, setIsCheck] = useState(false);

//   const difficultyRef = useRef<Difficulty>("medium");
//   const myChessColor = "w";

//   const bgStyle = bg.src
//     ? {
//         backgroundImage: `url(${bg.src})`,
//         backgroundSize: "cover",
//         backgroundPosition: "center",
//       }
//     : { backgroundColor: "#0f172a" };

//   const syncState = useCallback(() => {
//     const c = chessRef.current;
//     if (!c) return;
//     setFen(c.fen());
//     setIsCheck(c.isCheck());
//   }, []);

//   const checkGameOver = useCallback((c: Chess, lastMover: "player" | "bot") => {
//     if (!c.isGameOver()) return false;

//     setStatus("finished");
//     setIsCheck(false);

//     if (c.isCheckmate()) {
//       setResult(
//         lastMover === "player"
//           ? "Checkmate — You win! 🎉"
//           : "Checkmate — Bot wins!",
//       );
//     } else if (c.isStalemate()) {
//       setResult("Draw — stalemate");
//     } else if (c.isInsufficientMaterial()) {
//       setResult("Draw — insufficient material");
//     } else {
//       setResult("Draw");
//     }

//     return true;
//   }, []);

//   const scheduleBotMove = useCallback(() => {
//     setBotThinking(true);

//     setTimeout(() => {
//       const c = chessRef.current;
//       if (!c) return;

//       makeBotMove(c, difficultyRef.current);

//       syncState();
//       setBotThinking(false);
//       checkGameOver(c, "bot");
//     }, 400);
//   }, [syncState, checkGameOver]);

//   const initGame = (diff: Difficulty) => {
//     chessRef.current = new Chess();
//     difficultyRef.current = diff;

//     setDifficulty(diff);
//     setStatus("playing");
//     setResult(null);
//     setSelected(null);
//     setTargets([]);
//     setBotThinking(false);

//     syncState();
//   };

//   const handleSquareClick = (sq: string) => {
//     const c = chessRef.current;
//     if (!c || status !== "playing" || botThinking) return;

//     if (selected && targets.includes(sq)) {
//       const move = c.move({
//         from: selected as Square,
//         to: sq as Square,
//         promotion: "q",
//       });

//       if (!move) return;

//       setSelected(null);
//       setTargets([]);
//       syncState();

//       if (!checkGameOver(c, "player")) {
//         scheduleBotMove();
//       }

//       return;
//     }

//     const piece = c.get(sq as Square);

//     if (piece && piece.color === myChessColor) {
//       const moves = c.moves({
//         square: sq as Square,
//         verbose: true,
//       }) as VerboseMove[];

//       setSelected(sq);
//       setTargets(moves.map((m) => m.to));
//     } else {
//       setSelected(null);
//       setTargets([]);
//     }
//   };

//   if (status === "setup") {
//     return (
//       <main
//         className="min-h-screen flex items-center justify-center"
//         style={bgStyle}
//       >
//         <Button onClick={() => initGame(difficulty)}>Start Game</Button>
//       </main>
//     );
//   }

//   return (
//     <div
//       className="min-h-screen flex flex-col items-center justify-center"
//       style={bgStyle}
//     >
//       <ChessBoard
//         fen={fen ?? new Chess().fen()}
//         selectedSquare={selected}
//         legalTargets={targets}
//         onSquareClick={handleSquareClick}
//       />

//       <AnimatePresence>
//         {isCheck && (
//           <motion.div className="text-red-500 font-bold mt-2">
//             Check!
//           </motion.div>
//         )}
//       </AnimatePresence>

//       <AnimatePresence>
//         {status === "finished" && (
//           <motion.div className="mt-4 bg-slate-800 p-4 rounded-xl text-center">
//             <h3 className="text-white font-bold">{result}</h3>
//             <Button onClick={() => setStatus("setup")}>Play Again</Button>
//           </motion.div>
//         )}
//       </AnimatePresence>
//     </div>
//   );
// }

// "use client";

// import { useState, useCallback, useRef } from "react";
// import { Chess, Square } from "chess.js";
// import { motion, AnimatePresence } from "framer-motion";
// import { RotateCcw, ShieldAlert } from "lucide-react";
// import { Button } from "@/components/ui/button";
// import { ChessBoard } from "../components/Chessboard";
// import { useBackground } from "@/app/context/BackgroundContext";
// import { useSoundManager, SoundName } from "@/hooks/useSoundManager";

// type Difficulty = "easy" | "medium" | "hard";

// interface VerboseMove {
//   from: Square;
//   to: Square;
//   san: string;
//   piece: string;
//   captured?: string;
//   promotion?: string;
//   flags: string;
// }

// const PIECE_VALUES: Record<string, number> = {
//   p: 1,
//   n: 3,
//   b: 3,
//   r: 5,
//   q: 9,
//   k: 0,
// };

// // ───────────────── AI LOGIC ─────────────────

// function evaluateBoard(chess: Chess): number {
//   const board = chess.board();
//   let score = 0;
//   for (const row of board) {
//     for (const piece of row) {
//       if (!piece) continue;
//       const value = PIECE_VALUES[piece.type];
//       score += piece.color === "b" ? value : -value;
//     }
//   }
//   if (chess.isCheckmate()) return 10000;
//   return score;
// }

// function minimax(chess: Chess, depth: number, isMaximizing: boolean): number {
//   if (depth === 0 || chess.isGameOver()) {
//     return evaluateBoard(chess);
//   }

//   const moves = chess.moves({ verbose: true }) as VerboseMove[];
//   if (isMaximizing) {
//     let maxEval = -Infinity;
//     for (const move of moves) {
//       chess.move(move);
//       const evalScore = minimax(chess, depth - 1, false);
//       chess.undo();
//       maxEval = Math.max(maxEval, evalScore);
//     }
//     return maxEval;
//   } else {
//     let minEval = Infinity;
//     for (const move of moves) {
//       chess.move(move);
//       const evalScore = minimax(chess, depth - 1, true);
//       chess.undo();
//       minEval = Math.min(minEval, evalScore);
//     }
//     return minEval;
//   }
// }

// function makeBotMove(chess: Chess, difficulty: Difficulty): VerboseMove | null {
//   const moves = chess.moves({ verbose: true }) as VerboseMove[];
//   if (moves.length === 0) return null;

//   const depthMap = { easy: 1, medium: 2, hard: 3 };
//   const depth = depthMap[difficulty];

//   let bestMove: VerboseMove | null = null;
//   let bestScore = -Infinity;

//   for (const move of moves) {
//     chess.move(move);
//     const score = minimax(chess, depth - 1, false);
//     chess.undo();
//     if (score > bestScore) {
//       bestScore = score;
//       bestMove = move;
//     }
//   }

//   // Add human-like mistakes
//   const blunderChance =
//     difficulty === "easy" ? 0.3 : difficulty === "medium" ? 0.15 : 0.05;

//   let chosenMove: VerboseMove;
//   if (Math.random() < blunderChance) {
//     chosenMove = moves[Math.floor(Math.random() * moves.length)];
//   } else {
//     chosenMove = bestMove!;
//   }

//   chess.move(chosenMove);
//   return chosenMove;
// }

// // ─── Helper: pick the right sound for a move result ──────────────────────────
// function pickMoveSound(chess: Chess, move: VerboseMove): SoundName {
//   if (
//     chess.isCheckmate() ||
//     chess.isStalemate() ||
//     chess.isInsufficientMaterial()
//   ) {
//     return "chessGameEnd";
//   }
//   if (chess.inCheck()) return "chessCheck";
//   if (move.flags.includes("k") || move.flags.includes("q"))
//     return "chessCastle";
//   if (move.flags.includes("p")) return "chessPromotion";
//   if (move.captured) return "chessCapture";
//   return "chessMove";
// }

// // ───────────────── COMPONENT ─────────────────

// export default function VsAIPage() {
//   const { selected: bg } = useBackground();
//   const { play } = useSoundManager(); // ← sound hook

//   const chessRef = useRef<Chess | null>(null);
//   const [fen, setFen] = useState<string | null>(null);
//   const [selected, setSelected] = useState<string | null>(null);
//   const [targets, setTargets] = useState<string[]>([]);
//   const [difficulty, setDifficulty] = useState<Difficulty>("medium");
//   const [status, setStatus] = useState<"setup" | "playing" | "finished">(
//     "setup",
//   );
//   const [result, setResult] = useState<string | null>(null);
//   const [botThinking, setBotThinking] = useState(false);
//   const [isCheck, setIsCheck] = useState(false);
//   const [lastMove, setLastMove] = useState<{ from: string; to: string } | null>(
//     null,
//   );
//   const [currentTurn, setCurrentTurn] = useState<"w" | "b">("w");
//   const difficultyRef = useRef<Difficulty>("medium");
//   const myChessColor = "w";

//   const bgStyle = bg.src
//     ? {
//         backgroundImage: `url(${bg.src})`,
//         backgroundSize: "cover",
//         backgroundPosition: "center",
//       }
//     : { backgroundColor: "#0f172a" };

//   const syncState = useCallback(() => {
//     const c = chessRef.current;
//     if (!c) return;
//     setFen(c.fen());
//     setIsCheck(c.isCheck());
//     setCurrentTurn(c.turn() as "w" | "b");
//   }, []);

//   const checkGameOver = useCallback((c: Chess, lastMover: "player" | "bot") => {
//     if (!c.isGameOver()) return false;
//     setStatus("finished");
//     setIsCheck(false);
//     if (c.isCheckmate()) {
//       setResult(
//         lastMover === "player"
//           ? "Checkmate — You win! 🎉"
//           : "Checkmate — Bot wins!",
//       );
//     } else if (c.isStalemate()) {
//       setResult("Draw — stalemate");
//     } else if (c.isInsufficientMaterial()) {
//       setResult("Draw — insufficient material");
//     } else {
//       setResult("Draw");
//     }
//     return true;
//   }, []);

//   const scheduleBotMove = useCallback(() => {
//     setBotThinking(true);
//     setTimeout(() => {
//       const c = chessRef.current;
//       if (!c) return;

//       const botMove = makeBotMove(c, difficultyRef.current);
//       syncState();
//       setBotThinking(false);

//       // ── Play sound for the bot's move ──────────────────────────────────
//       if (botMove) {
//         const sound = pickMoveSound(c, botMove);
//         play(sound);
//         setLastMove({ from: botMove.from, to: botMove.to });
//       }

//       checkGameOver(c, "bot");
//     }, 400);
//   }, [syncState, checkGameOver, play]);

//   const initGame = (diff: Difficulty) => {
//     chessRef.current = new Chess();
//     difficultyRef.current = diff;
//     setDifficulty(diff);
//     setStatus("playing");
//     setResult(null);
//     setSelected(null);
//     setTargets([]);
//     setLastMove(null);
//     setBotThinking(false);
//     setCurrentTurn("w");
//     syncState();
//     play("roomJoin"); // ← reuses existing room-join.mp3 as game start sound
//   };

//   const handleSquareClick = (sq: string) => {
//     const c = chessRef.current;
//     if (!c || status !== "playing" || botThinking) return;

//     if (selected && targets.includes(sq)) {
//       // ── Execute player move ───────────────────────────────────────────
//       const move = c.move({
//         from: selected as Square,
//         to: sq as Square,
//         promotion: "q",
//       }) as VerboseMove | null;

//       if (!move) return;

//       setSelected(null);
//       setTargets([]);
//       setLastMove({ from: move.from, to: move.to });
//       syncState();

//       // ── Play sound for the player's move ──────────────────────────────
//       const sound = pickMoveSound(c, move);
//       play(sound);

//       if (!checkGameOver(c, "player")) {
//         scheduleBotMove();
//       }
//       return;
//     }

//     // ── Select piece ──────────────────────────────────────────────────────
//     const piece = c.get(sq as Square);
//     if (piece && piece.color === myChessColor) {
//       const moves = c.moves({
//         square: sq as Square,
//         verbose: true,
//       }) as VerboseMove[];

//       setSelected(sq);
//       setTargets(moves.map((m) => m.to));
//     } else {
//       setSelected(null);
//       setTargets([]);
//     }
//   };

//   if (status === "setup") {
//     return (
//       <main
//         className="min-h-screen flex flex-col items-center justify-center gap-6"
//         style={bgStyle}
//       >
//         {bg.overlay && (
//           <div
//             className="absolute inset-0 pointer-events-none"
//             style={{ background: bg.overlay }}
//           />
//         )}
//         <div className="relative z-10 w-full max-w-sm p-6 rounded-2xl border border-slate-700 bg-slate-800/90 shadow-xl text-center">
//           <div className="text-5xl mb-4">🤖</div>
//           <h1 className="text-3xl font-black text-white mb-6">vs AI</h1>

//           {/* Difficulty selector */}
//           <div className="flex gap-2 justify-center mb-6">
//             {(["easy", "medium", "hard"] as Difficulty[]).map((d) => (
//               <button
//                 key={d}
//                 onClick={() => setDifficulty(d)}
//                 className={`px-4 py-2 rounded-xl text-sm font-semibold capitalize transition-all ${
//                   difficulty === d
//                     ? "bg-amber-500 text-black"
//                     : "bg-slate-700 text-slate-300 hover:bg-slate-600"
//                 }`}
//               >
//                 {d}
//               </button>
//             ))}
//           </div>

//           <Button
//             className="w-full py-5 bg-amber-500 hover:bg-amber-400 text-black font-bold"
//             onClick={() => initGame(difficulty)}
//           >
//             Start Game
//           </Button>
//         </div>
//       </main>
//     );
//   }

//   return (
//     <div
//       className="min-h-screen flex flex-col items-center justify-center gap-4"
//       style={bgStyle}
//     >
//       {bg.overlay && (
//         <div
//           className="absolute inset-0 pointer-events-none"
//           style={{ background: bg.overlay }}
//         />
//       )}

//       <div className="relative z-10 flex flex-col items-center gap-4 w-full max-w-md px-4">
//         {/* ── Turn / status indicator ─────────────────────────── */}
//         <div className="flex items-center justify-between w-full px-1">
//           {/* Player side */}
//           <div
//             className={`flex items-center gap-2 px-3 py-1.5 rounded-xl transition-all ${
//               currentTurn === "w" && status === "playing" && !botThinking
//                 ? "bg-white/15 ring-1 ring-white/40"
//                 : "opacity-40"
//             }`}
//           >
//             <div className="w-4 h-4 rounded-full bg-white border border-slate-400 shadow" />
//             <span className="text-white text-xs font-semibold">You</span>
//             {currentTurn === "w" && status === "playing" && !botThinking && (
//               <span className="text-white/70 text-xs">← your turn</span>
//             )}
//           </div>

//           {/* Centre status */}
//           <div className="text-slate-400 text-xs font-medium">
//             {botThinking
//               ? "🤖 thinking…"
//               : status === "playing"
//                 ? "vs"
//                 : difficulty}
//           </div>

//           {/* Bot side */}
//           <div
//             className={`flex items-center gap-2 px-3 py-1.5 rounded-xl transition-all ${
//               (currentTurn === "b" && status === "playing") || botThinking
//                 ? "bg-slate-600/60 ring-1 ring-slate-400/40"
//                 : "opacity-40"
//             }`}
//           >
//             {botThinking && (
//               <span className="text-slate-300/70 text-xs">thinking…</span>
//             )}
//             {!botThinking && currentTurn === "b" && status === "playing" && (
//               <span className="text-slate-300/70 text-xs">
//                 bot&apos;s turn →
//               </span>
//             )}
//             <span className="text-slate-300 text-xs font-semibold">Bot</span>
//             <div className="w-4 h-4 rounded-full bg-slate-800 border border-slate-500 shadow" />
//           </div>
//         </div>

//         <ChessBoard
//           fen={fen ?? new Chess().fen()}
//           selectedSquare={selected}
//           legalTargets={targets}
//           onSquareClick={handleSquareClick}
//           lastMove={lastMove}
//           disabled={botThinking || status === "finished"}
//         />

//         <AnimatePresence>
//           {isCheck && (
//             <motion.div
//               initial={{ opacity: 0, y: -6 }}
//               animate={{ opacity: 1, y: 0 }}
//               exit={{ opacity: 0 }}
//               className="flex items-center gap-1.5 text-red-400 font-bold text-sm"
//             >
//               <ShieldAlert className="w-4 h-4" /> Check!
//             </motion.div>
//           )}
//         </AnimatePresence>

//         {/* Resign / New game controls */}
//         {status === "playing" && (
//           <div className="flex gap-3">
//             <Button
//               variant="outline"
//               size="sm"
//               onClick={() => {
//                 play("chessGameEnd");
//                 setStatus("finished");
//                 setResult("You resigned.");
//               }}
//               className="text-slate-300 border-slate-600 hover:bg-slate-700"
//             >
//               <RotateCcw className="w-3.5 h-3.5 mr-1.5" /> Resign
//             </Button>
//           </div>
//         )}

//         <AnimatePresence>
//           {status === "finished" && (
//             <motion.div
//               initial={{ opacity: 0, scale: 0.9 }}
//               animate={{ opacity: 1, scale: 1 }}
//               exit={{ opacity: 0 }}
//               className="mt-2 bg-slate-800/95 border border-slate-700 p-5 rounded-2xl text-center w-full"
//             >
//               <h3 className="text-white font-bold text-lg mb-3">{result}</h3>
//               <Button
//                 className="bg-amber-500 hover:bg-amber-400 text-black font-bold"
//                 onClick={() => setStatus("setup")}
//               >
//                 Play Again
//               </Button>
//             </motion.div>
//           )}
//         </AnimatePresence>
//       </div>
//     </div>
//   );
// }
"use client";

import { useState, useCallback, useRef, useEffect } from "react";
import { Chess, Square } from "chess.js";
import { motion, AnimatePresence } from "framer-motion";
import { RotateCcw, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ChessBoard } from "../components/Chessboard";
import { useBackground } from "@/app/context/BackgroundContext";
import { useSoundManager, SoundName } from "@/hooks/useSoundManager";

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

// ───────────────── PIECE VALUES ─────────────────
const PIECE_VALUES: Record<string, number> = {
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 20000,
};

// ───────────────── EVALUATION ─────────────────
function evaluateBoard(chess: Chess): number {
  if (chess.isCheckmate()) {
    return chess.turn() === "b" ? 99999 : -99999;
  }

  if (chess.isDraw()) {
    let material = 0;
    for (const row of chess.board()) {
      for (const piece of row) {
        if (!piece || piece.type === "k") continue;
        const v = PIECE_VALUES[piece.type];
        material += piece.color === "b" ? v : -v;
      }
    }
    return material > 0 ? -50 : material < 0 ? 50 : 0;
  }

  let score = 0;
  const board = chess.board();

  for (let i = 0; i < 8; i++) {
    for (let j = 0; j < 8; j++) {
      const piece = board[i][j];
      if (!piece) continue;

      let value = PIECE_VALUES[piece.type];

      if (i >= 2 && i <= 5 && j >= 2 && j <= 5) {
        value += 10;
      }

      score += piece.color === "b" ? value : -value;
    }
  }

  if (chess.inCheck()) {
    score += chess.turn() === "b" ? -50 : 50;
  }

  return score;
}

// ───────────────── MINIMAX WITH ALPHA-BETA ─────────────────
function minimax(
  chess: Chess,
  depth: number,
  alpha: number,
  beta: number,
  isMaximizing: boolean,
): number {
  if (depth === 0 || chess.isGameOver()) {
    return evaluateBoard(chess);
  }

  const moves = chess.moves({ verbose: true }) as VerboseMove[];

  if (isMaximizing) {
    let maxEval = -Infinity;
    for (const move of moves) {
      chess.move(move);
      const evalScore = minimax(chess, depth - 1, alpha, beta, false);
      chess.undo();
      maxEval = Math.max(maxEval, evalScore);
      alpha = Math.max(alpha, evalScore);
      if (beta <= alpha) break;
    }
    return maxEval;
  } else {
    let minEval = Infinity;
    for (const move of moves) {
      chess.move(move);
      const evalScore = minimax(chess, depth - 1, alpha, beta, true);
      chess.undo();
      minEval = Math.min(minEval, evalScore);
      beta = Math.min(beta, evalScore);
      if (beta <= alpha) break;
    }
    return minEval;
  }
}

// ───────────────── BOT MOVE ─────────────────
// FIX: Reduced depths from {easy:1, medium:3, hard:4} to {easy:1, medium:2, hard:3}
// The original depths caused the minimax tree to grow too large (depth-4 can evaluate
// 100k+ positions), blocking the main thread and freezing the browser tab.
function makeBotMove(chess: Chess, difficulty: Difficulty): VerboseMove | null {
  const moves = chess.moves({ verbose: true }) as VerboseMove[];
  if (moves.length === 0) return null;

  const depthMap: Record<Difficulty, number> = {
    easy: 1,
    medium: 2, // was 3 — caused freezing
    hard: 3, // was 4 — caused freezing
  };
  const depth = depthMap[difficulty];

  const scoredMoves: { move: VerboseMove; score: number }[] = [];

  for (const move of moves) {
    chess.move(move);
    const score = minimax(chess, depth - 1, -Infinity, Infinity, false);
    chess.undo();
    scoredMoves.push({ move, score });
  }

  scoredMoves.sort((a, b) => b.score - a.score);
  const topMoves = scoredMoves.slice(0, 3);

  const blunderChance =
    difficulty === "easy" ? 0.35 : difficulty === "medium" ? 0.15 : 0.05;

  let chosenMove: VerboseMove;

  if (Math.random() < blunderChance) {
    chosenMove = moves[Math.floor(Math.random() * moves.length)];
  } else {
    chosenMove = topMoves[Math.floor(Math.random() * topMoves.length)].move;
  }

  chess.move(chosenMove);
  return chosenMove;
}

// ───────────────── SOUND PICKER ─────────────────
function pickMoveSound(chess: Chess, move: VerboseMove): SoundName {
  if (chess.isGameOver()) return "chessGameEnd";
  if (chess.inCheck()) return "chessCheck";
  if (move.flags.includes("k") || move.flags.includes("q"))
    return "chessCastle";
  if (move.flags.includes("p")) return "chessPromotion";
  if (move.captured) return "chessCapture";
  return "chessMove";
}

// ───────────────── COMPONENT ─────────────────
export default function VsAIPage() {
  const { selected: bg } = useBackground();
  const { play } = useSoundManager();

  const chessRef = useRef<Chess | null>(null);
  // FIX: Track in-flight bot worker so we can terminate on unmount / new game
  const workerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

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
  const [lastMove, setLastMove] = useState<{ from: string; to: string } | null>(
    null,
  );
  const [currentTurn, setCurrentTurn] = useState<"w" | "b">("w");

  const difficultyRef = useRef<Difficulty>("medium");
  // FIX: Keep a ref of status so scheduleBotMove's async closure always sees
  // the latest value (avoids applying a bot move after the game was resigned)
  const statusRef = useRef<"setup" | "playing" | "finished">("setup");
  const myChessColor = "w";

  // FIX: Clean up any pending bot timeout on unmount
  useEffect(() => {
    return () => {
      if (workerRef.current !== null) clearTimeout(workerRef.current);
    };
  }, []);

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
    setCurrentTurn(c.turn() as "w" | "b");
  }, []);

  const checkGameOver = useCallback((c: Chess, lastMover: "player" | "bot") => {
    if (!c.isGameOver()) return false;

    statusRef.current = "finished";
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

    // FIX: Two-stage delay pattern.
    //
    // Stage 1 (0 ms): yield to React so the "thinking…" UI update paints
    // before we block the thread with minimax computation.
    //
    // Stage 2 (350 ms inner): gives the user a natural pause so the bot
    // doesn't feel instant, then runs the (now shallower) minimax.
    //
    // Previously, a single setTimeout of 400 ms ran the heavy computation
    // directly inside the callback, which still froze the tab because JS is
    // single-threaded — the 400 ms just delayed *when* the freeze started.
    workerRef.current = setTimeout(() => {
      // Yield to the browser paint first
      requestAnimationFrame(() => {
        workerRef.current = setTimeout(() => {
          const c = chessRef.current;
          if (!c || statusRef.current !== "playing") return;

          const botMove = makeBotMove(c, difficultyRef.current);

          syncState();
          setBotThinking(false);

          if (botMove) {
            const sound = pickMoveSound(c, botMove);
            play(sound);
            setLastMove({ from: botMove.from, to: botMove.to });
          }

          checkGameOver(c, "bot");
        }, 350);
      });
    }, 0);
  }, [syncState, checkGameOver, play]);

  const initGame = (diff: Difficulty) => {
    // Cancel any in-flight bot move from a previous game
    if (workerRef.current !== null) {
      clearTimeout(workerRef.current);
      workerRef.current = null;
    }

    chessRef.current = new Chess();
    difficultyRef.current = diff;
    statusRef.current = "playing";

    setDifficulty(diff);
    setStatus("playing");
    setResult(null);
    setSelected(null);
    setTargets([]);
    setLastMove(null);
    setBotThinking(false);
    setCurrentTurn("w");

    syncState();
    play("roomJoin");
  };

  const handleSquareClick = (sq: string) => {
    const c = chessRef.current;
    if (!c || status !== "playing" || botThinking) return;

    // FIX: Read turn directly from the chess instance, NOT from currentTurn state.
    // React batches state updates so currentTurn can be stale ("b") even after
    // the bot has moved and syncState() set it back to "w" — causing clicks to
    // be silently swallowed. chessRef.current is always up-to-date.
    if (c.turn() !== myChessColor) return;

    if (selected && targets.includes(sq)) {
      const move = c.move({
        from: selected as Square,
        to: sq as Square,
        promotion: "q",
      }) as VerboseMove | null;

      if (!move) return;

      setSelected(null);
      setTargets([]);
      setLastMove({ from: move.from, to: move.to });

      syncState();
      play(pickMoveSound(c, move));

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

      if (moves.length > 0) {
        setSelected(sq);
        setTargets(moves.map((m) => m.to));
      } else {
        setSelected(null);
        setTargets([]);
      }
    } else {
      setSelected(null);
      setTargets([]);
    }
  };

  // ───────── SETUP SCREEN ─────────
  if (status === "setup") {
    return (
      <main
        className="min-h-screen flex flex-col items-center justify-center gap-6"
        style={bgStyle}
      >
        {bg.overlay && (
          <div
            className="absolute inset-0 pointer-events-none"
            style={{ background: bg.overlay }}
          />
        )}
        <div className="relative z-10 w-full max-w-sm p-6 rounded-2xl border border-slate-700 bg-slate-800/90 shadow-xl text-center">
          <div className="text-5xl mb-4">🤖</div>
          <h1 className="text-3xl font-black text-white mb-6">vs AI</h1>

          <div className="flex gap-2 justify-center mb-6">
            {(["easy", "medium", "hard"] as Difficulty[]).map((d) => (
              <button
                key={d}
                onClick={() => setDifficulty(d)}
                className={`px-4 py-2 rounded-xl text-sm font-semibold capitalize transition-all ${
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
            Start Game
          </Button>
        </div>
      </main>
    );
  }

  // ───────── GAME SCREEN ─────────
  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center gap-4"
      style={bgStyle}
    >
      {bg.overlay && (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{ background: bg.overlay }}
        />
      )}

      <div className="relative z-10 flex flex-col items-center gap-4 w-full max-w-md px-4">
        {/* ── Turn / status indicator ─────────────────────────── */}
        <div className="flex items-center justify-between w-full px-1">
          <div
            className={`flex items-center gap-2 px-3 py-1.5 rounded-xl transition-all ${
              currentTurn === "w" && status === "playing" && !botThinking
                ? "bg-white/15 ring-1 ring-white/40"
                : "opacity-40"
            }`}
          >
            <div className="w-4 h-4 rounded-full bg-white border border-slate-400 shadow" />
            <span className="text-white text-xs font-semibold">You</span>
            {currentTurn === "w" && status === "playing" && !botThinking && (
              <span className="text-white/70 text-xs">← your turn</span>
            )}
          </div>

          <div className="text-slate-400 text-xs font-medium">
            {botThinking
              ? "🤖 thinking…"
              : status === "playing"
                ? "vs"
                : difficulty}
          </div>

          <div
            className={`flex items-center gap-2 px-3 py-1.5 rounded-xl transition-all ${
              (currentTurn === "b" && status === "playing") || botThinking
                ? "bg-slate-600/60 ring-1 ring-slate-400/40"
                : "opacity-40"
            }`}
          >
            {botThinking && (
              <span className="text-slate-300/70 text-xs">thinking…</span>
            )}
            {!botThinking && currentTurn === "b" && status === "playing" && (
              <span className="text-slate-300/70 text-xs">
                bot&apos;s turn →
              </span>
            )}
            <span className="text-slate-300 text-xs font-semibold">Bot</span>
            <div className="w-4 h-4 rounded-full bg-slate-800 border border-slate-500 shadow" />
          </div>
        </div>

        <ChessBoard
          fen={fen ?? new Chess().fen()}
          selectedSquare={selected}
          legalTargets={targets}
          onSquareClick={handleSquareClick}
          lastMove={lastMove}
          disabled={botThinking || status === "finished"}
        />

        <AnimatePresence>
          {isCheck && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="flex items-center gap-1.5 text-red-400 font-bold text-sm"
            >
              <ShieldAlert className="w-4 h-4" /> Check!
            </motion.div>
          )}
        </AnimatePresence>

        {status === "playing" && (
          <div className="flex gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                // FIX: Cancel bot move if player resigns mid-think
                if (workerRef.current !== null) {
                  clearTimeout(workerRef.current);
                  workerRef.current = null;
                }
                statusRef.current = "finished";
                play("chessGameEnd");
                setStatus("finished");
                setResult("You resigned.");
                setBotThinking(false);
              }}
              className="text-slate-300 border-slate-600 hover:bg-slate-700"
            >
              <RotateCcw className="w-3.5 h-3.5 mr-1.5" /> Resign
            </Button>
          </div>
        )}

        <AnimatePresence>
          {status === "finished" && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="mt-2 bg-slate-800/95 border border-slate-700 p-5 rounded-2xl text-center w-full"
            >
              <h3 className="text-white font-bold text-lg mb-3">{result}</h3>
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
    </div>
  );
}
