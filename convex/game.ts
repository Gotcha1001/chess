// /* eslint-disable @typescript-eslint/no-explicit-any */
// import { v } from "convex/values";
// import { mutation, query, internalMutation } from "./_generated/server";
// import { internal } from "./_generated/api";
// import { Id } from "./_generated/dataModel";
// import type { MutationCtx, QueryCtx } from "./_generated/server";
// import { Chess } from "chess.js"; // npm install chess.js

// // ─────────────────────────────────────────────────────────────────────
// // ♟  Chess Game Engine  —  powered by chess.js for rule validation
// // ─────────────────────────────────────────────────────────────────────

// // ── Queries ───────────────────────────────────────────────────────────

// export const getGame = query({
//   args: { roomId: v.id("rooms") },
//   handler: async (ctx, { roomId }) =>
//     ctx.db
//       .query("games")
//       .withIndex("by_room", (q) => q.eq("roomId", roomId))
//       .order("desc")
//       .first(),
// });

// export const getFinishedGames = query({
//   handler: async (ctx) =>
//     ctx.db
//       .query("games")
//       .filter((q) => q.eq(q.field("status"), "finished"))
//       .order("desc")
//       .take(100),
// });

// export const getFinishedGamesForUser = query({
//   args: { userId: v.string() },
//   handler: async (ctx, { userId }) => {
//     const all = await ctx.db
//       .query("games")
//       .filter((q) => q.eq(q.field("status"), "finished"))
//       .order("desc")
//       .take(300);
//     return all.filter(
//       (g) => g.whitePlayerId === userId || g.blackPlayerId === userId,
//     );
//   },
// });

// // ── Start game ────────────────────────────────────────────────────────

// export const startGame = mutation({
//   args: { roomId: v.id("rooms"), requesterId: v.string() },
//   handler: async (ctx, { roomId, requesterId }) => {
//     const room = await ctx.db.get(roomId);
//     if (!room) throw new Error("Room not found");
//     if (room.hostId !== requesterId) throw new Error("Only host can start");
//     if (room.playerIds.length < 2) throw new Error("Need 2 players");

//     const players = await ctx.db
//       .query("players")
//       .withIndex("by_room", (q) => q.eq("roomId", roomId))
//       .collect();

//     const white = players.find((p) => p.color === "white")!;
//     const black = players.find((p) => p.color === "black")!;

//     const STARTING_FEN =
//       "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

//     await ctx.db.insert("games", {
//       roomId,
//       fen: STARTING_FEN,
//       moveHistory: JSON.stringify([]),
//       phase: "active",
//       turn: "white",
//       moveNumber: 1,
//       whitePlayerId: white.userId,
//       blackPlayerId: black.userId,
//       playerOrder: [white.userId, black.userId],
//       result: undefined,
//       resultReason: undefined,
//       winnerId: undefined,
//       lastAction: `Game started! ${white.name} (White) vs ${black.name} (Black) ♟`,
//       actionLog: JSON.stringify([]),
//       status: "active",
//       timeControl: room.timeControl,
//       createdAt: Date.now(),
//     });

//     await ctx.db.patch(roomId, { status: "playing" });
//   },
// });

// // ── Make move ─────────────────────────────────────────────────────────

// export const makeMove = mutation({
//   args: {
//     roomId: v.id("rooms"),
//     userId: v.string(),
//     from: v.string(),       // e.g. "e2"
//     to: v.string(),         // e.g. "e4"
//     promotion: v.optional(v.string()), // "q" | "r" | "b" | "n"
//   },
//   handler: async (ctx, { roomId, userId, from, to, promotion }) => {
//     const game = await getLatestGame(ctx, roomId);
//     if (!game || game.status !== "active") throw new Error("No active game");
//     if (game.phase !== "active") throw new Error("Not in active phase");

//     const currentColor = game.turn;
//     const currentPlayerId =
//       currentColor === "white" ? game.whitePlayerId : game.blackPlayerId;
//     if (currentPlayerId !== userId) throw new Error("Not your turn");

