"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Check } from "lucide-react";
import { useState } from "react";
import {
  BOARD_THEMES,
  BoardThemeId,
  useBoardTheme,
} from "../context/Boardthemecontext";

// ─── Mini board preview ───────────────────────────────────────────────────────

function MiniBoardPreview({ themeId }: { themeId: BoardThemeId }) {
  const t = BOARD_THEMES.find((t) => t.id === themeId)!;
  const squares = Array.from({ length: 16 }, (_, i) => i);

  return (
    <div
      className="w-full aspect-square rounded-md overflow-hidden"
      style={{ border: `2px solid ${t.border}` }}
    >
      <div className="grid grid-cols-4 grid-rows-4 w-full h-full">
        {squares.map((i) => {
          const row = Math.floor(i / 4);
          const col = i % 4;
          const isLight = (row + col) % 2 === 0;
          return (
            <div
              key={i}
              className="w-full h-full"
              style={{ backgroundColor: isLight ? t.light : t.dark }}
            />
          );
        })}
      </div>
    </div>
  );
}

// ─── Large preview strip ──────────────────────────────────────────────────────

function LargePreview({ themeId }: { themeId: BoardThemeId }) {
  const t = BOARD_THEMES.find((t) => t.id === themeId)!;
  const squares = Array.from({ length: 64 }, (_, i) => i);

  return (
    <div
      className="w-full rounded-xl overflow-hidden"
      style={{ border: `2px solid ${t.border}`, aspectRatio: "4/1" }}
    >
      <div
        className="grid grid-cols-8 w-full h-full"
        style={{ gridTemplateRows: "repeat(8, 1fr)" }}
      >
        {squares.map((i) => {
          const row = Math.floor(i / 8);
          const col = i % 8;
          const isLight = (row + col) % 2 === 0;
          // Highlight a fake "last move"
          const isHighlight =
            (row === 3 && col === 3) || (row === 4 && col === 4);
          const bgColor = isHighlight
            ? isLight
              ? t.lastMoveLight
              : t.lastMoveDark
            : isLight
              ? t.light
              : t.dark;
          return (
            <div
              key={i}
              className="w-full h-full"
              style={{ backgroundColor: bgColor }}
            />
          );
        })}
      </div>
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export function BoardThemeSettings() {
  const { theme: activeTheme, setTheme } = useBoardTheme();
  const [previewId, setPreviewId] = useState<BoardThemeId | null>(null);

  const displayTheme = BOARD_THEMES.find(
    (t) => t.id === (previewId ?? activeTheme.id),
  )!;

  return (
    <div className="p-6 rounded-2xl border border-gray-200 dark:border-purple-800 bg-white dark:bg-purple-950/40 shadow-sm mb-6">
      <h2 className="text-base font-semibold text-black dark:text-white mb-1">
        Chess Board Theme
      </h2>
      <p className="text-sm text-gray-500 dark:text-purple-400 mb-5">
        Hover to preview · click to select · saved automatically
      </p>

      {/* Live preview strip */}
      <div className="mb-6">
        <LargePreview themeId={displayTheme.id} />
        <p className="mt-2 text-xs font-semibold text-gray-500 dark:text-purple-400 text-center">
          {displayTheme.emoji} {displayTheme.label}
        </p>
      </div>

      {/* Grid of theme swatches */}
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
        {BOARD_THEMES.map((t) => {
          const isSelected = activeTheme.id === t.id;
          return (
            <motion.button
              key={t.id}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.96 }}
              onMouseEnter={() => setPreviewId(t.id)}
              onMouseLeave={() => setPreviewId(null)}
              onClick={() => setTheme(t.id)}
              className="relative flex flex-col items-center gap-1.5 rounded-xl p-2 border-2 transition-all focus:outline-none"
              style={{
                borderColor: isSelected ? "#9333ea" : "transparent",
                boxShadow: isSelected
                  ? "0 0 0 1px #9333ea, 0 0 16px rgba(147,51,234,0.4)"
                  : "0 2px 8px rgba(0,0,0,0.12)",
                background: isSelected
                  ? "rgba(147,51,234,0.06)"
                  : "rgba(0,0,0,0.02)",
              }}
            >
              {/* Mini board swatch */}
              <div className="w-full">
                <MiniBoardPreview themeId={t.id} />
              </div>

              {/* Label */}
              <p className="text-[10px] font-semibold text-gray-600 dark:text-purple-300 text-center truncate w-full">
                {t.emoji} {t.label}
              </p>

              {/* Selected checkmark */}
              <AnimatePresence>
                {isSelected && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.5 }}
                    className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-purple-600 flex items-center justify-center"
                  >
                    <Check size={11} className="text-white" />
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
