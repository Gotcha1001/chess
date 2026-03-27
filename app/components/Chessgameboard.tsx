// "use client";
// import { useMutation } from "convex/react";
// import { api } from "@/convex/_generated/api";
// import { motion, AnimatePresence } from "framer-motion";
// import { useState, useCallback } from "react";
// import { toast } from "sonner";
// import { useRouter } from "next/navigation";
// import { ArrowLeft, Flag, Handshake } from "lucide-react";
// import { Id } from "@/convex/_generated/dataModel";
// import { Chess, Square } from "chess.js";
// import { PlayerCard } from "./Playercard";
// import { ChessBoard } from "./Chessboard";
// import { MoveList } from "./Movelist";
// import { useBackground } from "@/app/context/BackgroundContext"; // ← Added

// // ─────────────────────────────────────────────────────────────────────
// // Types
// // ─────────────────────────────────────────────────────────────────────

// interface Room {
//   _id: Id<"rooms">;
//   name: string;
//   hostId: string;
//   timeControl: "bullet" | "blitz" | "rapid" | "classical";
// }

// interface Player {
//   _id: Id<"players">;
//   userId: string;
//   name: string;
//   avatarUrl?: string;
//   isBot: boolean;
//   color: "white" | "black" | "unassigned";
//   timeRemainingMs: number;
// }

// interface Game {
//   _id: Id<"games">;
//   fen: string;
//   moveHistory: string;
//   phase: "waiting" | "active" | "promotion" | "finished";
//   turn: "white" | "black";
//   moveNumber: number;
//   whitePlayerId: string;
//   blackPlayerId: string;
//   result?: string;
//   resultReason?: string;
//   winnerId?: string;
//   lastAction?: string;
//   actionLog: string;
//   status: "active" | "finished";
// }

// interface Props {
//   room: Room;
//   game: Game;
//   players: Player[];
//   currentUserId: string;
// }

// // ─────────────────────────────────────────────────────────────────────
// // Main Gameboard
// // ─────────────────────────────────────────────────────────────────────

// export default function ChessGameboard({
//   room,
//   game,
//   players,
//   currentUserId,
// }: Props) {
//   const { selected: bg } = useBackground(); // ← Added

//   const router = useRouter();
//   const makeMove = useMutation(api.game.makeMove);
//   const resign = useMutation(api.game.resign);
//   const offerDraw = useMutation(api.game.offerDraw);
//   const acceptDraw = useMutation(api.game.acceptDraw);

//   const [selectedSquare, setSelectedSquare] = useState<string | null>(null);
//   const [legalTargets, setLegalTargets] = useState<string[]>([]);
//   const [promotionPending, setPromotionPending] = useState<{
//     from: string;
//     to: string;
//   } | null>(null);

//   const myPlayer = players.find((p) => p.userId === currentUserId);
//   const myColor = myPlayer?.color ?? "white";
//   const isMyTurn = game.turn === myColor && game.phase === "active";
//   const flipped = myColor === "black";
//   const moveHistory: string[] = JSON.parse(game.moveHistory);

//   const bgStyle = bg.src
//     ? {
//         backgroundImage: `url(${bg.src})`,
//         backgroundSize: "cover",
//         backgroundPosition: "center",
//       }
//     : { backgroundColor: "#0f172a" };

//   const handleSquareClick = useCallback(
//     async (square: string) => {
//       if (!isMyTurn || game.phase !== "active") return;
//       const chess = new Chess(game.fen);

//       if (selectedSquare && legalTargets.includes(square)) {
//         const piece = chess.get(selectedSquare as Square);
//         const isPromotion =
//           piece?.type === "p" &&
//           ((myColor === "white" && square[1] === "8") ||
//             (myColor === "black" && square[1] === "1"));

//         if (isPromotion) {
//           setPromotionPending({ from: selectedSquare, to: square });
//           return;
//         }