//     const chess = new Chess(game.fen);

//     // Validate and apply move via chess.js
//     const moveObj = chess.move({ from, to, promotion: promotion ?? "q" });
//     if (!moveObj) throw new Error("Illegal move");

//     const newFen = chess.fen();
//     const moveHistory: string[] = JSON.parse(game.moveHistory);
//     moveHistory.push(moveObj.san);

//     // Check game over conditions
//     let result: string | undefined;
//     let resultReason: string | undefined;
//     let winnerId: string | undefined;
//     let newPhase: "active" | "promotion" | "finished" = "active";

//     if (chess.isCheckmate()) {
//       result = currentColor;
//       resultReason = "checkmate";
//       winnerId = userId;
//       newPhase = "finished";
//     } else if (chess.isStalemate()) {
//       result = "draw";
//       resultReason = "stalemate";
//       newPhase = "finished";
//     } else if (chess.isInsufficientMaterial()) {
//       result = "draw";
//       resultReason = "insufficient_material";
//       newPhase = "finished";
//     } else if (chess.isThreefoldRepetition()) {
//       result = "draw";
//       resultReason = "threefold_repetition";
//       newPhase = "finished";
//     }

//     const nextTurn = currentColor === "white" ? "black" : "white";
//     const checkMsg = chess.isCheck() ? " ♚ Check!" : "";

//     const actionLog: string[] = JSON.parse(game.actionLog ?? "[]");
//     const moveMsg = `${currentColor === "white" ? "♙" : "♟"} ${moveObj.san}${checkMsg}`;
//     actionLog.unshift(moveMsg);
//     if (actionLog.length > 20) actionLog.pop();

//     await ctx.db.patch(game._id, {
//       fen: newFen,
//       moveHistory: JSON.stringify(moveHistory),
//       turn: newPhase === "finished" ? currentColor : nextTurn,
//       moveNumber: Math.floor(moveHistory.length / 2) + 1,
//       phase: newPhase,
//       result,
//       resultReason,
//       winnerId,
//       status: newPhase === "finished" ? "finished" : "active",
//       lastAction:
//         newPhase === "finished"
//           ? `🏆 ${resultReason === "checkmate" ? "Checkmate!" : "Draw!"} Game over!`
//           : moveMsg,
//       actionLog: JSON.stringify(actionLog),
//     });

//     if (newPhase === "finished") {
//       await ctx.db.patch(roomId, { status: "finished" });
//     }

//     // Trigger AI move if it's a bot's turn
//     if (newPhase === "active") {
//       const nextPlayerId =
//         nextTurn === "white" ? game.whitePlayerId : game.blackPlayerId;
//       if (nextPlayerId.startsWith("bot_")) {
//         await ctx.scheduler.runAfter(600, internal.game.makeBotMove, { roomId });
//       }
//     }
//   },
// });

// // ── Resign ────────────────────────────────────────────────────────────

// export const resign = mutation({
//   args: { roomId: v.id("rooms"), userId: v.string() },
//   handler: async (ctx, { roomId, userId }) => {
//     const game = await getLatestGame(ctx, roomId);
//     if (!game || game.status !== "active") throw new Error("No active game");

//     const resigningColor =
//       game.whitePlayerId === userId ? "white" : "black";
//     const winnerColor = resigningColor === "white" ? "black" : "white";
//     const winnerId =
//       winnerColor === "white" ? game.whitePlayerId : game.blackPlayerId;

//     await ctx.db.patch(game._id, {
//       phase: "finished",
//       status: "finished",
//       result: winnerColor,
//       resultReason: "resignation",
//       winnerId,
//       lastAction: `🏳️ ${resigningColor} resigned. ${winnerColor} wins!`,
//     });
//     await ctx.db.patch(roomId, { status: "finished" });
//   },
// });

// // ── Offer / Accept draw ───────────────────────────────────────────────

