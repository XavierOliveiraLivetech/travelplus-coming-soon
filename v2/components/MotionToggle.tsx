"use client";

import { FaPause, FaPlay } from "react-icons/fa6";
import { cx } from "@/lib/cx";
import styles from "./MotionToggle.module.css";

/**
 * Small, quiet pause / play button for looping decorative animations
 * (WCAG 2.2.2 Pause, Stop, Hide). Only render it when the animation can
 * actually run — not for prefers-reduced-motion, where nothing moves.
 *
 * Icon only: its accessible name is "Pausar / Retomar" + `label`, its
 * tooltip a short "Pausar / Retomar animação".
 */
export function MotionToggle({
  paused,
  onToggle,
  label,
  className,
}: {
  paused: boolean;
  onToggle: () => void;
  /** What is animated, e.g. "a demonstração da plataforma". */
  label: string;
  className?: string;
}) {
  return (
    <button
      type="button"
      className={cx(styles.button, styles.badge, className)}
      aria-pressed={paused}
      aria-label={`${paused ? "Retomar" : "Pausar"} ${label}`}
      title={paused ? "Retomar animação" : "Pausar animação"}
      onClick={onToggle}
    >
      {paused ? <FaPlay aria-hidden /> : <FaPause aria-hidden />}
    </button>
  );
}
