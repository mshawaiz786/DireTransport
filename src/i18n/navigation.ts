import { createNavigation } from "next-intl/navigation";
import { routing } from "./routing";

/**
 * Locale-aware navigation. Always import Link / redirect / useRouter from here,
 * never from "next/link" or "next/navigation", so URLs keep their language prefix.
 */
export const { Link, redirect, usePathname, useRouter, getPathname } = createNavigation(routing);
