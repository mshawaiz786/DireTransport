import { cn } from "@/lib/utils/cn";
import { cityPoints, countryShapes, MAP_HEIGHT, MAP_WIDTH } from "./europe-map-data";

type EuropeMapProps = {
  /** ISO alpha-2 codes shown as served (tinted). */
  highlighted?: string[];
  /** Destination codes that get an animated route line from `origin`. */
  routes?: string[];
  origin?: string;
  className?: string;
};

/** Curved line between two points, bending "upward" like a flight path. */
function arc([x1, y1]: [number, number], [x2, y2]: [number, number]) {
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const bend = 0.22;
  return `M${x1} ${y1} Q${mx - dy * bend} ${my + dx * bend * -1} ${x2} ${y2}`;
}

/**
 * Decorative Europe map with route lines (DESIGN_GUIDELINES §10.11).
 * Static inline SVG built from Natural Earth data: no tiles, no requests.
 * aria-hidden: pages must provide the served countries as text next to it.
 * Route lines draw once on load (no loop, so no pause control is needed).
 */
export function EuropeMap({ highlighted = [], routes = [], origin = "DE", className }: EuropeMapProps) {
  const from = cityPoints[origin];
  const highlightSet = new Set(highlighted);

  return (
    <svg
      viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
      aria-hidden="true"
      focusable="false"
      className={cn("h-auto w-full", className)}
    >
      <g strokeLinejoin="round">
        {countryShapes.map((shape, i) => (
          <path
            key={i}
            d={shape.d}
            className={cn(
              "stroke-surface [stroke-width:1]",
              shape.code && highlightSet.has(shape.code) ? "fill-ink/15" : "fill-border/60",
            )}
          />
        ))}
      </g>

      {from ? (
        <g fill="none" strokeLinecap="round">
          {routes.map((code, i) => {
            const to = cityPoints[code];
            if (!to || code === origin) return null;
            return (
              <path
                key={code}
                d={arc(from, to)}
                pathLength={1}
                className="route-line stroke-brand [stroke-width:2]"
                style={{ "--route-index": i } as React.CSSProperties}
              />
            );
          })}
        </g>
      ) : null}

      <g>
        {routes.map((code) => {
          const point = cityPoints[code];
          if (!point || code === origin) return null;
          return (
            <circle
              key={code}
              cx={point[0]}
              cy={point[1]}
              r={5}
              className="fill-brand stroke-surface [stroke-width:2]"
            />
          );
        })}
        {from ? (
          <>
            <circle cx={from[0]} cy={from[1]} r={14} className="fill-brand/25" />
            <circle cx={from[0]} cy={from[1]} r={7} className="fill-brand-strong stroke-surface [stroke-width:2.5]" />
          </>
        ) : null}
      </g>
    </svg>
  );
}
