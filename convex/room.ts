import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// ─────────────────────────────────────────────────────────────────────
// room.ts  —  Chess room management
// Key differences vs Truth or Dare:
//   • Exactly 2 players per room (chess is 1v1)
//   • Color assignment: host = white, joiner = black
//   • timeControl replaces deckMode
//   • No clothing / lives fields
// ─────────────────────────────────────────────────────────────────────

export const listOpenRooms = query({
  handler: async (ctx) =>
    ctx.db
      .query("rooms")
      .withIndex("by_status", (q) => q.eq("status", "waiting"))
      .order("desc")
      .take(20),
});

export const getRoom = query({
  args: { roomId: v.id("rooms") },
  handler: async (ctx, { roomId }) => ctx.db.get(roomId),
});

export const getRoomPlayers = query({
  args: { roomId: v.id("rooms") },
  handler: async (ctx, { roomId }) =>
    ctx.db
      .query("players")
      .withIndex("by_room", (q) => q.eq("roomId", roomId))
      .collect(),
});

export const createRoom = mutation({
  args: {
    name: v.string(),
    hostId: v.string(),
    hostName: v.string(),
    avatarUrl: v.optional(v.string()),
    timeControl: v.optional(
      v.union(
        v.literal("bullet"), v.literal("blitz"),
        v.literal("rapid"), v.literal("classical"),
      ),
    ),
  },
  handler: async (ctx, args) => {
    const tc = args.timeControl ?? "rapid";
    const initialTimeMs = timeControlToMs(tc);

    const roomId = await ctx.db.insert("rooms", {
      name: args.name,
      hostId: args.hostId,
      hostName: args.hostName,
      status: "waiting",
      playerIds: [args.hostId],
      timeControl: tc,
      createdAt: Date.now(),
    });

    await ctx.db.insert("players", {
      roomId,
      userId: args.hostId,
      name: args.hostName,
      avatarUrl: args.avatarUrl,
      isBot: false,
      isReady: false,
      isConnected: true,
      color: "white", // host always plays white
      seatIndex: 0,
      timeRemainingMs: initialTimeMs,
    });

    return roomId;
  },
});

export const joinRoom = mutation({
  args: {
    roomId: v.id("rooms"),
    userId: v.string(),
    userName: v.string(),
    avatarUrl: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const room = await ctx.db.get(args.roomId);
    if (!room) throw new Error("Room not found");
    if (room.status !== "waiting") throw new Error("Game already started");
    if (room.playerIds.length >= 2) throw new Error("Room is full");
    if (room.playerIds.includes(args.userId)) return args.roomId;

    const initialTimeMs = timeControlToMs(room.timeControl);

    await ctx.db.patch(args.roomId, {
      playerIds: [...room.playerIds, args.userId],
    });

    await ctx.db.insert("players", {
      roomId: args.roomId,
      userId: args.userId,
      name: args.userName,
      avatarUrl: args.avatarUrl,
      isBot: false,
      isReady: false,
      isConnected: true,
      color: "black", // joiner always plays black
      seatIndex: 1,
      timeRemainingMs: initialTimeMs,
    });

    return args.roomId;
  },
});

export const addBot = mutation({
  args: { roomId: v.id("rooms"), requesterId: v.string() },
  handler: async (ctx, args) => {
    const room = await ctx.db.get(args.roomId);
    if (!room) throw new Error("Room not found");
    if (room.hostId !== args.requesterId) throw new Error("Only host can add bot");
    if (room.playerIds.length >= 2) throw new Error("Room is full");

    const botNames = ["Stockfish Jr", "DeepMind Jr", "AlphaBot", "Magnus Jr"];
    const botId = `bot_${Date.now()}`;
    const botName = botNames[Math.floor(Math.random() * botNames.length)];
    const initialTimeMs = timeControlToMs(room.timeControl);

    await ctx.db.patch(args.roomId, { playerIds: [...room.playerIds, botId] });

    await ctx.db.insert("players", {
      roomId: args.roomId,
      userId: botId,
      name: botName,
      isBot: true,
      isReady: true,
      isConnected: true,
      color: "black",
      seatIndex: 1,
      timeRemainingMs: initialTimeMs,
    });
  },
});

export const leaveRoom = mutation({
  args: { roomId: v.id("rooms"), userId: v.string() },
  handler: async (ctx, args) => {
    const room = await ctx.db.get(args.roomId);
    if (!room) return;

    const player = await ctx.db
      .query("players")
      .withIndex("by_user_room", (q) =>
        q.eq("userId", args.userId).eq("roomId", args.roomId),
      )
      .first();
    if (player) await ctx.db.delete(player._id);

    const newIds = room.playerIds.filter((id) => id !== args.userId);
    if (newIds.length === 0) { await ctx.db.delete(args.roomId); return; }

    // Look up the new host's player record to get their name
    const newHostPlayer = await ctx.db
      .query("players")
      .withIndex("by_user_room", (q) =>
        q.eq("userId", newIds[0]).eq("roomId", args.roomId),
      )
      .first();

    await ctx.db.patch(args.roomId, {
      playerIds: newIds,
      hostId: newIds[0],
      hostName: newHostPlayer?.name ?? "Player",
    });
  },
});

export const setReady = mutation({
  args: { roomId: v.id("rooms"), userId: v.string(), isReady: v.boolean() },
  handler: async (ctx, args) => {
    const player = await ctx.db
      .query("players")
      .withIndex("by_user_room", (q) =>
        q.eq("userId", args.userId).eq("roomId", args.roomId),
      )
      .first();
    if (player) await ctx.db.patch(player._id, { isReady: args.isReady });
  },
});

export const sendMessage = mutation({
  args: {
    roomId: v.id("rooms"),
    userId: v.string(),
    userName: v.string(),
    text: v.string(),
  },
  handler: async (ctx, args) => {
    await ctx.db.insert("messages", { ...args, createdAt: Date.now() });
  },
});

export const getMessages = query({
  args: { roomId: v.id("rooms") },
  handler: async (ctx, { roomId }) =>
    ctx.db
      .query("messages")
      .withIndex("by_room", (q) => q.eq("roomId", roomId))
      .order("asc")
      .take(100),
});

// ── Helpers ───────────────────────────────────────────────────────────

function timeControlToMs(tc: string): number {
  const map: Record<string, number> = {
    bullet: 60_000,
    blitz: 300_000,
    rapid: 600_000,
    classical: 999_999_999,
  };
  return map[tc] ?? 600_000;
}