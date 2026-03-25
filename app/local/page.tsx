// "use client";
// import { useState, useCallback } from "react";
// import { Chess, Square } from "chess.js";
// import { motion, AnimatePresence } from "framer-motion";
// import { RotateCcw, Flag } from "lucide-react";
// import { Button } from "@/components/ui/button";
// import { ChessBoard } from "../components/Chessboard";
// import { MoveList } from "../components/Movelist";
// import {
//   useBackground,
//   BackgroundOption,
// } from "@/app/context/BackgroundContext";

// // ─────────────────────────────────────────────────────────────────────
// // Local pass-and-play mode — no server, pure client state
// // ─────────────────────────────────────────────────────────────────────

// type GameStatus = "setup" | "playing" | "finished";

// interface LocalState {
//   chess: Chess;
//   moveHistory: string[];
//   selectedSquare: string | null;
//   legalTargets: string[];
//   status: GameStatus;
//   result: "white" | "black" | "draw" | null;
//   resultReason: string | null;
//   playerNames: { white: string; black: string };
// }

// function SetupScreen({
//   onStart,
//   bg,
// }: {
//   onStart: (w: string, b: string) => void;
//   bg: BackgroundOption;
// }) {
//   const [white, setWhite] = useState("White");
//   const [black, setBlack] = useState("Black");

//   const bgStyle = bg.src
//     ? {
//         backgroundImage: `url(${bg.src})`,
//         backgroundSize: "cover",
//         backgroundPosition: "center",
//       }
//     : { backgroundColor: "#0f172a" };

//   return (
//     <main
//       className="min-h-screen flex flex-col items-center justify-center px-6 text-center relative"
//       style={bgStyle}
//     >
//       {bg.overlay && (
//         <div
//           className="absolute inset-0 pointer-events-none"
//           style={{ background: bg.overlay }}
//         />
//       )}

//       <div className="relative z-10 w-full flex flex-col items-center">
//         <motion.div
//           initial={{ opacity: 0, y: 30 }}
//           animate={{ opacity: 1, y: 0 }}
//           className="w-full max-w-sm p-6 rounded-2xl border border-slate-700 bg-slate-800/90 shadow-xl"
//         >
//           <div className="text-5xl mb-4">♟</div>
//           <h1 className="text-3xl font-black text-white mb-6">Pass & Play</h1>

//           <div className="space-y-3 mb-6">
//             {[
//               { label: "♔ White", val: white, set: setWhite },
//               { label: "♚ Black", val: black, set: setBlack },
//             ].map(({ label, val, set }) => (
//               <div key={label} className="flex items-center gap-3">
//                 <span className="w-20 text-sm text-slate-400 text-right">
//                   {label}
//                 </span>
//                 <input
//                   value={val}
//                   onChange={(e) => set(e.target.value)}
//                   className="flex-1 px-4 py-2.5 rounded-xl bg-slate-700 border border-slate-600 text-white text-sm outline-none"
//                 />
//               </div>
//             ))}
//           </div>

//           <Button
//             className="w-full py-5 bg-amber-500 hover:bg-amber-400 text-black font-bold"
//             onClick={() => onStart(white, black)}
//           >
//             Start Game
//           </Button>
//         </motion.div>
//       </div>
//     </main>
//   );
// }

// export default function LocalPage() {
//   const { selected: bg } = useBackground();

//   const [state, setState] = useState<LocalState | null>(null);
//   const [showSetup, setShowSetup] = useState(true);

//   const bgStyle = bg.src
//     ? {
//         backgroundImage: `url(${bg.src})`,
//         backgroundSize: "cover",
//         backgroundPosition: "center",
//       }
//     : { backgroundColor: "#0f172a" };

//   const initGame = useCallback((whiteName: string, blackName: string) => {
//     setState({
//       chess: new Chess(),
//       moveHistory: [],
//       selectedSquare: null,
//       legalTargets: [],
//       status: "playing",
//       result: null,
//       resultReason: null,
//       playerNames: { white: whiteName, black: blackName },
//     });
//     setShowSetup(false);
//   }, []);

//   const handleSquareClick = useCallback(
//     (square: string) => {
//       if (!state || state.status !== "playing") return;
//       const { chess, selectedSquare, legalTargets } = state;

//       if (selectedSquare && legalTargets.includes(square)) {
//         // Execute move
//         const moveResult = chess.move({
//           from: selectedSquare as Square,
//           to: square as Square,
//           promotion: "q",
//         });
//         if (!moveResult) return;