// export const offerDraw = mutation({
//   args: { roomId: v.id("rooms"), userId: v.string() },
//   handler: async (ctx, { roomId, userId }) => {
//     const game = await getLatestGame(ctx, roomId);
//     if (!game || game.status !== "active") throw new Error("No active game");
//     await ctx.db.patch(game._id, {
//       lastAction: `🤝 Draw offered by ${userId === game.whitePlayerId ? "White" : "Black"}. Opponent can accept.`,
//     });
//   },
// });

// export const acceptDraw = mutation({
//   args: { roomId: v.id("rooms"), userId: v.string() },
//   handler: async (ctx, { roomId }) => {
//     const game = await getLatestGame(ctx, roomId);
//     if (!game || game.status !== "active") throw new Error("No active game");
//     await ctx.db.patch(game._id, {
//       phase: "finished",
//       status: "finished",
//       result: "draw",
//       resultReason: "draw_agreement",
//       lastAction: "🤝 Draw agreed. Game over!",
//     });
//     await ctx.db.patch(roomId, { status: "finished" });
//   },
// });

// // ── Bot move (internal) ───────────────────────────────────────────────

// export const makeBotMove = internalMutation({
//   args: { roomId: v.id("rooms") },
//   handler: async (ctx, { roomId }) => {
//     const game = await getLatestGame(ctx, roomId);
//     if (!game || game.status !== "active" || game.phase !== "active") return;

//     const chess = new Chess(game.fen);
//     const moves = chess.moves({ verbose: true });
//     if (moves.length === 0) return;

//     // Simple bot: prefer captures, else random
//     const captures = moves.filter((m: any) => m.captured);
//     const move =
//       captures.length > 0
//         ? captures[Math.floor(Math.random() * captures.length)]
//         : moves[Math.floor(Math.random() * moves.length)];

//     chess.move(move);
//     const newFen = chess.fen();
//     const moveHistory: string[] = JSON.parse(game.moveHistory);
//     moveHistory.push(move.san);

//     let result: string | undefined;
//     let resultReason: string | undefined;
//     let newPhase: "active" | "finished" = "active";

//     if (chess.isCheckmate()) {
//       result = game.turn; resultReason = "checkmate"; newPhase = "finished";
//     } else if (chess.isStalemate() || chess.isInsufficientMaterial()) {
//       result = "draw";
//       resultReason = chess.isStalemate() ? "stalemate" : "insufficient_material";
//       newPhase = "finished";
//     }

//     const nextTurn = game.turn === "white" ? "black" : "white";
//     const actionLog: string[] = JSON.parse(game.actionLog ?? "[]");
//     actionLog.unshift(`🤖 Bot: ${move.san}`);
//     if (actionLog.length > 20) actionLog.pop();

//     const botId = game.turn === "white" ? game.whitePlayerId : game.blackPlayerId;

//     await ctx.db.patch(game._id, {
//       fen: newFen,
//       moveHistory: JSON.stringify(moveHistory),
//       turn: newPhase === "finished" ? game.turn : nextTurn,
//       moveNumber: Math.floor(moveHistory.length / 2) + 1,
//       phase: newPhase,
//       result,
//       resultReason,
//       winnerId: newPhase === "finished" && result !== "draw" ? botId : undefined,
//       status: newPhase === "finished" ? "finished" : "active",
//       lastAction: `🤖 Bot played ${move.san}`,
//       actionLog: JSON.stringify(actionLog),
//     });

//     if (newPhase === "finished") await ctx.db.patch(roomId, { status: "finished" });
//   },
// });

// // ── Helpers ───────────────────────────────────────────────────────────

// async function getLatestGame(
//   ctx: MutationCtx | QueryCtx,
//   roomId: Id<"rooms">,
// ) {
//   return ctx.db
//     .query("games")
//     .withIndex("by_room", (q) => q.eq("roomId", roomId))
//     .order("desc")
//     .first();
// }


