import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

/**
 * Country flag (DESIGN_GUIDELINES §7.3). Inline SVG, bundled with the app (no third-party request,
 * no emoji: Windows shows emoji flags as letters). Drawn on a 3:2 tile at 30 × 20; flags with
 * a coat of arms use a simplified emblem, which is standard at icon size.
 * Decorative: the country name always sits next to it, so it is aria-hidden.
 */

type Shape = () => ReactNode;

const H = (a: string, b: string, c: string): Shape =>
  function HorizontalTricolor() {
    return (
      <>
        <rect width="30" height="20" fill={b} />
        <rect width="30" height="6.67" fill={a} />
        <rect y="13.33" width="30" height="6.67" fill={c} />
      </>
    );
  };

const V = (a: string, b: string, c: string): Shape =>
  function VerticalTricolor() {
    return (
      <>
        <rect width="30" height="20" fill={b} />
        <rect width="10" height="20" fill={a} />
        <rect x="20" width="10" height="20" fill={c} />
      </>
    );
  };

const Nordic = (field: string, cross: string, inner?: string): Shape =>
  function NordicCross() {
    return (
      <>
        <rect width="30" height="20" fill={field} />
        <rect x="8" width="5" height="20" fill={cross} />
        <rect y="7.5" width="30" height="5" fill={cross} />
        {inner ? (
          <>
            <rect x="9.25" width="2.5" height="20" fill={inner} />
            <rect y="8.75" width="30" height="2.5" fill={inner} />
          </>
        ) : null}
      </>
    );
  };

/** Small shield used for simplified coats of arms. */
const shield = (x: number, y: number, w: number, fill: string, stroke = "#fff") => (
  <path
    d={`M${x} ${y}h${w}v${w * 0.75}c0 ${w * 0.55}-${w / 2} ${w * 0.75}-${w / 2} ${w * 0.75}s-${w / 2}-${w * 0.2}-${w / 2}-${w * 0.75}z`}
    fill={fill}
    stroke={stroke}
    strokeWidth="0.6"
  />
);

