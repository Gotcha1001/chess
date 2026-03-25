"use client";
import { useUser } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Users, Swords, Bot } from "lucide-react";

export default function HomePage() {
  const { user } = useUser();
  const router = useRouter();

  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 px-6 text-center">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <div className="text-8xl mb-4">♟</div>
        <h1 className="text-5xl md:text-6xl font-black text-white tracking-tight">
          Chess Arena
        </h1>
        <p className="mt-3 text-slate-400 text-lg">
          Online · Local · vs AI — real chess, real stakes
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="flex flex-col sm:flex-row gap-4 w-full max-w-md"
      >
        {user ? (
          <>
            <Button
              onClick={() => router.push("/lobby")}
              className="flex-1 py-6 text-base bg-amber-500 hover:bg-amber-400 text-black font-bold"
            >
              <Users className="mr-2 h-5 w-5" /> Play Online
            </Button>
            <Button
              onClick={() => router.push("/local")}
              className="flex-1 py-6 text-base bg-slate-700 hover:bg-slate-600 text-white font-bold"
            >
              <Swords className="mr-2 h-5 w-5" /> Pass & Play
            </Button>
            <Button
              onClick={() => router.push("/vs-ai")}
              className="flex-1 py-6 text-base bg-slate-700 hover:bg-slate-600 text-white font-bold"
            >
              <Bot className="mr-2 h-5 w-5" /> vs AI
            </Button>
          </>
        ) : (
          <Button
            onClick={() => router.push("/sign-in")}
            className="w-full py-6 text-lg bg-amber-500 hover:bg-amber-400 text-black font-bold"
          >
            Sign in to Play
          </Button>
        )}
      </motion.div>
    </main>
  );
}