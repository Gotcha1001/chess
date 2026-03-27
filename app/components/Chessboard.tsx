// "use client";

// import { useMemo } from "react";
// import { Chess, Square } from "chess.js";
// import Image from "next/image";
// import { useBoardTheme } from "../context/Boardthemecontext";

// // ─── Piece helpers ────────────────────────────────────────────────────────────

// const PIECE_NAMES: Record<string, string> = {
//   k: "king",
//   q: "queen",
//   r: "rook",
//   b: "bishop",
//   n: "knight",
//   p: "pawn",
// };

// const PIECE_SRC = (color: "w" | "b", type: string): string =>
//   `/pieces/${color}_${PIECE_NAMES[type]}_svg_NoShadow.svg`;

// // ─── Props ────────────────────────────────────────────────────────────────────
// // Identical to before — nothing in the parent pages needs to change.

// export interface ChessBoardProps {
//   fen: string;
//   selectedSquare?: string | null;
//   legalTargets?: string[];
//   onSquareClick?: (square: string) => void;
//   flipped?: boolean;
//   disabled?: boolean;
//   lastMove?: { from: string; to: string } | null;
// }

// // ─── Component ────────────────────────────────────────────────────────────────

// export function ChessBoard({
//   fen,
//   selectedSquare,
//   legalTargets = [],
//   onSquareClick,
//   flipped = false,
//   disabled = false,
//   lastMove,
// }: ChessBoardProps) {
//   const chess = useMemo(() => new Chess(fen), [fen]);
//   const { theme: t } = useBoardTheme(); // ← pulls the active theme globally

//   const ranks = flipped
//     ? ["1", "2", "3", "4", "5", "6", "7", "8"]
//     : ["8", "7", "6", "5", "4", "3", "2", "1"];

//   const files = flipped
//     ? ["h", "g", "f", "e", "d", "c", "b", "a"]
//     : ["a", "b", "c", "d", "e", "f", "g", "h"];

//   return (
//     <div
//       className="relative w-full max-w-md aspect-square select-none rounded-sm overflow-hidden"
//       style={{ border: `2px solid ${t.border}` }}
//     >
//       <div className="grid grid-cols-8 grid-rows-8 w-full h-full">
//         {ranks.map((rank, ri) =>
//           files.map((file, fi) => {
//             const sq = (file + rank) as Square;
//             const piece = chess.get(sq);
//             const isLight = (ri + fi) % 2 === 0;
//             const isSelected = selectedSquare === sq;
//             const isTarget = legalTargets.includes(sq);
//             const isLastMove = lastMove?.from === sq || lastMove?.to === sq;

//             // Resolve square colour from theme
//             let bgColor = isLight ? t.light : t.dark;
//             if (isLastMove)
//               bgColor = isLight ? t.lastMoveLight : t.lastMoveDark;
//             if (isSelected) bgColor = t.selected;

//             return (
//               <div
//                 key={sq}
//                 onClick={() => !disabled && onSquareClick?.(sq)}
//                 className={`relative ${
//                   !disabled
//                     ? "cursor-pointer hover:brightness-110"
//                     : "cursor-default"
//                 }`}
//                 style={{ backgroundColor: bgColor, paddingBottom: "100%" }}
//               >
//                 <div className="absolute inset-0 flex items-center justify-center">
//                   {/* Rank label — leftmost file only */}
//                   {fi === 0 && (
//                     <span
//                       className="absolute top-0.5 left-0.5 text-[9px] font-bold opacity-60 leading-none z-10"
//                       style={{ color: t.labelColor }}
//                     >
//                       {rank}
//                     </span>
//                   )}

//                   {/* File label — bottom rank only */}
//                   {ri === 7 && (
//                     <span
//                       className="absolute bottom-0.5 right-0.5 text-[9px] font-bold opacity-60 leading-none z-10"
//                       style={{ color: t.labelColor }}
//                     >
//                       {file}
//                     </span>
//                   )}

//                   {/* Legal move dot */}
//                   {isTarget && !piece && (
//                     <div className="w-[28%] h-[28%] rounded-full bg-black/25 z-10" />
//                   )}

//                   {/* Legal capture ring */}
//                   {isTarget && piece && (
//                     <div className="absolute inset-0 ring-[5px] ring-inset ring-black/25 z-10" />
//                   )}

//                   {/* Piece image */}
//                   {piece && (
//                     <Image
//                       src={PIECE_SRC(piece.color, piece.type)}
//                       alt={`${piece.color}${piece.type}`}
//                       draggable={false}
//                       fill
//                       className="absolute inset-0 w-full h-full object-contain p-[6%] z-10 select-none"
//                     />
//                   )}
//                 </div>
//               </div>
//             );
//           }),
//         )}
//       </div>
//     </div>
//   );
// }
"use client";

import { useMemo } from "react";
import { Chess, Square } from "chess.js";
import Image from "next/image";
import { useBoardTheme } from "../context/Boardthemecontext";