const FLAGS: Record<string, Shape> = {
  AT: H("#c8102e", "#ffffff", "#c8102e"),
  BE: V("#1a1a1a", "#fdda24", "#ef3340"),
  BG: H("#ffffff", "#00966e", "#d62612"),
  DE: H("#1a1a1a", "#dd0000", "#ffce00"),
  EE: H("#0072ce", "#1a1a1a", "#ffffff"),
  FR: V("#002395", "#ffffff", "#ed2939"),
  HU: H("#ce2939", "#ffffff", "#477050"),
  IE: V("#169b62", "#ffffff", "#ff883e"),
  IT: V("#009246", "#ffffff", "#ce2b37"),
  LT: H("#fdb913", "#006a44", "#c1272d"),
  LU: H("#ed2939", "#ffffff", "#00a1de"),
  NL: H("#ae1c28", "#ffffff", "#21468b"),
  RO: V("#002b7f", "#fcd116", "#ce1126"),
  DK: Nordic("#c8102e", "#ffffff"),
  FI: Nordic("#ffffff", "#002f6c"),
  SE: Nordic("#006aa7", "#fecc02"),
  NO: Nordic("#ba0c2f", "#ffffff", "#00205b"),
  PL: () => (
    <>
      <rect width="30" height="20" fill="#ffffff" />
      <rect y="10" width="30" height="10" fill="#dc143c" />
    </>
  ),
  LV: () => (
    <>
      <rect width="30" height="20" fill="#9e3039" />
      <rect y="8" width="30" height="4" fill="#ffffff" />
    </>
  ),
  CZ: () => (
    <>
      <rect width="30" height="20" fill="#ffffff" />
      <rect y="10" width="30" height="10" fill="#d7141a" />
      <path d="M0 0l15 10L0 20z" fill="#11457e" />
    </>
  ),
  GR: () => (
    <>
      <rect width="30" height="20" fill="#0d5eaf" />
      {[1, 3, 5, 7].map((i) => (
        <rect key={i} y={(i * 20) / 9} width="30" height={20 / 9} fill="#ffffff" />
      ))}
      <rect width="11.11" height="11.11" fill="#0d5eaf" />
      <rect x="4.44" width="2.22" height="11.11" fill="#ffffff" />
      <rect y="4.44" width="11.11" height="2.22" fill="#ffffff" />
    </>
  ),
  PT: () => (
    <>
      <rect width="30" height="20" fill="#da291c" />
      <rect width="12" height="20" fill="#046a38" />
      <circle cx="12" cy="10" r="4" fill="#ffe900" stroke="#1a1a1a" strokeWidth="0.3" />
      {shield(10.4, 7.8, 3.2, "#da291c", "#ffffff")}
    </>
  ),
  ES: () => (
    <>
      <rect width="30" height="20" fill="#aa151b" />
      <rect y="5" width="30" height="10" fill="#f1bf00" />
      {shield(7, 7, 4, "#aa151b", "#f1bf00")}
    </>
  ),
  HR: () => (
    <>
      <rect width="30" height="20" fill="#ffffff" />
      <rect width="30" height="6.67" fill="#ff0000" />
      <rect y="13.33" width="30" height="6.67" fill="#171796" />
      <rect x="12.5" y="5.5" width="5" height="6" fill="#ffffff" stroke="#171796" strokeWidth="0.3" />
      {[0, 1, 2].map((r) =>
        [0, 1, 2, 3].map((c) =>
          (r + c) % 2 === 0 ? (
            <rect key={`${r}${c}`} x={12.5 + c * 1.25} y={5.5 + r * 2} width="1.25" height="2" fill="#ff0000" />
          ) : null,
        ),
      )}
    </>
  ),
  SI: () => (
    <>
      <rect width="30" height="20" fill="#ffffff" />
      <rect y="6.67" width="30" height="6.67" fill="#0000ff" />
      <rect y="13.33" width="30" height="6.67" fill="#ff0000" />
      {shield(6, 3.5, 4, "#0000ff", "#ff0000")}
    </>
  ),
  SK: () => (
    <>
      <rect width="30" height="20" fill="#ffffff" />
      <rect y="6.67" width="30" height="6.67" fill="#0b4ea2" />
      <rect y="13.33" width="30" height="6.67" fill="#ee1c25" />
      {shield(6.5, 4, 5, "#ee1c25", "#ffffff")}
      <rect x="8.65" y="5" width="0.7" height="4.5" fill="#ffffff" />
      <rect x="7.6" y="6.2" width="2.8" height="0.6" fill="#ffffff" />
    </>
  ),
  MT: () => (
    <>
      <rect width="30" height="20" fill="#cf142b" />
      <rect width="15" height="20" fill="#ffffff" />
      <path d="M3 2.5h1.5V4H6v1.5H4.5V7H3V5.5H1.5V4H3z" fill="#9aa0a6" stroke="#cf142b" strokeWidth="0.25" />
    </>
  ),
  CY: () => (
    <>
      <rect width="30" height="20" fill="#ffffff" />
      <path
        d="M8 8.5c2-1.5 6-2 9.5-2.2 2 0 4 .2 5-.6-.4 1.6-2.3 2.6-4.2 3.2-2 .8-3.8 1.3-6 1.1-1.7-.1-3.3-.6-4.3-1.5z"
        fill="#d57800"
      />
      <path
        d="M10 14c2 1.2 4 1.6 5 1.6s3-.4 5-1.6"
        fill="none"
        stroke="#4e5b31"
        strokeWidth="0.9"
        strokeLinecap="round"
      />
    </>
  ),
  CH: () => (
    <>
      <rect width="30" height="20" fill="#da291c" />
      <rect x="13.5" y="5" width="3" height="10" fill="#ffffff" />
      <rect x="10" y="8.5" width="10" height="3" fill="#ffffff" />
    </>
  ),
  GB: () => (
    <>
      <rect width="30" height="20" fill="#012169" />
      <path d="M0 0l30 20M30 0L0 20" stroke="#ffffff" strokeWidth="4" />
      <path d="M0 0l30 20M30 0L0 20" stroke="#c8102e" strokeWidth="1.5" />
      <path d="M15 0v20M0 10h30" stroke="#ffffff" strokeWidth="6" />
      <path d="M15 0v20M0 10h30" stroke="#c8102e" strokeWidth="3.5" />
    </>
  ),
};

export function Flag({ code, className }: { code: string; className?: string }) {
  const Shape = FLAGS[code.toUpperCase()];
  return (
    <svg
      viewBox="0 0 30 20"
      aria-hidden="true"
      focusable="false"
      className={cn("inline-block h-[1em] w-auto shrink-0 rounded-[3px] ring-1 ring-black/10", className)}
    >
      {Shape ? <Shape /> : <rect width="30" height="20" fill="var(--color-surface-muted)" />}
    </svg>
  );
}
