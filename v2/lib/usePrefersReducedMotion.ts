"use client";

import { REDUCED_MOTION_QUERY } from "./motionQueries";
import { useMediaQuery } from "./useMediaQuery";

/**
 * True when the visitor asked the OS for less motion. Follows live changes;
 * the server render (and hydration) assume full motion.
 */
export function usePrefersReducedMotion() {
  return useMediaQuery(REDUCED_MOTION_QUERY);
}
