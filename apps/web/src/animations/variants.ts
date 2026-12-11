import type { Variants } from "framer-motion";
import { EASE_EDITORIAL, MOTION_DURATIONS } from "./transitions";

export const fadeUpVariant: Variants = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: MOTION_DURATIONS.sectionReveal,
      ease: EASE_EDITORIAL,
    },
  },
};

export const staggerContainerVariant: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.05,
    },
  },
};

export const cardLiftVariant: Variants = {
  rest: { y: 0 },
  hover: {
    y: -3,
    transition: { duration: MOTION_DURATIONS.cardHover, ease: EASE_EDITORIAL },
  },
};

export const tabContentVariant: Variants = {
  initial: { opacity: 0, y: 10 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.3, ease: EASE_EDITORIAL },
  },
  exit: {
    opacity: 0,
    y: -8,
    transition: { duration: 0.18, ease: EASE_EDITORIAL },
  },
};