//         try {
//           await makeMove({
//             roomId: room._id,
//             userId: currentUserId,
//             from: selectedSquare,
//             to: square,
//           });
//         } catch (e: unknown) {
//           toast.error(e instanceof Error ? e.message : "Illegal move");
//         }
//         setSelectedSquare(null);
//         setLegalTargets([]);
//         return;
//       }

//       // Select piece
//       const piece = chess.get(square as Square);
//       const myChessColor = myColor === "white" ? "w" : "b";
//       if (piece && piece.color === myChessColor) {
//         const moves = chess.moves({ square: square as Square, verbose: true });
//         setSelectedSquare(square);
//         setLegalTargets(moves.map((m) => m.to));
//       } else {
//         setSelectedSquare(null);
//         setLegalTargets([]);
//       }
//     },
//     [
//       isMyTurn,
//       game,
//       selectedSquare,
//       legalTargets,
//       myColor,
//       makeMove,
//       room._id,
//       currentUserId,
//     ],
//   );

//   const handlePromotion = async (piece: string) => {
//     if (!promotionPending) return;
//     try {
//       await makeMove({
//         roomId: room._id,
//         userId: currentUserId,
//         from: promotionPending.from,
//         to: promotionPending.to,
//         promotion: piece,
//       });
//     } catch {
//       toast.error("Move failed");
//     }
//     setPromotionPending(null);
//     setSelectedSquare(null);
//     setLegalTargets([]);
//   };

//   const opponent = players.find((p) => p.userId !== currentUserId);

//   return (
//     <div
//       className="min-h-screen flex flex-col items-center p-4 relative"
//       style={bgStyle}
//     >
//       {/* Background Overlay */}
//       {bg.overlay && (
//         <div
//           className="absolute inset-0 pointer-events-none"
//           style={{ background: bg.overlay }}
//         />
//       )}

//       <div className="relative z-10 w-full flex flex-col items-center">
//         {/* Header */}
//         <header className="w-full max-w-md flex items-center justify-between mb-4">
//           <button
//             onClick={() => router.push("/lobby")}
//             className="text-slate-400 hover:text-white flex items-center gap-1 text-sm"
//           >
//             <ArrowLeft size={16} /> Lobby
//           </button>
//           <span className="text-slate-300 font-semibold">{room.name}</span>
//           <div className="flex gap-2">
//             {game.phase === "active" && (
//               <>
//                 {game.lastAction?.includes("Draw offered") && isMyTurn && (
//                   <button
//                     onClick={() =>
//                       acceptDraw({ roomId: room._id, userId: currentUserId })
//                     }
//                     className="text-xs px-3 py-1.5 rounded-lg bg-green-700/60 text-green-300 hover:bg-green-700 animate-pulse"
//                   >
//                     <Handshake size={12} className="inline mr-1" /> Accept Draw
//                   </button>
//                 )}

//                 {isMyTurn && (
//                   <>
//                     {!game.lastAction?.includes("Draw offered") && (
//                       <button
//                         onClick={() =>
//                           offerDraw({ roomId: room._id, userId: currentUserId })
//                         }
//                         className="text-xs px-3 py-1.5 rounded-lg bg-slate-700 text-slate-300 hover:bg-slate-600"
//                       >
//                         <Handshake size={12} className="inline mr-1" /> Draw
//                       </button>
//                     )}
//                     <button
//                       onClick={() =>
//                         resign({ roomId: room._id, userId: currentUserId })
//                       }
//                       className="text-xs px-3 py-1.5 rounded-lg bg-red-900/50 text-red-300 hover:bg-red-900"
//                     >
//                       <Flag size={12} className="inline mr-1" /> Resign
//                     </button>
//                   </>
//                 )}
//               </>
//             )}
//           </div>
//         </header>

//         {/* Opponent info */}
//         {opponent && (
//           <PlayerCard
//             player={opponent}
//             isActive={game.turn !== myColor}
//             className="w-full max-w-md mb-2"
//           />
//         )}

