import { Chess, Square } from "chess.js";

// ─────────────────────────────────────────────────────────────────────
// Shared chess utilities — FEN helpers, board rendering, move gen
// Used by both the Convex backend and the client
// ─────────────────────────────────────────────────────────────────────

export type PieceColor = "white" | "black";
export type PieceType = "p" | "n" | "b" | "r" | "q" | "k";

export interface BoardSquare {
  square: Square;
  piece: { type: PieceType; color: "w" | "b" } | null;
  isLight: boolean;
}

export interface ValidMove {
  from: Square;
  to: Square;
  san: string;
  promotion?: string;
}

/** Parse FEN and return 8x8 board grid (rank 8 first) */
export function fenToBoard(fen: string): BoardSquare[][] {
  const chess = new Chess(fen);
  const board: BoardSquare[][] = [];
  const ranks = ["8", "7", "6", "5", "4", "3", "2", "1"];
  const files = ["a", "b", "c", "d", "e", "f", "g", "h"];

  for (const rank of ranks) {
    const row: BoardSquare[] = [];
    for (let fi = 0; fi < 8; fi++) {
      const sq = (files[fi] + rank) as Square;
      const piece = chess.get(sq);
      const fileIdx = fi;
      const rankIdx = parseInt(rank) - 1;
      row.push({
        square: sq,
        piece: piece || null,
        isLight: (fileIdx + rankIdx) % 2 === 1,
      });
    }
    board.push(row);
  }
  return board;
}

/** Get all legal destinations for a piece on a given square */
export function getLegalMovesFrom(fen: string, from: Square): Square[] {
  const chess = new Chess(fen);
  return chess.moves({ square: from, verbose: true }).map((m) => m.to as Square);
}

/** Piece Unicode symbols */
export const PIECE_UNICODE: Record<string, string> = {
  wk: "♔", wq: "♕", wr: "♖", wb: "♗", wn: "♘", wp: "♙",
  bk: "♚", bq: "♛", br: "♜", bb: "♝", bn: "♞", bp: "♟",
};

/** Returns piece symbol for display */
export function pieceSymbol(piece: {
  type: PieceType;
  color: "w" | "b";
}): string {
  return PIECE_UNICODE[`${piece.color}${piece.type}`] ?? "?";
}

/** Check if current position is check */
export function isInCheck(fen: string): boolean {
  return new Chess(fen).isCheck();
}

/** Whose turn from FEN */
export function getTurnFromFen(fen: string): "white" | "black" {
  return fen.split(" ")[1] === "w" ? "white" : "black";
}

/** Starting position FEN */
export const STARTING_FEN =
  "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";