//         const newHistory = [...state.moveHistory, moveResult.san];
//         let result: typeof state.result = null;
//         let resultReason: string | null = null;
//         let newStatus: GameStatus = "playing";

//         if (chess.isCheckmate()) {
//           result = chess.turn() === "w" ? "black" : "white";
//           resultReason = "checkmate";
//           newStatus = "finished";
//         } else if (chess.isStalemate()) {
//           result = "draw";
//           resultReason = "stalemate";
//           newStatus = "finished";
//         } else if (chess.isInsufficientMaterial()) {
//           result = "draw";
//           resultReason = "insufficient_material";
//           newStatus = "finished";
//         }

//         setState({
//           ...state,
//           chess,
//           moveHistory: newHistory,
//           selectedSquare: null,
//           legalTargets: [],
//           status: newStatus,
//           result,
//           resultReason,
//         });
//         return;
//       }

//       // Select piece
//       const piece = chess.get(square as Square);
//       const myColor = chess.turn() === "w" ? "w" : "b";
//       if (piece && piece.color === myColor) {
//         const moves = chess.moves({ square: square as Square, verbose: true });
//         setState({
//           ...state,
//           selectedSquare: square,
//           legalTargets: moves.map((m) => m.to),
//         });
//       } else {
//         setState({ ...state, selectedSquare: null, legalTargets: [] });
//       }
//     },
//     [state],
//   );

//   const handleResign = useCallback(() => {
//     if (!state) return;
//     const resignColor = state.chess.turn() === "w" ? "white" : "black";
//     const winner = resignColor === "white" ? "black" : "white";
//     setState({
//       ...state,
//       status: "finished",
//       result: winner,
//       resultReason: "resignation",
//     });
//   }, [state]);

//   if (showSetup) return <SetupScreen onStart={initGame} bg={bg} />;
//   if (!state) return null;

//   const currentColor = state.chess.turn() === "w" ? "white" : "black";
//   const currentName = state.playerNames[currentColor];

//   return (
//     <div
//       className="min-h-screen flex flex-col items-center justify-center p-4 relative"
//       style={bgStyle}
//     >
//       {/* Overlay */}
//       {bg.overlay && (
//         <div
//           className="absolute inset-0 pointer-events-none"
//           style={{ background: bg.overlay }}
//         />
//       )}

//       <div className="relative z-10 w-full flex flex-col items-center">
//         <header className="w-full max-w-md flex items-center justify-between mb-4">
//           <span className="text-white font-bold">
//             {state.status === "playing"
//               ? `${currentName}'s turn (${currentColor})`
//               : state.result === "draw"
//                 ? "Draw!"
//                 : `${state.playerNames[state.result!]} wins!`}
//           </span>
//           <div className="flex gap-2">
//             <Button
//               size="sm"
//               variant="ghost"
//               onClick={handleResign}
//               className="text-slate-400 hover:text-white"
//             >
//               <Flag size={14} className="mr-1" /> Resign
//             </Button>
//             <Button
//               size="sm"
//               variant="ghost"
//               onClick={() => {
//                 setState(null);
//                 setShowSetup(true);
//               }}
//               className="text-slate-400 hover:text-white"
//             >
//               <RotateCcw size={14} /> New
//             </Button>
//           </div>
//         </header>

//         <ChessBoard
//           fen={state.chess.fen()}
//           selectedSquare={state.selectedSquare}
//           legalTargets={state.legalTargets}
//           onSquareClick={handleSquareClick}
//           flipped={false}
//         />

//         <MoveList moves={state.moveHistory} className="mt-4 w-full max-w-md" />
//       </div>

//       <AnimatePresence>
//         {state.status === "finished" && (
//           <motion.div
//             initial={{ opacity: 0, scale: 0.9 }}
//             animate={{ opacity: 1, scale: 1 }}
//             className="fixed inset-0 bg-black/60 flex items-center justify-center z-50"
//           >
//             <div className="bg-slate-800 border border-slate-600 p-8 rounded-2xl text-center">
//               <div className="text-6xl mb-4">
//                 {state.result === "draw" ? "🤝" : "🏆"}
//               </div>
//               <h2 className="text-2xl font-black text-white mb-2">
//                 {state.result === "draw"
//                   ? "Draw!"
//                   : `${state.playerNames[state.result!]} Wins!`}
//               </h2>
//               <p className="text-slate-400 capitalize mb-6">
//                 {state.resultReason?.replace(/_/g, " ")}
//               </p>
//               <Button
//                 className="bg-amber-500 hover:bg-amber-400 text-black font-bold"
//                 onClick={() => {
//                   setState(null);
//                   setShowSetup(true);
//                 }}
//               >
//                 <RotateCcw className="mr-2 h-4 w-4" /> Play Again
//               </Button>
//             </div>
//           </motion.div>
//         )}
//       </AnimatePresence>
//     </div>
//   );
// }
"use client";

