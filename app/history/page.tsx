"use client";

import { useUser } from "@clerk/nextjs";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Trophy, Swords, Clock, Hash, Handshake, TrendingUp } from "lucide-react";
import { Id } from "@/convex/_generated/dataModel";

interface Game {
  _id: Id<"games">;
  roomId: Id<"rooms">;
  playerOrder: string[];
  winnerId?: string;
  status: "active" | "finished";
  lastAction?: string;
  createdAt: number;
  moveHistory: string; // JSON array of SAN strings
  whitePlayerId: string;
  blackPlayerId: string;
  result?: string;
  resultReason?: string;
  timeControl: "bullet" | "blitz" | "rapid" | "classical";
}

function timeAgo(ts: number): string {
  const diff = Math.floor((Date.now() - ts) / 1000);
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

const TIME_LABELS: Record<string, string> = {
  bullet: "⚡ Bullet",
  blitz: "🔥 Blitz",
  rapid: "⏱️ Rapid",
  classical: "🕰️ Classical",
};

export default function HistoryPage() {
  const { user } = useUser();
  const router = useRouter();

  const games = useQuery(
    api.game.getFinishedGamesForUser,
    user ? { userId: user.id } : "skip",
  );

  if (!user) {
    router.push("/");
    return null;
  }

const wins = games?.filter((g) => g.winnerId === user.id).length ?? 0;
const draws = games?.filter((g) => g.result === "draw").length ?? 0;
const losses = (games?.length ?? 0) - wins - draws;
const winRate =
  games && games.length > 0 ? Math.round((wins / games.length) * 100) : 0;

  return (
    <div className="max-w-3xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-black dark:text-white">
          Game History
        </h1>
        <p className="text-gray-500 dark:text-slate-400">
          Your past chess matches
        </p>
      </div>

      {/* Summary cards */}
      <motion.div
        className="grid grid-cols-3 sm:grid-cols-5 gap-4 mb-8"
        initial="hidden"
        animate="visible"
        variants={{
          hidden: {},
          visible: { transition: { staggerChildren: 0.1 } },
        }}
      >
{[
  {
    label: "Total Games",
    value: games?.length ?? "—",
    icon: Hash,
    color: "text-blue-500 dark:text-blue-400",
  },
  {
    label: "Wins",
    value: wins || "—",
    icon: Trophy,
    color: "text-yellow-500 dark:text-yellow-400",
  },
  {
    label: "Draws",
    value: draws || "—",
    icon: Handshake,
    color: "text-slate-400 dark:text-slate-400",
  },
  {
    label: "Losses",
    value: losses || "—",
    icon: Swords,
    color: "text-red-500 dark:text-red-400",
  },
  {
    label: "Win Rate",
    value: games?.length ? `${winRate}%` : "—",
    icon: TrendingUp,
    color: "text-green-600 dark:text-green-400",
  },
].map(({ label, value, icon: Icon, color }) => (
          <motion.div
            key={label}
            className="p-4 rounded-2xl border border-slate-700 bg-slate-800 shadow-sm"
            variants={{
              hidden: { opacity: 0, y: 16 },
              visible: { opacity: 1, y: 0 },
            }}
          >
            <Icon className={`h-5 w-5 mb-1 ${color}`} />
            <div className="text-2xl font-bold text-white">{value}</div>
            <div className="text-xs text-slate-400">{label}</div>
          </motion.div>
        ))}
      </motion.div>

      {/* Game list */}
      <div className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400 mb-4">
          Recent Matches ({games?.length ?? 0})
        </h2>

        {games === undefined && (
          <div className="text-center py-12 text-slate-400">
            Loading history...
          </div>
        )}

        {games?.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="p-12 text-center rounded-2xl border border-slate-700 bg-slate-800"
          >
            <div className="text-5xl mb-4">♟</div>
            <p className="font-semibold text-white mb-1">No games yet</p>
            <p className="text-slate-400">Finish a game to see it here!</p>
          </motion.div>
        )}

        <AnimatePresence>
          {games?.map((game, i) => {
            const won = game.winnerId === user.id;
            const isDraw = game.result === "draw";
            const myColor =
              game.whitePlayerId === user.id ? "white" : "black";
            const moveCount = (JSON.parse(game.moveHistory) as string[]).length;
            const opponents = game.playerOrder.filter((id) => id !== user.id);

            return (
              <motion.div
                key={game._id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ delay: i * 0.04 }}
                className="p-4 flex items-center gap-4 rounded-2xl border border-slate-700 bg-slate-800 shadow-sm"
              >
                {/* Win/loss/draw badge */}
                <div
                  className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl font-bold flex-shrink-0 ${
                    isDraw
                      ? "bg-slate-700 text-slate-300"
                      : won
                        ? "bg-yellow-900/30 text-yellow-500"
                        : "bg-red-900/20 text-red-400"
                  }`}
                >
                  {isDraw ? "🤝" : won ? "🏆" : "💀"}
                </div>

                {/* Game info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span
                      className={`text-sm font-semibold ${
                        isDraw
                          ? "text-slate-300"
                          : won
                            ? "text-yellow-400"
                            : "text-red-400"
                      }`}
                    >
                      {isDraw ? "Draw" : won ? "Victory" : "Defeat"}
                    </span>
                    <span className="text-xs text-slate-500">
                      {myColor === "white" ? "♔" : "♚"} played as {myColor}
                    </span>
                    {opponents.length > 0 && (
                      <span className="text-xs text-slate-500">
                        · vs {opponents.length} opponent
                        {opponents.length !== 1 ? "s" : ""}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-400 truncate capitalize">
                    {game.resultReason?.replace(/_/g, " ") ??
                      game.lastAction ??
                      "Game finished"}
                  </p>
                </div>

                {/* Stats */}
                <div className="flex flex-col items-end gap-1 text-right flex-shrink-0">
                  <div className="flex items-center gap-1 text-xs text-slate-400">
                    <Clock size={11} />
                    {timeAgo(game.createdAt)}
                  </div>
                  <div className="text-xs text-slate-500">
                    {moveCount} move{moveCount !== 1 ? "s" : ""}
                  </div>
                  <div className="text-xs text-slate-500">
                    {TIME_LABELS[game.timeControl] ?? game.timeControl}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}