/* eslint-disable @typescript-eslint/no-explicit-any */
import { v } from "convex/values";
import { mutation, query, internalMutation } from "./_generated/server";
import { internal } from "./_generated/api";
import { Id } from "./_generated/dataModel";
import type { MutationCtx, QueryCtx } from "./_generated/server";
import { Chess, Square } from "chess.js"; // npm install chess.js

// ─────────────────────────────────────────────────────────────────────
// ♟  Chess Game Engine  —  powered by chess.js for rule validation
// ─────────────────────────────────────────────────────────────────────

interface VerboseMove {
  from: Square;
  to: Square;
  san: string;
  piece: string;
  captured?: string;
  promotion?: string;
}

// ── Queries ───────────────────────────────────────────────────────────

export const getGame = query({
  args: { roomId: v.id("rooms") },
  handler: async (ctx, { roomId }) =>
    ctx.db
      .query("games")
      .withIndex("by_room", (q) => q.eq("roomId", roomId))
      .order("desc")
      .first(),
});

export const getFinishedGames = query({
  handler: async (ctx) =>
    ctx.db
      .query("games")
      .filter((q) => q.eq(q.field("status"), "finished"))
      .order("desc")
      .take(100),
});

export const getFinishedGamesForUser = query({
  args: { userId: v.string() },
  handler: async (ctx, { userId }) => {
    const all = await ctx.db
      .query("games")
      .filter((q) => q.eq(q.field("status"), "finished"))
      .order("desc")
      .take(300);
    return all.filter(
      (g) => g.whitePlayerId === userId || g.blackPlayerId === userId,
    );
  },
});

// ── Start game ────────────────────────────────────────────────────────

export const startGame = mutation({
  args: { roomId: v.id("rooms"), requesterId: v.string() },
  handler: async (ctx, { roomId, requesterId }) => {
    const room = await ctx.db.get(roomId);
    if (!room) throw new Error("Room not found");
    if (room.hostId !== requesterId) throw new Error("Only host can start");
    if (room.playerIds.length < 2) throw new Error("Need 2 players");

    const players = await ctx.db
      .query("players")
      .withIndex("by_room", (q) => q.eq("roomId", roomId))
      .collect();

    const white = players.find((p) => p.color === "white")!;
    const black = players.find((p) => p.color === "black")!;

    const STARTING_FEN =
      "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

    await ctx.db.insert("games", {
      roomId,
      fen: STARTING_FEN,
      moveHistory: JSON.stringify([]),
      phase: "active",
      turn: "white",
      moveNumber: 1,
      whitePlayerId: white.userId,
      blackPlayerId: black.userId,
      playerOrder: [white.userId, black.userId],
      result: undefined,
      resultReason: undefined,
      winnerId: undefined,
      lastAction: `Game started! ${white.name} (White) vs ${black.name} (Black) ♟`,
      actionLog: JSON.stringify([]),
      status: "active",
      timeControl: room.timeControl,
      createdAt: Date.now(),
    });

    await ctx.db.patch(roomId, { status: "playing" });
  },
});

// ── Make move ─────────────────────────────────────────────────────────

