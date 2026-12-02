import Image from "next/image";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";

type PlaceholderImageProps = {
  /** Image ID from docs/IMAGE_REQUESTS.md, e.g. "IMG-001". */
  id: string;
  /** Final aspect ratio, e.g. "16 / 9", so nothing shifts when the real image arrives (CLS). */
  ratio: string;
  /** Translated alt text, or "" when the final image is decorative. */
  alt: string;
  /** Load eagerly (above-the-fold images such as the hero). */
  priority?: boolean;
  /** Responsive `sizes` hint for the stock photo. */
  sizes?: string;
  /** CSS object-position for narrower crops, e.g. "70% center" keeps an off-center subject in view. */
  position?: string;
} & Omit<ComponentProps<"div">, "children">;

/**
 * Self-hosted image per ID (sources in docs/IMAGE_REQUESTS.md). Delivered images live in
 * public/images/, temporary stock photos in public/placeholders/. When replacing an image,
 * give it a new file name so browser and optimizer caches can't serve the old one.
 */
const IMAGE_SOURCES: Record<string, string> = {
  "IMG-001": "/images/IMG-001.jpg",
  "IMG-002": "/images/IMG-002.jpg",
  "IMG-003": "/images/IMG-003-v2.jpg",
  "IMG-004": "/images/IMG-004.jpg",
  "IMG-005": "/images/IMG-005.jpg",
  "IMG-006": "/images/IMG-006.jpg",
  "IMG-007": "/images/IMG-007.jpg",
  "IMG-008": "/images/IMG-008.jpg",
  "IMG-009": "/placeholders/IMG-009.jpg", // Unsplash stock until the app mockup exists
  "IMG-010": "/images/IMG-010.jpg",
  "IMG-011": "/images/IMG-011.jpg",
  "IMG-013": "/images/IMG-013.jpg",
};

/**
 * Stand-in for an image that hasn't been delivered yet (PROJECT_BRIEF §13.5).
 * Shows a temporary stock photo (or a neutral tint) at the exact final aspect ratio,
 * labelled with its image ID (visible when no photo, else in data-image-id). Contains the string "PLACEHOLDER" on purpose, so the placeholder check catches it.
 */
export function PlaceholderImage({
  id,
  ratio,
  alt,
  priority,
  sizes = "(min-width: 1024px) 50vw, 100vw",
  position,
  className,
  style,
  ...props
}: PlaceholderImageProps) {
  const src = IMAGE_SOURCES[id];
  const hasDummy = Boolean(src);
  return (
    <div
      role={alt ? "img" : undefined}
      aria-label={alt || undefined}
      aria-hidden={alt ? undefined : true}
      data-placeholder="PLACEHOLDER"
      data-image-id={id}
      className={cn(
        "relative flex w-full items-center justify-center overflow-hidden rounded-card bg-tint text-sm font-semibold text-muted",
        className,
      )}
      style={{ aspectRatio: ratio, ...style }}
      {...props}
    >
      {hasDummy ? (
        <Image
          src={src}
          alt=""
          aria-hidden="true"
          fill
          sizes={sizes}
          preload={priority}
          className="object-cover"
          style={position ? { objectPosition: position } : undefined}
        />
      ) : null}
      {hasDummy ? null : <span aria-hidden="true">{id}</span>}
    </div>
  );
}
