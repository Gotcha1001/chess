// "use client";

// import { createContext, useContext, useState } from "react";

// // ─── Theme definitions ────────────────────────────────────────────────────────

// export type BoardThemeId =
//   | "classic"
//   | "purple"
//   | "dark"
//   | "ice"
//   | "nature"
//   | "midnight";

// export interface BoardThemeOption {
//   id: BoardThemeId;
//   label: string;
//   emoji: string;
//   light: string;
//   dark: string;
//   selected: string;
//   lastMoveLight: string;
//   lastMoveDark: string;
//   border: string;
//   labelColor: string;
// }

// export const BOARD_THEMES: BoardThemeOption[] = [
//   {
//     id: "classic",
//     label: "Classic",
//     emoji: "🟫",
//     light: "#f0d9b5",
//     dark: "#b58863",
//     selected: "#f6f669",
//     lastMoveLight: "#cdd26a",
//     lastMoveDark: "#aaa23a",
//     border: "#7a5230",
//     labelColor: "#7a5230",
//   },
//   {
//     id: "purple",
//     label: "Purple",
//     emoji: "💜",
//     light: "#ede0f7",
//     dark: "#7c3aed",
//     selected: "#c084fc",
//     lastMoveLight: "#d8b4fe",
//     lastMoveDark: "#9333ea",
//     border: "#4c1d95",
//     labelColor: "#4c1d95",
//   },
//   {
//     id: "dark",
//     label: "Dark",
//     emoji: "🖤",
//     light: "#4a4a5a",
//     dark: "#1e1e2e",
//     selected: "#6366f1",
//     lastMoveLight: "#3b3b52",
//     lastMoveDark: "#16161f",
//     border: "#0f0f18",
//     labelColor: "#a0a0b8",
//   },
//   {
//     id: "ice",
//     label: "Ice Blue",
//     emoji: "🧊",
//     light: "#dff0f8",
//     dark: "#5ba4c8",
//     selected: "#93c5fd",
//     lastMoveLight: "#bae6fd",
//     lastMoveDark: "#3b82f6",
//     border: "#1e40af",
//     labelColor: "#1e3a5f",
//   },
//   {
//     id: "nature",
//     label: "Nature",
//     emoji: "🌿",
//     light: "#e8f5e9",
//     dark: "#4caf50",
//     selected: "#a5d6a7",
//     lastMoveLight: "#c8e6c9",
//     lastMoveDark: "#2e7d32",
//     border: "#1b5e20",
//     labelColor: "#1b5e20",
//   },
//   {
//     id: "midnight",
//     label: "Midnight",
//     emoji: "🌙",
//     light: "#2d3561",
//     dark: "#0f1535",
//     selected: "#f59e0b",
//     lastMoveLight: "#1e2a5e",
//     lastMoveDark: "#090e26",
//     border: "#050a1a",
//     labelColor: "#7b8ec8",
//   },
// ];

// // ─── Context ──────────────────────────────────────────────────────────────────

// const STORAGE_KEY = "chess-board-theme";
// const DEFAULT_ID: BoardThemeId = "classic";

// interface BoardThemeContextValue {
//   theme: BoardThemeOption;
//   setTheme: (id: BoardThemeId) => void;
// }

// const BoardThemeContext = createContext<BoardThemeContextValue>({
//   theme: BOARD_THEMES[0],
//   setTheme: () => {},
// });

// function getInitialThemeId(): BoardThemeId {
//   // This function is only called once on the client during first render.
//   // typeof window check makes it safe if somehow called during SSR.
//   if (typeof window === "undefined") return DEFAULT_ID;
//   const saved = localStorage.getItem(STORAGE_KEY) as BoardThemeId | null;
//   if (saved && BOARD_THEMES.find((t) => t.id === saved)) return saved;
//   return DEFAULT_ID;
// }

// export function BoardThemeProvider({
//   children,
// }: {
//   children: React.ReactNode;
// }) {
//   // Lazy initializer — runs once on the client, never on the server.
//   // No useEffect needed, no cascading renders.
//   const [selectedId, setSelectedId] = useState<BoardThemeId>(getInitialThemeId);

//   const setTheme = (id: BoardThemeId) => {
//     setSelectedId(id);
//     localStorage.setItem(STORAGE_KEY, id);
//   };