//         {/* Chess board */}
//         <ChessBoard
//           fen={game.fen}
//           selectedSquare={selectedSquare}
//           legalTargets={legalTargets}
//           onSquareClick={handleSquareClick}
//           flipped={flipped}
//           disabled={!isMyTurn || game.phase !== "active"}
//         />

//         {/* My info */}
//         {myPlayer && (
//           <PlayerCard
//             player={myPlayer}
//             isActive={game.turn === myColor}
//             className="w-full max-w-md mt-2"
//           />
//         )}

//         {/* Move list */}
//         <MoveList moves={moveHistory} className="mt-4 w-full max-w-md" />
//       </div>

//       {/* Promotion modal */}
//       <AnimatePresence>
//         {promotionPending && (
//           <motion.div
//             initial={{ opacity: 0 }}
//             animate={{ opacity: 1 }}
//             className="fixed inset-0 bg-black/70 flex items-center justify-center z-50"
//           >
//             <div className="bg-slate-800 border border-slate-600 p-6 rounded-2xl text-center">
//               <h3 className="text-white font-bold mb-4">
//                 Choose promotion piece
//               </h3>
//               <div className="flex gap-3">
//                 {[
//                   {
//                     piece: "q",
//                     symbol: myColor === "white" ? "♕" : "♛",
//                     label: "Queen",
//                   },
//                   {
//                     piece: "r",
//                     symbol: myColor === "white" ? "♖" : "♜",
//                     label: "Rook",
//                   },
//                   {
//                     piece: "b",
//                     symbol: myColor === "white" ? "♗" : "♝",
//                     label: "Bishop",
//                   },
//                   {
//                     piece: "n",
//                     symbol: myColor === "white" ? "♘" : "♞",
//                     label: "Knight",
//                   },
//                 ].map(({ piece, symbol, label }) => (
//                   <button
//                     key={piece}
//                     onClick={() => handlePromotion(piece)}
//                     className="flex flex-col items-center p-3 rounded-xl bg-slate-700 hover:bg-amber-500 hover:text-black text-white transition-all"
//                   >
//                     <span className="text-4xl">{symbol}</span>
//                     <span className="text-xs mt-1">{label}</span>
//                   </button>
//                 ))}
//               </div>
//             </div>
//           </motion.div>
//         )}
//       </AnimatePresence>

//       {/* Game over banner */}
//       <AnimatePresence>
//         {game.phase === "finished" && (
//           <motion.div
//             initial={{ opacity: 0, y: 40 }}
//             animate={{ opacity: 1, y: 0 }}
//             className="fixed bottom-6 left-4 right-4 max-w-md mx-auto bg-slate-800 border border-slate-600 rounded-2xl p-5 text-center shadow-2xl z-40"
//           >
//             <div className="text-4xl mb-2">
//               {game.result === "draw"
//                 ? "🤝"
//                 : game.winnerId === currentUserId
//                   ? "🏆"
//                   : "💀"}
//             </div>
//             <h3 className="text-xl font-black text-white">
//               {game.result === "draw"
//                 ? "Draw!"
//                 : game.winnerId === currentUserId
//                   ? "You win!"
//                   : "You lose!"}
//             </h3>
//             <p className="text-slate-400 text-sm capitalize mt-1">
//               {game.resultReason?.replace(/_/g, " ")}
//             </p>
//             <button
//               onClick={() => router.push("/lobby")}
//               className="mt-4 px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-sm"
//             >
//               Back to Lobby
//             </button>
//           </motion.div>
//         )}
//       </AnimatePresence>
//     </div>
//   );
// }

"use client";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useCallback, useEffect, useRef } from "react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { ArrowLeft, Flag, Handshake } from "lucide-react";
import { Id } from "@/convex/_generated/dataModel";
import { Chess, Square } from "chess.js";
import { PlayerCard } from "./Playercard";
import { ChessBoard } from "./Chessboard";
import { useBackground } from "@/app/context/BackgroundContext";
import { useSoundManager } from "@/hooks/useSoundManager";