export const makeMove = mutation({
  args: {
    roomId: v.id("rooms"),
    userId: v.string(),
    from: v.string(),       // e.g. "e2"
    to: v.string(),         // e.g. "e4"
    promotion: v.optional(v.string()), // "q" | "r" | "b" | "n"
  },
  handler: async (ctx, { roomId, userId, from, to, promotion }) => {
    const game = await getLatestGame(ctx, roomId);
    if (!game || game.status !== "active") throw new Error("No active game");
    if (game.phase !== "active") throw new Error("Not in active phase");

    const currentColor = game.turn;
    const currentPlayerId =
      currentColor === "white" ? game.whitePlayerId : game.blackPlayerId;
    if (currentPlayerId !== userId) throw new Error("Not your turn");

    const chess = new Chess(game.fen);

    // Validate and apply move via chess.js
    const moveObj = chess.move({ from, to, promotion: promotion ?? "q" });
    if (!moveObj) throw new Error("Illegal move");

    const newFen = chess.fen();
    const moveHistory: string[] = JSON.parse(game.moveHistory);
    moveHistory.push(moveObj.san);

    // Check game over conditions
    let result: string | undefined;
    let resultReason: string | undefined;
    let winnerId: string | undefined;
    let newPhase: "active" | "promotion" | "finished" = "active";

    if (chess.isCheckmate()) {
      result = currentColor;
      resultReason = "checkmate";
      winnerId = userId;
      newPhase = "finished";
    } else if (chess.isStalemate()) {
      result = "draw";
      resultReason = "stalemate";
      newPhase = "finished";
    } else if (chess.isInsufficientMaterial()) {
      result = "draw";
      resultReason = "insufficient_material";
      newPhase = "finished";
    } else if (chess.isThreefoldRepetition()) {
      result = "draw";
      resultReason = "threefold_repetition";
      newPhase = "finished";
    }

    const nextTurn = currentColor === "white" ? "black" : "white";
    const checkMsg = chess.isCheck() ? " ♚ Check!" : "";

    const actionLog: string[] = JSON.parse(game.actionLog ?? "[]");
    const moveMsg = `${currentColor === "white" ? "♙" : "♟"} ${moveObj.san}${checkMsg}`;
    actionLog.unshift(moveMsg);
    if (actionLog.length > 20) actionLog.pop();

    await ctx.db.patch(game._id, {
      fen: newFen,
      moveHistory: JSON.stringify(moveHistory),
      turn: newPhase === "finished" ? currentColor : nextTurn,
      moveNumber: Math.floor(moveHistory.length / 2) + 1,
      phase: newPhase,
      result,
      resultReason,
      winnerId,
      status: newPhase === "finished" ? "finished" : "active",
      lastAction:
        newPhase === "finished"
          ? `🏆 ${resultReason === "checkmate" ? "Checkmate!" : "Draw!"} Game over!`
          : moveMsg,
      actionLog: JSON.stringify(actionLog),
    });

    if (newPhase === "finished") {
      await ctx.db.patch(roomId, { status: "finished" });
    }

    // Trigger AI move if it's a bot's turn
    if (newPhase === "active") {
      const nextPlayerId =
        nextTurn === "white" ? game.whitePlayerId : game.blackPlayerId;
      if (nextPlayerId.startsWith("bot_")) {
        await ctx.scheduler.runAfter(600, internal.game.makeBotMove, { roomId });
      }
    }
  },
});

// ── Resign ────────────────────────────────────────────────────────────

export const resign = mutation({
  args: { roomId: v.id("rooms"), userId: v.string() },
  handler: async (ctx, { roomId, userId }) => {
    const game = await getLatestGame(ctx, roomId);
    if (!game || game.status !== "active") throw new Error("No active game");

    const resigningColor =
      game.whitePlayerId === userId ? "white" : "black";
    const winnerColor = resigningColor === "white" ? "black" : "white";
    const winnerId =
      winnerColor === "white" ? game.whitePlayerId : game.blackPlayerId;

    await ctx.db.patch(game._id, {
      phase: "finished",
      status: "finished",
      result: winnerColor,
      resultReason: "resignation",
      winnerId,
      lastAction: `🏳️ ${resigningColor} resigned. ${winnerColor} wins!`,
    });
    await ctx.db.patch(roomId, { status: "finished" });
  },
});

// ── Offer / Accept draw ───────────────────────────────────────────────

export const offerDraw = mutation({
  args: { roomId: v.id("rooms"), userId: v.string() },
  handler: async (ctx, { roomId, userId }) => {
    const game = await getLatestGame(ctx, roomId);
    if (!game || game.status !== "active") throw new Error("No active game");
    await ctx.db.patch(game._id, {
      lastAction: `🤝 Draw offered by ${userId === game.whitePlayerId ? "White" : "Black"}. Opponent can accept.`,
    });
  },
});