//   const theme =
//     BOARD_THEMES.find((t) => t.id === selectedId) ?? BOARD_THEMES[0];

//   return (
//     <BoardThemeContext.Provider value={{ theme, setTheme }}>
//       {children}
//     </BoardThemeContext.Provider>
//   );
// }

// export const useBoardTheme = () => useContext(BoardThemeContext);

"use client";

import { createContext, useContext, useState } from "react";

// ─── Theme definitions ────────────────────────────────────────────────────────

export type BoardThemeId =
  | "classic"
  | "purple"
  | "dark"
  | "ice"
  | "nature"
  | "midnight"
  | "inferno"
  | "aurora"
  | "void"
  | "celestial";

export interface BoardThemeOption {
  id: BoardThemeId;
  label: string;
  emoji: string;
  // Flat fallback colors (used for legalmove dots, captures, labels)
  light: string;
  dark: string;
  selected: string;
  lastMoveLight: string;
  lastMoveDark: string;
  border: string;
  labelColor: string;
  // ── Magical extras (all optional — classic themes leave these undefined)
  // CSS background value for a light square (can be a radial-gradient string)
  lightBg?: string;
  // CSS background value for a dark square
  darkBg?: string;
  // box-shadow / filter applied to the whole board wrapper for the glow effect
  boardGlow?: string;
  // extra box-shadow applied per-square on hover (enhances 3-D feel)
  squareHoverShadow?: string;
}

