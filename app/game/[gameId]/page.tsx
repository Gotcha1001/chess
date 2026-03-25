// "use client";
// import { useUser } from "@clerk/nextjs";
// import { useQuery } from "convex/react";
// import { api } from "@/convex/_generated/api";
// import { Id } from "@/convex/_generated/dataModel";
// import { useParams } from "next/navigation";
// import WaitingRoom from "@/app/components/WaitingRoom";
// import ChessGameboard from "@/app/components/Chessgameboard";

// export default function GamePage() {
//   const { user } = useUser();
//   const params = useParams();
//   const gameId = params.gameId as Id<"rooms">;

//   const room = useQuery(api.room.getRoom, { roomId: gameId });
//   const players = useQuery(api.room.getRoomPlayers, { roomId: gameId });
//   const game = useQuery(api.game.getGame, { roomId: gameId });

//   if (!user || !room || !players) {
//     return (
//       <div className="min-h-screen bg-slate-900 flex items-center justify-center">
//         <div className="text-slate-400 text-xl animate-pulse">
//           Loading game...
//         </div>
//       </div>
//     );
//   }

//   if (!game || room.status === "waiting") {
//     return (
//       <WaitingRoom
//         room={room}
//         players={players}
//         currentUserId={user.id}
//       />
//     );
//   }

//   return (
//     <ChessGameboard
//       room={room}
//       game={game}
//       players={players}
//       currentUserId={user.id}
//     />
//   );
// }

"use client";
import { useUser } from "@clerk/nextjs";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { useParams } from "next/navigation";
import WaitingRoom from "@/app/components/WaitingRoom";
import ChessGameboard from "@/app/components/Chessgameboard";
import { useBackground } from "@/app/context/BackgroundContext";

export default function GamePage() {
  const { user } = useUser();
  const params = useParams();
  const gameId = params.gameId as Id<"rooms">;

  const { selected: bg } = useBackground();

  const room = useQuery(api.room.getRoom, { roomId: gameId });
  const players = useQuery(api.room.getRoomPlayers, { roomId: gameId });
  const game = useQuery(api.game.getGame, { roomId: gameId });

  // Loading state with background
  if (!user || !room || !players) {
    return (
      <div
        className="min-h-screen flex items-center justify-center relative"
        style={
          bg.src
            ? {
                backgroundImage: `url(${bg.src})`,
                backgroundSize: "cover",
                backgroundPosition: "center",
              }
            : { backgroundColor: "#0f172a" }
        }
      >
        {bg.overlay && (
          <div
            className="absolute inset-0 pointer-events-none"
            style={{ background: bg.overlay }}
          />
        )}
        <div className="relative z-10 text-slate-400 text-xl animate-pulse">
          Loading game...
        </div>
      </div>
    );
  }

  if (!game || room.status === "waiting") {
    return (
      <WaitingRoom room={room} players={players} currentUserId={user.id} />
    );
  }

  return (
    <ChessGameboard
      room={room}
      game={game}
      players={players}
      currentUserId={user.id}
    />
  );
}
