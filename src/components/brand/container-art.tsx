import Image from "next/image";
import { cn } from "@/lib/utils/cn";

/**
 * Branded shipping containers (client assets, 2026-11-28, `dire-transport-containers/`), cut out on
 * transparent backgrounds and used as large design objects that break the section grid
 * (DESIGN_GUIDELINES §8.5). Decorative by default: the surrounding headline carries the meaning.
 */
const CONTAINERS = {
  "hanging-orange": { src: "/images/brand/container-01-hanging-orange.webp", width: 1421, height: 1593 },
  "ground-orange": { src: "/images/brand/container-02-ground-orange.webp", width: 1528, height: 1259 },
  stack: { src: "/images/brand/container-03-stack.webp", width: 1523, height: 1286 },
  "open-doors": { src: "/images/brand/container-04-open-doors.webp", width: 1502, height: 1368 },
  "hanging-black": { src: "/images/brand/container-05-hanging-black-wide.webp", width: 2135, height: 1472 },
} as const;

export type ContainerName = keyof typeof CONTAINERS;

export function ContainerArt({
  name,
  sizes = "(min-width: 1024px) 40vw, 90vw",
  alt = "",
  priority,
  className,
}: {
  name: ContainerName;
  sizes?: string;
  alt?: string;
  priority?: boolean;
  className?: string;
}) {
  const { src, width, height } = CONTAINERS[name];
  return (
    <Image
      src={src}
      width={width}
      height={height}
      sizes={sizes}
      alt={alt}
      aria-hidden={alt ? undefined : true}
      preload={priority}
      className={cn("h-auto w-full select-none", className)}
    />
  );
}