// ─── Piece helpers ────────────────────────────────────────────────────────────

const PIECE_NAMES: Record<string, string> = {
  k: "king",
  q: "queen",
  r: "rook",
  b: "bishop",
  n: "knight",
  p: "pawn",
};

const PIECE_SRC = (color: "w" | "b", type: string): string =>
  `/pieces/${color}_${PIECE_NAMES[type]}_svg_NoShadow.svg`;

// ─── Props ────────────────────────────────────────────────────────────────────

export interface ChessBoardProps {
  fen: string;
  selectedSquare?: string | null;
  legalTargets?: string[];
  onSquareClick?: (square: string) => void;
  flipped?: boolean;
  disabled?: boolean;
  lastMove?: { from: string; to: string } | null;
}

// ─── Component ────────────────────────────────────────────────────────────────

export function ChessBoard({
  fen,
  selectedSquare,
  legalTargets = [],
  onSquareClick,
  flipped = false,
  disabled = false,
  lastMove,
}: ChessBoardProps) {
  const chess = useMemo(() => new Chess(fen), [fen]);
  const { theme: t } = useBoardTheme();

  const ranks = flipped
    ? ["1", "2", "3", "4", "5", "6", "7", "8"]
    : ["8", "7", "6", "5", "4", "3", "2", "1"];

  const files = flipped
    ? ["h", "g", "f", "e", "d", "c", "b", "a"]
    : ["a", "b", "c", "d", "e", "f", "g", "h"];

  return (
    // ── Outer wrapper — applies the board-level glow for magical themes
    <div
      className="relative w-full max-w-md aspect-square select-none rounded-sm overflow-hidden"
      style={{
        border: `2px solid ${t.border}`,
        // boardGlow is the outer glow/shadow for magical themes; falls back to none
        boxShadow: t.boardGlow ?? "none",
      }}
    >
      <div className="grid grid-cols-8 grid-rows-8 w-full h-full">
        {ranks.map((rank, ri) =>
          files.map((file, fi) => {
            const sq = (file + rank) as Square;
            const piece = chess.get(sq);
            const isLight = (ri + fi) % 2 === 0;
            const isSelected = selectedSquare === sq;
            const isTarget = legalTargets.includes(sq);
            const isLastMove = lastMove?.from === sq || lastMove?.to === sq;

            // ── Resolve background ────────────────────────────────────────
            // Priority: selected > lastMove > gradient/color
            let squareBg: string;
            if (isSelected) {
              squareBg = t.selected;
            } else if (isLastMove) {
              squareBg = isLight ? t.lastMoveLight : t.lastMoveDark;
            } else if (isLight) {
              // Use gradient if theme provides one, else flat color
              squareBg = t.lightBg ?? t.light;
            } else {
              squareBg = t.darkBg ?? t.dark;
            }

            return (
              <div
                key={sq}
                onClick={() => !disabled && onSquareClick?.(sq)}
                className={`relative ${
                  !disabled
                    ? "cursor-pointer hover:brightness-110"
                    : "cursor-default"
                }`}
                style={{
                  background: squareBg,
                  paddingBottom: "100%",
                  // Per-square inner glow on hover (magical themes only)
                  transition: "box-shadow 0.15s ease",
                }}
                onMouseEnter={(e) => {
                  if (t.squareHoverShadow && !disabled) {
                    (e.currentTarget as HTMLElement).style.boxShadow =
                      t.squareHoverShadow;
                  }
                }}
                onMouseLeave={(e) => {
                  (e.currentTarget as HTMLElement).style.boxShadow = "none";
                }}
              >
                <div className="absolute inset-0 flex items-center justify-center">
                  {/* Rank label — leftmost file only */}
                  {fi === 0 && (
                    <span
                      className="absolute top-0.5 left-0.5 text-[9px] font-bold opacity-60 leading-none z-10"
                      style={{ color: t.labelColor }}
                    >
                      {rank}
                    </span>
                  )}

                  {/* File label — bottom rank only */}
                  {ri === 7 && (
                    <span
                      className="absolute bottom-0.5 right-0.5 text-[9px] font-bold opacity-60 leading-none z-10"
                      style={{ color: t.labelColor }}
                    >
                      {file}
                    </span>
                  )}

                  {/* Legal move dot */}
                  {isTarget && !piece && (
                    <div className="w-[28%] h-[28%] rounded-full bg-black/25 z-10" />
                  )}

                  {/* Legal capture ring */}
                  {isTarget && piece && (
                    <div className="absolute inset-0 ring-[5px] ring-inset ring-black/25 z-10" />
                  )}

                  {/* Piece image */}
                  {piece && (
                    <Image
                      src={PIECE_SRC(piece.color, piece.type)}
                      alt={`${piece.color}${piece.type}`}
                      draggable={false}
                      fill
                      className="absolute inset-0 w-full h-full object-contain p-[6%] z-10 select-none"
                    />
                  )}
                </div>
              </div>
            );
          }),
        )}
      </div>
    </div>
  );
}