// FIX #1: destructure userId so we can validate the acceptor isn't
// the same player who made the offer, preventing self-acceptance.
export const acceptDraw = mutation({
  args: { roomId: v.id("rooms"), userId: v.string() },
  handler: async (ctx, { roomId, userId }) => {
    const game = await getLatestGame(ctx, roomId);
    if (!game || game.status !== "active") throw new Error("No active game");

    // Prevent a player from accepting their own draw offer
    if (game.lastAction?.includes("Draw offered")) {
      const offeredByWhite = game.lastAction.includes("White");
      const acceptorIsWhite = game.whitePlayerId === userId;
      if (offeredByWhite === acceptorIsWhite) {
        throw new Error("Cannot accept your own draw offer");
      }
    }

    await ctx.db.patch(game._id, {
      phase: "finished",
      status: "finished",
      result: "draw",
      resultReason: "draw_agreement",
      lastAction: "🤝 Draw agreed. Game over!",
    });
    await ctx.db.patch(roomId, { status: "finished" });
  },
});

// ── Bot move (internal) ───────────────────────────────────────────────

export const makeBotMove = internalMutation({
  args: { roomId: v.id("rooms") },
  handler: async (ctx, { roomId }) => {
    const game = await getLatestGame(ctx, roomId);
    if (!game || game.status !== "active" || game.phase !== "active") return;

    const chess = new Chess(game.fen);
    const moves = chess.moves({ verbose: true }) as VerboseMove[];
    if (moves.length === 0) return;

    // Simple bot: prefer captures, else random
    const captures = moves.filter((m) => m.captured);
    const move =
      captures.length > 0
        ? captures[Math.floor(Math.random() * captures.length)]
        : moves[Math.floor(Math.random() * moves.length)];

    chess.move(move);
    const newFen = chess.fen();
    const moveHistory: string[] = JSON.parse(game.moveHistory);
    moveHistory.push(move.san);

    let result: string | undefined;
    let resultReason: string | undefined;
    let newPhase: "active" | "finished" = "active";

    if (chess.isCheckmate()) {
      result = game.turn;
      resultReason = "checkmate";
      newPhase = "finished";
    } else if (chess.isStalemate() || chess.isInsufficientMaterial()) {
      result = "draw";
      resultReason = chess.isStalemate() ? "stalemate" : "insufficient_material";
      newPhase = "finished";
    // FIX #3: also check threefold repetition in bot move path,
    // which was missing unlike in the human makeMove handler.
    } else if (chess.isThreefoldRepetition()) {
      result = "draw";
      resultReason = "threefold_repetition";
      newPhase = "finished";
    }

    const nextTurn = game.turn === "white" ? "black" : "white";
    const actionLog: string[] = JSON.parse(game.actionLog ?? "[]");
    actionLog.unshift(`🤖 Bot: ${move.san}`);
    if (actionLog.length > 20) actionLog.pop();

    const botId = game.turn === "white" ? game.whitePlayerId : game.blackPlayerId;

    await ctx.db.patch(game._id, {
      fen: newFen,
      moveHistory: JSON.stringify(moveHistory),
      turn: newPhase === "finished" ? game.turn : nextTurn,
      moveNumber: Math.floor(moveHistory.length / 2) + 1,
      phase: newPhase,
      result,
      resultReason,
      winnerId: newPhase === "finished" && result !== "draw" ? botId : undefined,
      status: newPhase === "finished" ? "finished" : "active",
      lastAction: `🤖 Bot played ${move.san}`,
      actionLog: JSON.stringify(actionLog),
    });

    if (newPhase === "finished") await ctx.db.patch(roomId, { status: "finished" });
  },
});

// ── Helpers ───────────────────────────────────────────────────────────

async function getLatestGame(
  ctx: MutationCtx | QueryCtx,
  roomId: Id<"rooms">,
) {
  return ctx.db
    .query("games")
    .withIndex("by_room", (q) => q.eq("roomId", roomId))
    .order("desc")
    .first();
}