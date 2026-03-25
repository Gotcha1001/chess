"use client";
import { useUser } from "@clerk/nextjs";
import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { toast } from "sonner";
import { Users, Plus, LogIn, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Room {
  _id: Id<"rooms">;
  name: string;
  hostId: string;
  hostName: string;
  status: "waiting" | "playing" | "finished";
  playerIds: string[];
  timeControl: "bullet" | "blitz" | "rapid" | "classical";
  createdAt: number;
}

const TIME_META = {
  bullet:    { emoji: "⚡", label: "Bullet",    desc: "1 min",  color: "text-red-400" },
  blitz:     { emoji: "🔥", label: "Blitz",     desc: "5 min",  color: "text-orange-400" },
  rapid:     { emoji: "⏱️", label: "Rapid",     desc: "10 min", color: "text-amber-400" },
  classical: { emoji: "🕰️", label: "Classical", desc: "∞",      color: "text-green-400" },
};

export default function LobbyPage() {
  const { user } = useUser();
  const router = useRouter();
  const rooms = useQuery(api.room.listOpenRooms);
  const createRoom = useMutation(api.room.createRoom);
  const joinRoom = useMutation(api.room.joinRoom);

  const [showCreate, setShowCreate] = useState(false);
  const [roomName, setRoomName] = useState("");
  const [timeControl, setTimeControl] = useState<
    "bullet" | "blitz" | "rapid" | "classical"
  >("rapid");
  const [isCreating, setIsCreating] = useState(false);

  if (!user) { router.push("/"); return null; }

  const handleCreate = async () => {
    if (!roomName.trim()) return toast.error("Enter a room name");
    setIsCreating(true);
    try {
      const roomId = await createRoom({
        name: roomName.trim(),
        hostId: user.id,
        hostName: user.firstName ?? user.username ?? "Player",
        avatarUrl: user.imageUrl,
        timeControl,
      });
      toast.success("Room created!");
      router.push(`/game/${roomId}`);
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Failed to create room");
    } finally {
      setIsCreating(false);
    }
  };

  const handleJoin = async (roomId: Id<"rooms">) => {
    try {
      await joinRoom({
        roomId,
        userId: user.id,
        userName: user.firstName ?? user.username ?? "Player",
        avatarUrl: user.imageUrl,
      });
      router.push(`/game/${roomId}`);
    } catch (e: unknown) {
      toast.error(e instanceof Error ? e.message : "Failed to join");
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white">♟ Chess Arena — Lobby</h1>
          <p className="text-slate-400">Find a game or create your own table</p>
        </div>
        <Button
          className="bg-amber-500 hover:bg-amber-400 text-black font-bold flex gap-2"
          onClick={() => setShowCreate(!showCreate)}
        >
          <Plus size={18} /> Create Room
        </Button>
      </div>

      <AnimatePresence>
        {showCreate && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="p-6 mb-6 rounded-2xl border border-slate-700 bg-slate-800 overflow-hidden"
          >
            <h2 className="font-semibold text-lg mb-4 text-white">
              Create a New Room
            </h2>

            <input
              type="text"
              placeholder='Room name (e.g. "Friday Night Chess")'
              value={roomName}
              onChange={(e) => setRoomName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleCreate()}
              className="w-full px-4 py-3 rounded-xl bg-slate-700 border border-slate-600 text-white text-sm outline-none mb-4"
            />

            <label className="block text-xs text-slate-400 mb-2">
              Time Control
            </label>
            <div className="flex gap-2 mb-4">
              {(["bullet", "blitz", "rapid", "classical"] as const).map((tc) => {
                const meta = TIME_META[tc];
                return (
                  <button
                    key={tc}
                    onClick={() => setTimeControl(tc)}
                    className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all flex flex-col items-center gap-0.5 ${
                      timeControl === tc
                        ? "bg-amber-500 text-black shadow-lg"
                        : "bg-slate-700 text-slate-300 hover:bg-slate-600"
                    }`}
                  >
                    <span>{meta.emoji}</span>
                    <span>{meta.label}</span>
                    <span className="text-xs opacity-70">{meta.desc}</span>
                  </button>
                );
              })}
            </div>

            <Button
              className="bg-amber-500 hover:bg-amber-400 text-black font-bold w-full"
              onClick={handleCreate}
              disabled={isCreating}
            >
              {isCreating ? "Creating..." : "Create & Enter"}
            </Button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Room list */}
      <div className="space-y-3">
        <h2 className="font-semibold text-xs uppercase tracking-wider text-slate-400 mb-4">
          Open Rooms ({rooms?.length ?? 0})
        </h2>
        {rooms === undefined && (
          <div className="text-center py-12 text-slate-400">Loading rooms...</div>
        )}
        {rooms?.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="p-12 text-center rounded-2xl border border-slate-700 bg-slate-800"
          >
            <div className="text-5xl mb-4">♟</div>
            <p className="font-semibold text-white mb-1">No open rooms yet</p>
            <p className="text-slate-400">Be the first — create a room above!</p>
          </motion.div>
        )}
        <AnimatePresence>
          {rooms?.map((room: Room, i: number) => {
            const tc = TIME_META[room.timeControl ?? "rapid"];
            return (
              <motion.div
                key={room._id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ delay: i * 0.05 }}
                className="p-5 flex items-center justify-between gap-4 rounded-2xl border border-slate-700 bg-slate-800 shadow-sm"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center font-bold text-2xl bg-slate-700">
                    ♟
                  </div>
                  <div>
                    <p className="font-semibold text-white">{room.name}</p>
                    <div className="flex items-center gap-3 text-sm text-slate-400 flex-wrap">
                      <span className="flex items-center gap-1">
                        <Users size={13} /> {room.playerIds.length}/2
                      </span>
                      <span>Host: {room.hostName}</span>
                      <span className={`flex items-center gap-1 font-semibold ${tc.color}`}>
                        {tc.emoji} {tc.label} · {tc.desc}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock size={13} />
                        {Math.round((Date.now() - room.createdAt) / 60000)}m ago
                      </span>
                    </div>
                  </div>
                </div>
                <div>
                  {room.playerIds.includes(user.id) ? (
                    <Button
                      size="sm"
                      className="bg-amber-500 hover:bg-amber-400 text-black"
                      onClick={() => router.push(`/game/${room._id}`)}
                    >
                      <LogIn size={15} /> Rejoin
                    </Button>
                  ) : room.playerIds.length >= 2 ? (
                    <span className="text-sm px-4 py-2 rounded-xl text-slate-500 bg-slate-700">
                      Full
                    </span>
                  ) : (
                    <Button
                      size="sm"
                      className="bg-amber-500 hover:bg-amber-400 text-black"
                      onClick={() => handleJoin(room._id)}
                    >
                      <LogIn size={15} /> Join
                    </Button>
                  )}
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}