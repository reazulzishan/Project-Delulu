export const EASE_EDITORIAL = [0.22, 1, 0.36, 1] as const;

export const MOTION_DURATIONS = {
  micro: 0.15,
  button: 0.18,
  cardHover: 0.22,
  sectionReveal: 0.55,
  sequence: 0.72,
} as const;

export const TRANSITION_EDITORIAL = {
  duration: MOTION_DURATIONS.sectionReveal,
  ease: EASE_EDITORIAL,
};

export const TRANSITION_FAST = {
  duration: MOTION_DURATIONS.button,
  ease: EASE_EDITORIAL,
};
