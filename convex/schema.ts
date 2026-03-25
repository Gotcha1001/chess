import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

// ─────────────────────────────────────────────────────────────────────
// ♟  Chess — multiplayer + local + AI
//
// Rules (standard FIDE chess):
//   • Two players: white and black
//   • White always moves first
//   • Pieces move per standard chess rules
//   • Check / checkmate / stalemate detection
//   • En passant, castling, pawn promotion
//   • Winner = player who checkmated the opponent
//   • Draw = stalemate, threefold repetition, insufficient material
//
// Modes: online (rooms) | local (pass & play) | vs_ai
// ─────────────────────────────────────────────────────────────────────

export default defineSchema({
  users: defineTable({
    clerkId: v.string(),
    email: v.string(),
    name: v.string(),
    imageUrl: v.optional(v.string()),
    role: v.union(v.literal("admin"), v.literal("user")),
    createdAt: v.number(),
  }).index("by_clerk_id", ["clerkId"]),


  rooms: defineTable({
    name: v.string(),
    hostId: v.string(),
    hostName: v.string(),
    status: v.union(
      v.literal("waiting"),
      v.literal("playing"),
      v.literal("finished"),
    ),
    timeControl: v.union(
      v.literal("bullet"),    // 1 min per side
      v.literal("blitz"),     // 5 min per side
      v.literal("rapid"),     // 10 min per side
      v.literal("classical"), // unlimited
    ),
    playerIds: v.array(v.string()), // exactly 2 once started
    createdAt: v.number(),
  }).index("by_status", ["status"]),

  players: defineTable({
    roomId: v.id("rooms"),
    userId: v.string(),
    name: v.string(),
    avatarUrl: v.optional(v.string()),
    isBot: v.boolean(),
    isReady: v.boolean(),
    isConnected: v.boolean(),
    color: v.union(v.literal("white"), v.literal("black"), v.literal("unassigned")),
    seatIndex: v.number(),
    // time remaining in milliseconds (for timed games)
    timeRemainingMs: v.number(),
    lastMoveAt: v.optional(v.number()),
  })
    .index("by_room", ["roomId"])
    .index("by_user_room", ["userId", "roomId"]),

  games: defineTable({
    roomId: v.id("rooms"),

    // ── Board state ─────────────────────────────────────────────────
    // FEN string — fully describes the board position
    // e.g. "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1"
    fen: v.string(),

    // ── Move history ─────────────────────────────────────────────────
    // JSON array of SAN move strings e.g. ["e4","e5","Nf3","Nc6"]
    moveHistory: v.string(),

    // ── Turn ─────────────────────────────────────────────────────────
    phase: v.union(
      v.literal("waiting"),    // waiting for second player
      v.literal("active"),     // game in progress
      v.literal("promotion"),  // pawn reached 8th rank, awaiting piece choice
      v.literal("finished"),   // game over
    ),
    turn: v.union(v.literal("white"), v.literal("black")),
    moveNumber: v.number(),

    // ── Players ──────────────────────────────────────────────────────
    whitePlayerId: v.string(),
    blackPlayerId: v.string(),
    playerOrder: v.array(v.string()),

    // ── Pending promotion ─────────────────────────────────────────────
    // JSON { from: string, to: string } when promotion is pending
    pendingPromotion: v.optional(v.string()),

    // ── Result ───────────────────────────────────────────────────────
    // "white" | "black" | "draw" | null
    result: v.optional(v.string()),
    // "checkmate" | "resignation" | "timeout" | "stalemate" | "draw_agreement" | "insufficient_material"
    resultReason: v.optional(v.string()),
    winnerId: v.optional(v.string()),

    // ── Log ──────────────────────────────────────────────────────────
    lastAction: v.optional(v.string()),
    actionLog: v.string(), // JSON array of last 20 actions

    status: v.union(v.literal("active"), v.literal("finished")),
    timeControl: v.union(
      v.literal("bullet"), v.literal("blitz"),
      v.literal("rapid"), v.literal("classical"),
    ),
    createdAt: v.number(),
  }).index("by_room", ["roomId"]),

  messages: defineTable({
    roomId: v.id("rooms"),
    userId: v.string(),
    userName: v.string(),
    text: v.string(),
    createdAt: v.number(),
  }).index("by_room", ["roomId"]),
});