import { useState, useCallback } from "react";
import { Chess, Square } from "chess.js";
import { motion, AnimatePresence } from "framer-motion";
import { RotateCcw, Flag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ChessBoard } from "../components/Chessboard";
import { MoveList } from "../components/Movelist";
import {
  useBackground,
  BackgroundOption,
} from "@/app/context/BackgroundContext";
import { useSoundManager } from "@/hooks/useSoundManager";

// ─────────────────────────────────────────────────────────────────────────────
// Local pass-and-play mode — no server, pure client state
// ─────────────────────────────────────────────────────────────────────────────

type GameStatus = "setup" | "playing" | "finished";

interface LocalState {
  chess: Chess;
  moveHistory: string[];
  selectedSquare: string | null;
  legalTargets: string[];
  status: GameStatus;
  result: "white" | "black" | "draw" | null;
  resultReason: string | null;
  playerNames: { white: string; black: string };
}

function SetupScreen({
  onStart,
  bg,
}: {
  onStart: (w: string, b: string) => void;
  bg: BackgroundOption;
}) {
  const [white, setWhite] = useState("White");
  const [black, setBlack] = useState("Black");
  const bgStyle = bg.src
    ? {
        backgroundImage: `url(${bg.src})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }
    : { backgroundColor: "#0f172a" };

  return (
    <main
      className="min-h-screen flex flex-col items-center justify-center px-6 text-center relative"
      style={bgStyle}
    >
      {bg.overlay && (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{ background: bg.overlay }}
        />
      )}
      <div className="relative z-10 w-full flex flex-col items-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-sm p-6 rounded-2xl border border-slate-700 bg-slate-800/90 shadow-xl"
        >
          <div className="text-5xl mb-4">♟</div>
          <h1 className="text-3xl font-black text-white mb-6">Pass & Play</h1>
          <div className="space-y-3 mb-6">
            {[
              { label: "♔ White", val: white, set: setWhite },
              { label: "♚ Black", val: black, set: setBlack },
            ].map(({ label, val, set }) => (
              <div key={label} className="flex items-center gap-3">
                <span className="w-20 text-sm text-slate-400 text-right">
                  {label}
                </span>
                <input
                  value={val}
                  onChange={(e) => set(e.target.value)}
                  className="flex-1 px-4 py-2.5 rounded-xl bg-slate-700 border border-slate-600 text-white text-sm outline-none"
                />
              </div>
            ))}
          </div>
          <Button
            className="w-full py-5 bg-amber-500 hover:bg-amber-400 text-black font-bold"
            onClick={() => onStart(white, black)}
          >
            Start Game
          </Button>
        </motion.div>
      </div>
    </main>
  );
}

export default function LocalPage() {
  const { selected: bg } = useBackground();
  const { play } = useSoundManager(); // ← sound hook
  const [state, setState] = useState<LocalState | null>(null);
  const [showSetup, setShowSetup] = useState(true);

  const bgStyle = bg.src
    ? {
        backgroundImage: `url(${bg.src})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }
    : { backgroundColor: "#0f172a" };

  const initGame = useCallback((whiteName: string, blackName: string) => {
    setState({
      chess: new Chess(),
      moveHistory: [],
      selectedSquare: null,
      legalTargets: [],
      status: "playing",
      result: null,
      resultReason: null,
      playerNames: { white: whiteName, black: blackName },
    });
    setShowSetup(false);
  }, []);

  const handleSquareClick = useCallback(
    (square: string) => {
      if (!state || state.status !== "playing") return;

      const { chess, selectedSquare, legalTargets } = state;

      if (selectedSquare && legalTargets.includes(square)) {
        // ── Execute move ────────────────────────────────────────────────────
        const moveResult = chess.move({
          from: selectedSquare as Square,
          to: square as Square,
          promotion: "q",
        });
        if (!moveResult) return;

        // ── Pick the right sound ────────────────────────────────────────────
        // Check game-end first, then specifics, then generic move.
        if (
          chess.isCheckmate() ||
          chess.isStalemate() ||
          chess.isInsufficientMaterial()
        ) {
          play("chessGameEnd");
        } else if (chess.inCheck()) {
          play("chessCheck");
        } else if (
          moveResult.flags.includes("k") ||
          moveResult.flags.includes("q")
        ) {
          // 'k' = king-side castle, 'q' = queen-side castle
          play("chessCastle");
        } else if (moveResult.flags.includes("p")) {
          // 'p' = promotion
          play("chessPromotion");
        } else if (moveResult.captured) {
          play("chessCapture");
        } else {
          play("chessMove");
        }

        // ── Determine game state ────────────────────────────────────────────
        const newHistory = [...state.moveHistory, moveResult.san];
        let result: typeof state.result = null;
        let resultReason: string | null = null;
        let newStatus: GameStatus = "playing";

        if (chess.isCheckmate()) {
          result = chess.turn() === "w" ? "black" : "white";
          resultReason = "checkmate";
          newStatus = "finished";
        } else if (chess.isStalemate()) {
          result = "draw";
          resultReason = "stalemate";
          newStatus = "finished";
        } else if (chess.isInsufficientMaterial()) {
          result = "draw";
          resultReason = "insufficient_material";
          newStatus = "finished";
        }

        setState({
          ...state,
          chess,
          moveHistory: newHistory,
          selectedSquare: null,
          legalTargets: [],
          status: newStatus,
          result,
          resultReason,
        });
        return;
      }

      // ── Select piece ────────────────────────────────────────────────────────
      const piece = chess.get(square as Square);
      const myColor = chess.turn() === "w" ? "w" : "b";
      if (piece && piece.color === myColor) {
        const moves = chess.moves({ square: square as Square, verbose: true });
        setState({
          ...state,
          selectedSquare: square,
          legalTargets: moves.map((m) => m.to),
        });
      } else {
        setState({ ...state, selectedSquare: null, legalTargets: [] });
      }
    },
    [state, play],
  );

  const handleResign = useCallback(() => {
    if (!state) return;
    const resignColor = state.chess.turn() === "w" ? "white" : "black";
    const winner = resignColor === "white" ? "black" : "white";
    setState({
      ...state,
      status: "finished",
      result: winner,
      resultReason: "resignation",
    });
  }, [state]);

  if (showSetup) return <SetupScreen onStart={initGame} bg={bg} />;
  if (!state) return null;

  const currentColor = state.chess.turn() === "w" ? "white" : "black";
  const currentName = state.playerNames[currentColor];

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center p-4 relative"
      style={bgStyle}
    >
      {bg.overlay && (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{ background: bg.overlay }}
        />
      )}

      <div className="relative z-10 w-full flex flex-col items-center">
        <header className="w-full max-w-md flex items-center justify-between mb-4">
          <span className="text-white font-bold">
            {state.status === "playing"
              ? `${currentName}'s turn (${currentColor})`
              : state.result === "draw"
                ? "Draw!"
                : `${state.playerNames[state.result!]} wins!`}
          </span>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="ghost"
              onClick={handleResign}
              className="text-slate-400 hover:text-white"
            >
              <Flag size={14} className="mr-1" /> Resign
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                setState(null);
                setShowSetup(true);
              }}
              className="text-slate-400 hover:text-white"
            >
              <RotateCcw size={14} /> New
            </Button>
          </div>
        </header>

        {/* Board — theme is read from context automatically */}
        <ChessBoard
          fen={state.chess.fen()}
          selectedSquare={state.selectedSquare}
          legalTargets={state.legalTargets}
          onSquareClick={handleSquareClick}
          flipped={false}
        />

        <MoveList moves={state.moveHistory} className="mt-4 w-full max-w-md" />
      </div>

      <AnimatePresence>
        {state.status === "finished" && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="fixed inset-0 bg-black/60 flex items-center justify-center z-50"
          >
            <div className="bg-slate-800 border border-slate-600 p-8 rounded-2xl text-center">
              <div className="text-6xl mb-4">
                {state.result === "draw" ? "🤝" : "🏆"}
              </div>
              <h2 className="text-2xl font-black text-white mb-2">
                {state.result === "draw"
                  ? "Draw!"
                  : `${state.playerNames[state.result!]} Wins!`}
              </h2>
              <p className="text-slate-400 capitalize mb-6">
                {state.resultReason?.replace(/_/g, " ")}
              </p>
              <Button
                className="bg-amber-500 hover:bg-amber-400 text-black font-bold"
                onClick={() => {
                  setState(null);
                  setShowSetup(true);
                }}
              >
                <RotateCcw className="mr-2 h-4 w-4" /> Play Again
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
