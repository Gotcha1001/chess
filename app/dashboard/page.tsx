"use client";
import { useUser } from "@clerk/nextjs";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { motion } from "framer-motion";
import { Trophy, Swords, Handshake, TrendingUp } from "lucide-react";

export default function DashboardPage() {
  const { user } = useUser();
  const games = useQuery(
    api.game.getFinishedGamesForUser,
    user ? { userId: user.id } : "skip",
  );

  if (!user) return null;

  const wins =
    games?.filter((g) => g.winnerId === user.id).length ?? 0;
  const losses =
    games?.filter(
      (g) => g.status === "finished" && g.winnerId && g.winnerId !== user.id,
    ).length ?? 0;
  const draws = games?.filter((g) => g.result === "draw").length ?? 0;

  const stats = [
    { icon: Trophy,     label: "Wins",   value: wins,                color: "text-amber-400" },
    { icon: Swords,     label: "Losses", value: losses,              color: "text-red-400"   },
    { icon: Handshake,  label: "Draws",  value: draws,               color: "text-slate-400" },
    { icon: TrendingUp, label: "Games",  value: games?.length ?? 0,  color: "text-blue-400"  },
  ];

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-white mb-6">
        ♟ {user.firstName}&apos;s Stats
      </h1>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        {stats.map(({ icon: Icon, label, value, color }) => (
          <motion.div
            key={label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 rounded-2xl border border-slate-700 bg-slate-800 text-center"
          >
            <Icon className={`mx-auto mb-1 h-5 w-5 ${color}`} />
            <p className={`text-2xl font-black ${color}`}>{value}</p>
            <p className="text-xs text-slate-400 mt-0.5">{label}</p>
          </motion.div>
        ))}
      </div>

      <h2 className="text-lg font-semibold text-white mb-4">Recent Games</h2>
      <div className="space-y-2">
        {games?.slice(0, 20).map((g) => {
          const myColor =
            g.whitePlayerId === user.id ? "white" : "black";
          const outcome =
            g.result === "draw"
              ? "draw"
              : g.winnerId === user.id
                ? "win"
                : "loss";
          const outcomeColor =
            outcome === "win"
              ? "text-green-400"
              : outcome === "loss"
                ? "text-red-400"
                : "text-slate-400";
          const emoji =
            outcome === "win" ? "🏆" : outcome === "loss" ? "💀" : "🤝";

          return (
            <div
              key={g._id}
              className="flex items-center justify-between p-3 rounded-xl border border-slate-700 bg-slate-800 text-sm"
            >
              <span className="text-slate-300 capitalize">
                {myColor === "white" ? "♔" : "♚"} Played as {myColor}
              </span>
              <span className="text-slate-500 text-xs capitalize">
                {g.resultReason?.replace(/_/g, " ")}
              </span>
              <span className={`font-bold capitalize ${outcomeColor}`}>
                {emoji} {outcome}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}