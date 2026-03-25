"use client";

import { createContext, useContext, useState } from "react";

// ─── Theme definitions ────────────────────────────────────────────────────────

export type BoardThemeId =
  | "classic"
  | "purple"
  | "dark"
  | "ice"
  | "nature"
  | "midnight";

export interface BoardThemeOption {
  id: BoardThemeId;
  label: string;
  emoji: string;
  light: string;
  dark: string;
  selected: string;
  lastMoveLight: string;
  lastMoveDark: string;
  border: string;
  labelColor: string;
}

export const BOARD_THEMES: BoardThemeOption[] = [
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
  // This function is only called once on the client during first render.
  // typeof window check makes it safe if somehow called during SSR.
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
  // Lazy initializer — runs once on the client, never on the server.
  // No useEffect needed, no cascading renders.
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
