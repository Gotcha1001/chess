"use client";

import { useUser } from "@clerk/nextjs";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { motion } from "framer-motion";
import { Trophy, Medal, Swords, Hash } from "lucide-react";
import { Id } from "@/convex/_generated/dataModel";

interface Game {
  _id: Id<"games">;
  playerOrder: string[];
  winnerId?: string;
  result?: string;
  createdAt: number;
}

interface PlayerStats {
  userId: string;
  wins: number;
  losses: number;
  draws: number;
  total: number;
  winRate: number;
  streak: number;
}

type PlayerRecord = {
  wins: number;
  losses: number;
  draws: number;
  recentResults: boolean[];
};

function buildLeaderboard(games: Game[]): PlayerStats[] {
  const stats: Record<string, PlayerRecord> = {};

  const sorted = [...games].sort((a, b) => a.createdAt - b.createdAt);

  for (const game of sorted) {
    const isDraw = game.result === "draw";
    for (const userId of game.playerOrder) {
      if (!stats[userId]) {
        stats[userId] = { wins: 0, losses: 0, draws: 0, recentResults: [] };
      }

      const entry = stats[userId];

      if (isDraw) {
        entry.draws++;
      } else {
        const won = game.winnerId === userId;
        if (won) entry.wins++;
        else entry.losses++;
        entry.recentResults.push(won);
      }
    }
  }

  return Object.entries(stats)
    .map(([userId, s]: [string, PlayerRecord]) => {
      const total = s.wins + s.losses + s.draws;
      const winRate = total > 0 ? Math.round((s.wins / total) * 100) : 0;

      let streak = 0;
      const results = s.recentResults;
      if (results.length > 0) {
        const last = results[results.length - 1];
        for (let i = results.length - 1; i >= 0; i--) {
          if (results[i] === last) streak++;
          else break;
        }
        if (!last) streak = -streak;
      }

      return {
        userId,
        wins: s.wins,
        losses: s.losses,
        draws: s.draws,
        total,
        winRate,
        streak,
      };
    })
    .filter((p) => !p.userId.startsWith("bot_"))
    .sort((a, b) => b.wins - a.wins || b.winRate - a.winRate);
}

function RankIcon({ rank }: { rank: number }) {
  if (rank === 1) return <span className="text-2xl">🥇</span>;
  if (rank === 2) return <span className="text-2xl">🥈</span>;
  if (rank === 3) return <span className="text-2xl">🥉</span>;
  return (
    <span className="w-8 text-center text-sm font-bold text-slate-400">
      #{rank}
    </span>
  );
}

export default function LeaderboardPage() {
  const { user } = useUser();
  const games = useQuery(api.game.getFinishedGames);

  const leaderboard = games ? buildLeaderboard(games) : null;
  const myRank = leaderboard?.findIndex((p) => p.userId === user?.id) ?? -1;
  const myStats = myRank >= 0 ? leaderboard![myRank] : null;

  return (
    <div className="max-w-3xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <Trophy className="h-6 w-6 text-yellow-500" /> Leaderboard
        </h1>
        <p className="text-slate-400">Top players ranked by wins</p>
      </div>

      {/* Your rank card */}
      {myStats && (
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 mb-6 rounded-2xl border-2 border-amber-500 bg-amber-500/10 flex items-center gap-4"
        >
          <RankIcon rank={myRank + 1} />
          <div className="flex-1">
            <p className="font-semibold text-amber-400 text-sm">Your Ranking</p>
            <p className="text-xs text-slate-400">
              Rank #{myRank + 1} of {leaderboard!.length} players
            </p>
          </div>
          <div className="flex gap-6 text-center">
            <div>
              <div className="text-lg font-bold text-white">{myStats.wins}</div>
              <div className="text-xs text-slate-400">Wins</div>
            </div>
            <div>
              <div className="text-lg font-bold text-white">{myStats.draws}</div>
              <div className="text-xs text-slate-400">Draws</div>
            </div>
            <div>
              <div className="text-lg font-bold text-white">
                {myStats.winRate}%
              </div>
              <div className="text-xs text-slate-400">Win Rate</div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Leaderboard table */}
      <div className="rounded-2xl border border-slate-700 bg-slate-800 overflow-hidden shadow-sm">
        {/* Column headers */}
        <div className="grid grid-cols-[auto_1fr_auto_auto_auto_auto] gap-4 px-4 py-3 border-b border-slate-700 text-xs font-semibold uppercase tracking-wider text-slate-400">
          <span>Rank</span>
          <span>Player</span>
          <span className="text-center flex items-center gap-1">
            <Trophy size={11} /> Wins
          </span>
          <span className="text-center text-slate-400">Draws</span>
          <span className="text-center flex items-center gap-1">
            <Hash size={11} /> Games
          </span>
          <span className="text-center flex items-center gap-1">
            <Swords size={11} /> Rate
          </span>
        </div>

        {games === undefined && (
          <div className="text-center py-12 text-slate-400">
            Loading leaderboard...
          </div>
        )}

        {leaderboard?.length === 0 && (
          <div className="p-12 text-center">
            <div className="text-5xl mb-4">♟</div>
            <p className="font-semibold text-white mb-1">No data yet</p>
            <p className="text-slate-400">
              Finish some games to populate the leaderboard!
            </p>
          </div>
        )}

        {leaderboard?.map((player, i) => {
          const isMe = player.userId === user?.id;
          const streakLabel =
            player.streak > 1
              ? `🔥 ${player.streak}W`
              : player.streak < -1
                ? `❄️ ${Math.abs(player.streak)}L`
                : null;

          return (
            <motion.div
              key={player.userId}
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.04 }}
              className={`grid grid-cols-[auto_1fr_auto_auto_auto_auto] gap-4 px-4 py-3 items-center border-b border-slate-700 last:border-0 ${
                isMe ? "bg-amber-500/10" : ""
              }`}
            >
              <RankIcon rank={i + 1} />

              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span
                    className={`text-sm font-medium truncate ${
                      isMe ? "text-amber-400 font-semibold" : "text-white"
                    }`}
                  >
                    {isMe ? "You" : `Player ${player.userId.slice(-6)}`}
                  </span>
                  {isMe && (
                    <Medal size={13} className="text-amber-400 flex-shrink-0" />
                  )}
                  {streakLabel && (
                    <span className="text-xs px-1.5 py-0.5 rounded-full bg-orange-900/30 text-orange-400 flex-shrink-0">
                      {streakLabel}
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500">
                  {player.losses} loss{player.losses !== 1 ? "es" : ""}
                </p>
              </div>

              <span className="text-sm font-bold text-yellow-400 text-center">
                {player.wins}
              </span>
              <span className="text-sm text-slate-400 text-center">
                {player.draws}
              </span>
              <span className="text-sm text-slate-300 text-center">
                {player.total}
              </span>
              <span
                className={`text-sm font-semibold text-center ${
                  player.winRate >= 60
                    ? "text-green-400"
                    : player.winRate >= 40
                      ? "text-yellow-400"
                      : "text-red-400"
                }`}
              >
                {player.winRate}%
              </span>
            </motion.div>
          );
        })}
      </div>

      <p className="text-center text-xs text-slate-500 mt-4">
        Bots excluded · Last 100 finished games · Updates live
      </p>
    </div>
  );
}