export const BOARD_THEMES: BoardThemeOption[] = [
  // ── Original themes (unchanged flat colors) ──────────────────────────────
  {
    id: "classic",
    label: "Classic",
    emoji: "🟫",
    light: "#f0d9b5",
    dark: "#b58863",
    selected: "#f6f669",
    lastMoveLight: "#cdd26a",
    lastMoveDark: "#aaa23a",
    border: "#7a5230",
    labelColor: "#7a5230",
  },
  {
    id: "purple",
    label: "Purple",
    emoji: "💜",
    light: "#ede0f7",
    dark: "#7c3aed",
    selected: "#c084fc",
    lastMoveLight: "#d8b4fe",
    lastMoveDark: "#9333ea",
    border: "#4c1d95",
    labelColor: "#4c1d95",
  },
  {
    id: "dark",
    label: "Dark",
    emoji: "🖤",
    light: "#4a4a5a",
    dark: "#1e1e2e",
    selected: "#6366f1",
    lastMoveLight: "#3b3b52",
    lastMoveDark: "#16161f",
    border: "#0f0f18",
    labelColor: "#a0a0b8",
  },
  {
    id: "ice",
    label: "Ice Blue",
    emoji: "🧊",
    light: "#dff0f8",
    dark: "#5ba4c8",
    selected: "#93c5fd",
    lastMoveLight: "#bae6fd",
    lastMoveDark: "#3b82f6",
    border: "#1e40af",
    labelColor: "#1e3a5f",
  },
  {
    id: "nature",
    label: "Nature",
    emoji: "🌿",
    light: "#e8f5e9",
    dark: "#4caf50",
    selected: "#a5d6a7",
    lastMoveLight: "#c8e6c9",
    lastMoveDark: "#2e7d32",
    border: "#1b5e20",
    labelColor: "#1b5e20",
  },
  {
    id: "midnight",
    label: "Midnight",
    emoji: "🌙",
    light: "#2d3561",
    dark: "#0f1535",
    selected: "#f59e0b",
    lastMoveLight: "#1e2a5e",
    lastMoveDark: "#090e26",
    border: "#050a1a",
    labelColor: "#7b8ec8",
  },

  // ── ✨ Magical gradient themes ─────────────────────────────────────────────
  {
    id: "inferno",
    label: "Inferno",
    emoji: "🔥",
    // flat fallbacks
    light: "#ffb347",
    dark: "#8b1a0a",
    selected: "#ffd700",
    lastMoveLight: "#ffcc66",
    lastMoveDark: "#b22000",
    border: "#4a0800",
    labelColor: "#ffd59e",
    // gradients — each square glows from centre outward
    lightBg:
      "radial-gradient(ellipse at 50% 35%, #ffd580 0%, #ff8c00 55%, #b84000 100%)",
    darkBg:
      "radial-gradient(ellipse at 50% 35%, #c0390a 0%, #7a1500 55%, #3a0600 100%)",
    boardGlow:
      "0 0 40px 8px rgba(255,100,0,0.55), 0 0 80px 20px rgba(180,30,0,0.35)",
    squareHoverShadow: "inset 0 0 12px rgba(255,200,0,0.35)",
  },
  {
    id: "aurora",
    label: "Aurora",
    emoji: "🌌",
    light: "#a8edca",
    dark: "#1b6b5a",
    selected: "#f0f",
    lastMoveLight: "#7dfcd1",
    lastMoveDark: "#0d4d3e",
    border: "#0a2e27",
    labelColor: "#72f0c0",
    lightBg:
      "radial-gradient(ellipse at 40% 30%, #b0ffd8 0%, #44d4a0 50%, #1b7060 100%)",
    darkBg:
      "radial-gradient(ellipse at 60% 70%, #1f8a6a 0%, #0d4a38 55%, #061e16 100%)",
    boardGlow:
      "0 0 50px 12px rgba(60,255,180,0.4), 0 0 100px 30px rgba(0,180,120,0.2)",
    squareHoverShadow: "inset 0 0 14px rgba(100,255,200,0.3)",
  },
  {
    id: "void",
    label: "Void",
    emoji: "🌑",
    light: "#2a1f4e",
    dark: "#0d0a1e",
    selected: "#a855f7",
    lastMoveLight: "#3d2a70",
    lastMoveDark: "#160e38",
    border: "#07051a",
    labelColor: "#7c5cbf",
    lightBg:
      "radial-gradient(ellipse at 50% 40%, #3d2875 0%, #1e1250 55%, #080516 100%)",
    darkBg:
      "radial-gradient(ellipse at 50% 60%, #120c34 0%, #06041a 60%, #020108 100%)",
    boardGlow:
      "0 0 45px 10px rgba(120,50,230,0.5), 0 0 90px 25px rgba(60,10,150,0.3)",
    squareHoverShadow: "inset 0 0 14px rgba(180,100,255,0.3)",
  },
  {
    id: "celestial",
    label: "Celestial",
    emoji: "✨",
    light: "#e8d9ff",
    dark: "#4a2d8a",
    selected: "#ffd700",
    lastMoveLight: "#d4b8ff",
    lastMoveDark: "#33196e",
    border: "#1e0a4a",
    labelColor: "#c9a8ff",
    lightBg:
      "radial-gradient(ellipse at 45% 30%, #f5eaff 0%, #c9a0f5 45%, #8040d0 100%)",
    darkBg:
      "radial-gradient(ellipse at 55% 70%, #5c35a0 0%, #2c1260 55%, #0e0528 100%)",
    boardGlow:
      "0 0 50px 15px rgba(200,140,255,0.45), 0 0 100px 35px rgba(120,50,220,0.25)",
    squareHoverShadow: "inset 0 0 16px rgba(230,180,255,0.35)",
  },
];

// ─── Context ──────────────────────────────────────────────────────────────────

const STORAGE_KEY = "chess-board-theme";
const DEFAULT_ID: BoardThemeId = "classic";

interface BoardThemeContextValue {
  theme: BoardThemeOption;
  setTheme: (id: BoardThemeId) => void;
}

const BoardThemeContext = createContext<BoardThemeContextValue>({
  theme: BOARD_THEMES[0],
  setTheme: () => {},
});

function getInitialThemeId(): BoardThemeId {
  if (typeof window === "undefined") return DEFAULT_ID;
  const saved = localStorage.getItem(STORAGE_KEY) as BoardThemeId | null;
  if (saved && BOARD_THEMES.find((t) => t.id === saved)) return saved;
  return DEFAULT_ID;
}

export function BoardThemeProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [selectedId, setSelectedId] = useState<BoardThemeId>(getInitialThemeId);

  const setTheme = (id: BoardThemeId) => {
    setSelectedId(id);
    localStorage.setItem(STORAGE_KEY, id);
  };

  const theme =
    BOARD_THEMES.find((t) => t.id === selectedId) ?? BOARD_THEMES[0];

  return (
    <BoardThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </BoardThemeContext.Provider>
  );
}

export const useBoardTheme = () => useContext(BoardThemeContext);
