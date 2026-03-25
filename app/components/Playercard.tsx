"use client";
import { motion } from "framer-motion";

// Displays player avatar, name, color indicator, and clock

interface Player {
  userId: string;
  name: string;
  avatarUrl?: string;
  isBot: boolean;
  color: "white" | "black" | "unassigned";
  timeRemainingMs: number;
}

interface Props {
  player: Player;
  isActive: boolean;
  className?: string;
}

function formatTime(ms: number): string {
  if (ms >= 999_999_000) return "∞";
  const secs = Math.max(0, Math.floor(ms / 1000));
  const m = Math.floor(secs / 60);
  const s = secs % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function PlayerCard({ player, isActive, className = "" }: Props) {
  const kingSymbol = player.color === "white" ? "♔" : "♚";

  return (
    <div
      className={`flex items-center justify-between px-4 py-2.5 rounded-xl border transition-all ${
        isActive
          ? "border-amber-500 bg-amber-500/10"
          : "border-slate-700 bg-slate-800"
      } ${className}`}
    >
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-full flex items-center justify-center bg-slate-700 text-lg font-bold text-white overflow-hidden">
          {player.avatarUrl ? (
            <img
              src={player.avatarUrl}
              alt=""
              className="w-full h-full object-cover"
            />
          ) : (
            player.name[0].toUpperCase()
          )}
        </div>
        <div>
          <p className="text-white text-sm font-semibold flex items-center gap-1">
            {kingSymbol} {player.name}
            {player.isBot && (
              <span className="text-xs text-slate-400">(Bot)</span>
            )}
          </p>
          <p className="text-xs text-slate-400 capitalize">{player.color}</p>
        </div>
      </div>

      {/* Clock */}
      <motion.div
        animate={{ scale: isActive ? [1, 1.03, 1] : 1 }}
        transition={{ repeat: Infinity, duration: 1 }}
        className={`font-mono text-lg font-bold ${
          isActive ? "text-amber-400" : "text-slate-400"
        }`}
      >
        {formatTime(player.timeRemainingMs)}
      </motion.div>
    </div>
  );
}