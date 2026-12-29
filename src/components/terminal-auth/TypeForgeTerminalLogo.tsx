"use client";

import { memo, useMemo } from "react";

export type TerminalLogoFontName = "fira" | "geist" | "ibm" | "jetbrains" | "space";
export type TerminalLogoThemeName = "amber" | "cyan" | "matrix" | "rose" | "violet";

const CELL_W = 10;
const CELL_H = 20;

const BLOCK_ART_LINES = [
  "████████╗██╗   ██╗██████╗ ███████╗███████╗ ██████╗ ██████╗  ██████╗ ███████╗",
  "╚══██╔══╝╚██╗ ██╔╝██╔══██╗██╔════╝██╔════╝██╔═══██╗██╔══██╗██╔════╝ ██╔════╝",
  "   ██║    ╚████╔╝ ██████╔╝█████╗  █████╗  ██║   ██║██████╔╝██║  ███╗█████╗  ",
  "   ██║     ╚██╔╝  ██╔═══╝ ██╔══╝  ██╔══╝  ██║   ██║██╔══██╗██║   ██║██╔══╝  ",
  "   ██║      ██║   ██║     ███████╗██║     ╚██████╔╝██║  ██║╚██████╔╝███████╗",
  "   ╚═╝      ╚═╝   ╚═╝     ╚══════╝╚═╝      ╚═════╝ ╚═╝  ╚═╝ ╚═════╝ ╚══════╝",
] as const;

const LOGO_THEMES: Record<TerminalLogoThemeName, { accent: string; rgb: string; soft: string }> = {
  amber: { accent: "#f59e0b", rgb: "245, 158, 11", soft: "#fde68a" },
  cyan: { accent: "#22d3ee", rgb: "34, 211, 238", soft: "#a5f3fc" },
  matrix: { accent: "#4ade80", rgb: "74, 222, 128", soft: "#86efac" },
  rose: { accent: "#fb7185", rgb: "251, 113, 133", soft: "#fecdd3" },
  violet: { accent: "#a855f7", rgb: "168, 85, 247", soft: "#e9d5ff" },
};

function getLogoTheme(theme: TerminalLogoThemeName) {
  return LOGO_THEMES[theme] ?? LOGO_THEMES.matrix;
}

function buildLogoGeometry() {
  const cols = Math.max(...BLOCK_ART_LINES.map((line) => line.length));
  const rows = BLOCK_ART_LINES.length;
  const rects: Array<{ x: number; y: number; w: number; h: number }> = [];
  const strokeSegments: string[] = [];

  for (let r = 0; r < rows; r += 1) {
    const line = BLOCK_ART_LINES[r];
    let runStart = -1;

    for (let c = 0; c <= line.length; c += 1) {
      const ch = line[c];
      if (ch === "█") {
        if (runStart === -1) runStart = c;
      } else if (runStart !== -1) {
        rects.push({
          x: runStart * CELL_W,
          y: r * CELL_H,
          w: (c - runStart) * CELL_W,
          h: CELL_H + 0.15, // tiny vertical overlap avoids 1px subpixel gaps across zoom levels
        });
        runStart = -1;
      }

      if (!ch || ch === " " || ch === "█") continue;

      const x = c * CELL_W;
      const y = r * CELL_H;
      const xL = x + 3.4;
      const xR = x + 6.6;
      const yT = y + 8.4;
      const yB = y + 11.6;
      const xEnd = x + CELL_W;
      const yEnd = y + CELL_H;

      switch (ch) {
        case "═":
          strokeSegments.push(`M${x},${yT} H${xEnd} M${x},${yB} H${xEnd}`);
          break;
        case "║":
          strokeSegments.push(`M${xL},${y} V${yEnd} M${xR},${y} V${yEnd}`);
          break;
        case "╔":
          strokeSegments.push(`M${xL},${yEnd} V${yT} H${xEnd} M${xR},${yEnd} V${yB} H${xEnd}`);
          break;
        case "╗":
          strokeSegments.push(`M${x},${yT} H${xR} V${yEnd} M${x},${yB} H${xL} V${yEnd}`);
          break;
        case "╚":
          strokeSegments.push(`M${xL},${y} V${yB} H${xEnd} M${xR},${y} V${yT} H${xEnd}`);
          break;
        case "╝":
          strokeSegments.push(`M${x},${yB} H${xR} V${y} M${x},${yT} H${xL} V${y}`);
          break;
      }
    }
  }

  return {
    width: cols * CELL_W,
    height: rows * CELL_H,
    rects,
    strokePath: strokeSegments.join(" "),
  };
}

const LOGO_GEOMETRY = buildLogoGeometry();

type TypeForgeTerminalLogoProps = {
  font?: TerminalLogoFontName;
  showTagline?: boolean;
  theme: TerminalLogoThemeName;
};

function TypeForgeTerminalLogo({ showTagline = false, theme }: TypeForgeTerminalLogoProps) {
  const logoTheme = getLogoTheme(theme);

  const glowStyle = useMemo(
    () => ({
      filter: `drop-shadow(0 0 8px rgba(${logoTheme.rgb}, 0.24))`,
    }),
    [logoTheme.rgb],
  );

  return (
    <div className="my-4 w-full max-w-[780px] select-none">
      <svg
        role="img"
        aria-label="TYPEFORGE"
        viewBox={`0 0 ${LOGO_GEOMETRY.width} ${LOGO_GEOMETRY.height}`}
        className="block h-auto w-full overflow-visible"
        style={glowStyle}
      >
        <g fill={logoTheme.accent}>
          {LOGO_GEOMETRY.rects.map((rect, idx) => (
            <rect key={idx} x={rect.x} y={rect.y} width={rect.w} height={rect.h} />
          ))}
        </g>
        <path
          d={LOGO_GEOMETRY.strokePath}
          fill="none"
          stroke={logoTheme.accent}
          strokeWidth="1.2"
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
      </svg>
      {showTagline && (
        <p
          className="mt-4 text-center text-[10px] font-black uppercase tracking-[0.18em] sm:text-xs"
          style={{
            color: logoTheme.soft,
            textShadow: `0 0 12px rgba(${logoTheme.rgb}, 0.28)`,
          }}
        >
          ⚒ TYPEFORGE - FORGE YOUR TYPING SPEED ⚒
        </p>
      )}
    </div>
  );
}

export default memo(TypeForgeTerminalLogo);
