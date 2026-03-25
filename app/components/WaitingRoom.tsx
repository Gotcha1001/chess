"use client";
import { useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { motion } from "framer-motion";
import { Bot, Play, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Id } from "@/convex/_generated/dataModel";
import { useBackground } from "@/app/context/BackgroundContext"; // ← Added

interface Player {
  _id: Id<"players">;
  userId: string;
  name: string;
  avatarUrl?: string;
  isBot: boolean;
  isReady: boolean;
  color: "white" | "black" | "unassigned";
}

interface Room {
  _id: Id<"rooms">;
  name: string;
  hostId: string;
  timeControl: string;
  playerIds: string[];
}

interface Props {
  room: Room;
  players: Player[];
  currentUserId: string;
}

export default function WaitingRoom({ room, players, currentUserId }: Props) {
  const { selected: bg } = useBackground(); // ← Added

  const startGame = useMutation(api.game.startGame);
  const addBot = useMutation(api.room.addBot);
  const setReady = useMutation(api.room.setReady);

  const isHost = room.hostId === currentUserId;
  const myPlayer = players.find((p) => p.userId === currentUserId);
  const canStart = isHost && players.length >= 2;

  const bgStyle = bg.src
    ? {
        backgroundImage: `url(${bg.src})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }
    : { backgroundColor: "#0f172a" };

  const handleStart = async () => {
    try {
      await startGame({ roomId: room._id, requesterId: currentUserId });
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Failed to start");
    }
  };

  const handleAddBot = async () => {
    try {
      await addBot({ roomId: room._id, requesterId: currentUserId });
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Failed to add bot");
    }
  };

  const handleReady = async () => {
    if (!myPlayer) return;
    await setReady({
      roomId: room._id,
      userId: currentUserId,
      isReady: !myPlayer.isReady,
    });
  };

  const copyInvite = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success("Link copied!");
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 relative"
      style={bgStyle}
    >
      {/* Background Overlay */}
      {bg.overlay && (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{ background: bg.overlay }}
        />
      )}

      <div className="relative z-10 w-full max-w-md">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-6 rounded-2xl border border-slate-700 bg-slate-800"
        >
          <div className="text-center mb-6">
            <div className="text-5xl mb-2">♟</div>
            <h2 className="text-xl font-black text-white">{room.name}</h2>
            <p className="text-slate-400 text-sm mt-1 capitalize">
              {room.timeControl} · Waiting for players
            </p>
          </div>

          {/* Player seats */}
          <div className="space-y-3 mb-6">
            {[0, 1].map((seatIdx) => {
              const p = players[seatIdx];
              const color = seatIdx === 0 ? "white" : "black";
              const symbol = seatIdx === 0 ? "♔" : "♚";
              return (
                <div
                  key={seatIdx}
                  className={`flex items-center gap-3 p-3 rounded-xl border ${
                    p
                      ? "border-slate-600 bg-slate-700"
                      : "border-dashed border-slate-600 bg-slate-800"
                  }`}
                >
                  <div className="w-10 h-10 rounded-full bg-slate-600 flex items-center justify-center text-lg font-bold text-white overflow-hidden">
                    {p?.avatarUrl ? (
                      <img
                        src={p.avatarUrl}
                        alt=""
                        className="w-full h-full object-cover"
                      />
                    ) : p ? (
                      p.name[0].toUpperCase()
                    ) : (
                      symbol
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="text-white text-sm font-semibold">
                      {p ? p.name : "Waiting..."}
                      {p?.isBot && (
                        <span className="text-xs text-slate-400 ml-1">
                          (Bot)
                        </span>
                      )}
                    </p>
                    <p className="text-xs text-slate-400 capitalize">
                      {symbol} {color}
                    </p>
                  </div>
                  {p?.isReady && (
                    <span className="text-xs px-2 py-0.5 rounded-full bg-green-900/40 border border-green-500/30 text-green-300">
                      Ready
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          {/* Actions */}
          <div className="space-y-2">
            {isHost && players.length < 2 && (
              <Button
                className="w-full bg-slate-700 hover:bg-slate-600 text-white"
                onClick={handleAddBot}
              >
                <Bot className="mr-2 h-4 w-4" /> Add AI Opponent
              </Button>
            )}
            {!isHost && myPlayer && (
              <Button
                className={`w-full ${
                  myPlayer.isReady
                    ? "bg-slate-700 text-white"
                    : "bg-green-600 hover:bg-green-500 text-white"
                }`}
                onClick={handleReady}
              >
                {myPlayer.isReady ? "Cancel Ready" : "Ready!"}
              </Button>
            )}
            {isHost && (
              <Button
                className={`w-full ${
                  canStart
                    ? "bg-amber-500 hover:bg-amber-400 text-black font-bold"
                    : "bg-slate-700 text-slate-400 cursor-not-allowed"
                }`}
                onClick={handleStart}
                disabled={!canStart}
              >
                <Play className="mr-2 h-4 w-4" />
                {canStart ? "Start Game" : "Waiting for opponent..."}
              </Button>
            )}
            <Button
              variant="ghost"
              className="w-full text-slate-400 hover:text-white"
              onClick={copyInvite}
            >
              <Copy className="mr-2 h-4 w-4" /> Copy Invite Link
            </Button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
