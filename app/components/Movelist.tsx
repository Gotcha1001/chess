"use client";

import React from "react";

// Renders chess move history in standard two-column notation
// e.g.  1. e4  e5   2. Nf3  Nc6   3. Bb5  ...

interface Props {
  moves: string[]; // SAN strings in order
  className?: string;
}

export function MoveList({ moves, className = "" }: Props) {
  const pairs: [string, string | null][] = [];
  for (let i = 0; i < moves.length; i += 2) {
    pairs.push([moves[i], moves[i + 1] ?? null]);
  }

  if (pairs.length === 0) {
    return (
      <div
        className={`p-3 rounded-xl bg-slate-800 border border-slate-700 text-center text-slate-500 text-sm ${className}`}
      >
        No moves yet
      </div>
    );
  }

  return (
    <div
      className={`p-3 rounded-xl bg-slate-800 border border-slate-700 max-h-36 overflow-y-auto ${className}`}
    >
      <div className="grid grid-cols-[2rem_1fr_1fr] gap-x-2 gap-y-0.5 font-mono text-sm">
{pairs.map(([white, black], i) => (
  <React.Fragment key={i}>           {/* ← key here */}
    <span className="text-slate-500 text-right">
      {i + 1}.
    </span>
    <span className="text-white">
      {white}
    </span>
    <span className="text-slate-300">
      {black ?? ""}
    </span>
  </React.Fragment>
))}
      </div>
    </div>
  );
}