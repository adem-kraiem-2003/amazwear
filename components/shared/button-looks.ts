const BUTTON =
  "cut-fill flex h-12 items-center justify-center gap-2 rounded-DEFAULT border border-primary font-label-sm text-label-sm uppercase tracking-widest transition-[color,scale] active:scale-[0.98] disabled:cursor-not-allowed disabled:border-transparent disabled:bg-surface-container disabled:text-secondary disabled:active:scale-100";

/** The two buttons of the shop. Under a mouse, the slab turns each one into the other. */
export const SOLID_BUTTON = `${BUTTON} bg-primary text-on-primary [--cut-color:var(--color-surface)] hover:text-primary`;
export const OUTLINE_BUTTON = `${BUTTON} text-primary hover:text-on-primary data-filled:text-on-primary`;