// ─────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────

interface Room {
  _id: Id<"rooms">;
  name: string;
  hostId: string;
  timeControl: "bullet" | "blitz" | "rapid" | "classical";
}

interface Player {
  _id: Id<"players">;
  userId: string;
  name: string;
  avatarUrl?: string;
  isBot: boolean;
  color: "white" | "black" | "unassigned";
  timeRemainingMs: number;
}

interface Game {
  _id: Id<"games">;
  fen: string;
  moveHistory: string;
  phase: "waiting" | "active" | "promotion" | "finished";
  turn: "white" | "black";
  moveNumber: number;
  whitePlayerId: string;
  blackPlayerId: string;
  result?: string;
  resultReason?: string;
  winnerId?: string;
  lastAction?: string;
  actionLog: string;
  status: "active" | "finished";
}

interface Props {
  room: Room;
  game: Game;
  players: Player[];
  currentUserId: string;
}

// ─────────────────────────────────────────────────────────────────────
// Main Gameboard
// ─────────────────────────────────────────────────────────────────────

export default function ChessGameboard({
  room,
  game,
  players,
  currentUserId,
}: Props) {
  const { selected: bg } = useBackground();
  const { play } = useSoundManager();

  const router = useRouter();
  const makeMove = useMutation(api.game.makeMove);
  const resign = useMutation(api.game.resign);
  const offerDraw = useMutation(api.game.offerDraw);
  const acceptDraw = useMutation(api.game.acceptDraw);

  const [selectedSquare, setSelectedSquare] = useState<string | null>(null);
  const [legalTargets, setLegalTargets] = useState<string[]>([]);
  const [promotionPending, setPromotionPending] = useState<{
    from: string;
    to: string;
  } | null>(null);

  const myPlayer = players.find((p) => p.userId === currentUserId);
  const myColor = myPlayer?.color ?? "white";
  const isMyTurn = game.turn === myColor && game.phase === "active";
  const flipped = myColor === "black";

  // ── Sound: react to game.fen changes (moves arrive via Convex subscription) ──
  const prevFenRef = useRef<string>(game.fen);
  const prevPhaseRef = useRef<string>(game.phase);

  useEffect(() => {
    const prevFen = prevFenRef.current;
    const prevPhase = prevPhaseRef.current;
    prevFenRef.current = game.fen;
    prevPhaseRef.current = game.phase;

    // Game just finished
    if (game.phase === "finished" && prevPhase !== "finished") {
      play("chessGameEnd");
      return;
    }

    // No move happened yet
    if (game.fen === prevFen) return;

    // Diff the board to work out what kind of move it was
    const prev = new Chess(prevFen);
    const curr = new Chess(game.fen);

    // Check detection on the new position
    if (curr.inCheck()) {
      play("chessCheck");
      return;
    }

    // Count material to detect a capture
    const countMaterial = (c: Chess) =>
      c
        .board()
        .flat()
        .filter((p) => p !== null).length;

    if (countMaterial(curr) < countMaterial(prev)) {
      play("chessCapture");
      return;
    }

    // Detect castling: king moved 2 squares
    const prevBoard = prev.board();
    const currBoard = curr.board();
    for (let r = 0; r < 8; r++) {
      for (let f = 0; f < 8; f++) {
        const p = prevBoard[r][f];
        const c = currBoard[r][f];
        if (p?.type === "k" && !c) {
          // King left this square — check if it moved 2 files
          const destFile = currBoard[r].findIndex(
            (sq) => sq?.type === "k" && sq.color === p.color,
          );
          if (Math.abs(destFile - f) === 2) {
            play("chessCastle");
            return;
          }
        }
      }
    }

    // Detect promotion: a pawn disappeared from rank 7/2 and a queen/rook/bishop/knight appeared on rank 8/1
    const prevPawns = prev
      .board()
      .flat()
      .filter((p) => p?.type === "p").length;
    const currPawns = curr
      .board()
      .flat()
      .filter((p) => p?.type === "p").length;
    if (currPawns < prevPawns) {
      play("chessPromotion");
      return;
    }

    play("chessMove");
  }, [game.fen, game.phase, play]);

  const bgStyle = bg.src
    ? {
        backgroundImage: `url(${bg.src})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }
    : { backgroundColor: "#0f172a" };

  const handleSquareClick = useCallback(
    async (square: string) => {
      if (!isMyTurn || game.phase !== "active") return;
      const chess = new Chess(game.fen);

      if (selectedSquare && legalTargets.includes(square)) {
        const piece = chess.get(selectedSquare as Square);
        const isPromotion =
          piece?.type === "p" &&
          ((myColor === "white" && square[1] === "8") ||
            (myColor === "black" && square[1] === "1"));

        if (isPromotion) {
          setPromotionPending({ from: selectedSquare, to: square });
          return;
        }

        try {
          await makeMove({
            roomId: room._id,
            userId: currentUserId,
            from: selectedSquare,
            to: square,
          });
        } catch (e: unknown) {
          toast.error(e instanceof Error ? e.message : "Illegal move");
        }
        setSelectedSquare(null);
        setLegalTargets([]);
        return;
      }

      const piece = chess.get(square as Square);
      const myChessColor = myColor === "white" ? "w" : "b";
      if (piece && piece.color === myChessColor) {
        const moves = chess.moves({ square: square as Square, verbose: true });
        setSelectedSquare(square);
        setLegalTargets(moves.map((m) => m.to));
      } else {
        setSelectedSquare(null);
        setLegalTargets([]);
      }
    },
    [
      isMyTurn,
      game,
      selectedSquare,
      legalTargets,
      myColor,
      makeMove,
      room._id,
      currentUserId,
    ],
  );

  const handlePromotion = async (piece: string) => {
    if (!promotionPending) return;
    try {
      await makeMove({
        roomId: room._id,
        userId: currentUserId,
        from: promotionPending.from,
        to: promotionPending.to,
        promotion: piece,
      });
    } catch {
      toast.error("Move failed");
    }
    setPromotionPending(null);
    setSelectedSquare(null);
    setLegalTargets([]);
  };

  const opponent = players.find((p) => p.userId !== currentUserId);

  return (
    <div
      className="min-h-screen flex flex-col items-center p-4 relative"
      style={bgStyle}
    >
      {/* Background Overlay */}
      {bg.overlay && (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{ background: bg.overlay }}
        />
      )}

      <div className="relative z-10 w-full flex flex-col items-center">
        {/* Header */}
        <header className="w-full max-w-md flex items-center justify-between mb-4">
          <button
            onClick={() => router.push("/lobby")}
            className="text-slate-400 hover:text-white flex items-center gap-1 text-sm"
          >
            <ArrowLeft size={16} /> Lobby
          </button>
          <span className="text-slate-300 font-semibold">{room.name}</span>
          <div className="flex gap-2">
            {game.phase === "active" && (
              <>
                {game.lastAction?.includes("Draw offered") && isMyTurn && (
                  <button
                    onClick={() =>
                      acceptDraw({ roomId: room._id, userId: currentUserId })
                    }
                    className="text-xs px-3 py-1.5 rounded-lg bg-green-700/60 text-green-300 hover:bg-green-700 animate-pulse"
                  >
                    <Handshake size={12} className="inline mr-1" /> Accept Draw
                  </button>
                )}
                {isMyTurn && (
                  <>
                    {!game.lastAction?.includes("Draw offered") && (
                      <button
                        onClick={() =>
                          offerDraw({ roomId: room._id, userId: currentUserId })
                        }
                        className="text-xs px-3 py-1.5 rounded-lg bg-slate-700 text-slate-300 hover:bg-slate-600"
                      >
                        <Handshake size={12} className="inline mr-1" /> Draw
                      </button>
                    )}
                    <button
                      onClick={() =>
                        resign({ roomId: room._id, userId: currentUserId })
                      }
                      className="text-xs px-3 py-1.5 rounded-lg bg-red-900/50 text-red-300 hover:bg-red-900"
                    >
                      <Flag size={12} className="inline mr-1" /> Resign
                    </button>
                  </>
                )}
              </>
            )}
          </div>
        </header>

        {/* Opponent info */}
        {opponent && (
          <PlayerCard
            player={opponent}
            isActive={game.turn !== myColor}
            className="w-full max-w-md mb-2"
          />
        )}

        {/* Chess board */}
        <ChessBoard
          fen={game.fen}
          selectedSquare={selectedSquare}
          legalTargets={legalTargets}
          onSquareClick={handleSquareClick}
          flipped={flipped}
          disabled={!isMyTurn || game.phase !== "active"}
        />

        {/* My info */}
        {myPlayer && (
          <PlayerCard
            player={myPlayer}
            isActive={game.turn === myColor}
            className="w-full max-w-md mt-2"
          />
        )}

        {/* ── Turn indicator (replaces MoveList) ── */}
        {game.phase === "active" && (
          <div className="mt-4 w-full max-w-md flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800/80 border border-slate-700">
            <div
              className={`w-3 h-3 rounded-full border ${
                game.turn === "white"
                  ? "bg-white border-slate-400"
                  : "bg-slate-900 border-slate-400"
              }`}
            />
            <span className="text-sm font-semibold text-slate-300">
              {isMyTurn
                ? "Your turn"
                : `${opponent?.name ?? "Opponent"}'s turn`}
            </span>
          </div>
        )}
      </div>

      {/* Promotion modal */}
      <AnimatePresence>
        {promotionPending && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 bg-black/70 flex items-center justify-center z-50"
          >
            <div className="bg-slate-800 border border-slate-600 p-6 rounded-2xl text-center">
              <h3 className="text-white font-bold mb-4">
                Choose promotion piece
              </h3>
              <div className="flex gap-3">
                {[
                  {
                    piece: "q",
                    symbol: myColor === "white" ? "♕" : "♛",
                    label: "Queen",
                  },
                  {
                    piece: "r",
                    symbol: myColor === "white" ? "♖" : "♜",
                    label: "Rook",
                  },
                  {
                    piece: "b",
                    symbol: myColor === "white" ? "♗" : "♝",
                    label: "Bishop",
                  },
                  {
                    piece: "n",
                    symbol: myColor === "white" ? "♘" : "♞",
                    label: "Knight",
                  },
                ].map(({ piece, symbol, label }) => (
                  <button
                    key={piece}
                    onClick={() => handlePromotion(piece)}
                    className="flex flex-col items-center p-3 rounded-xl bg-slate-700 hover:bg-amber-500 hover:text-black text-white transition-all"
                  >
                    <span className="text-4xl">{symbol}</span>
                    <span className="text-xs mt-1">{label}</span>
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Game over banner */}
      <AnimatePresence>
        {game.phase === "finished" && (
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            className="fixed bottom-6 left-4 right-4 max-w-md mx-auto bg-slate-800 border border-slate-600 rounded-2xl p-5 text-center shadow-2xl z-40"
          >
            <div className="text-4xl mb-2">
              {game.result === "draw"
                ? "🤝"
                : game.winnerId === currentUserId
                  ? "🏆"
                  : "💀"}
            </div>
            <h3 className="text-xl font-black text-white">
              {game.result === "draw"
                ? "Draw!"
                : game.winnerId === currentUserId
                  ? "You win!"
                  : "You lose!"}
            </h3>
            <p className="text-slate-400 text-sm capitalize mt-1">
              {game.resultReason?.replace(/_/g, " ")}
            </p>
            <button
              onClick={() => router.push("/lobby")}
              className="mt-4 px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-sm"
            >
              Back to Lobby
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
