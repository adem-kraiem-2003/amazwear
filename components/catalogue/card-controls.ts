// In a file of their own: a server component can't read a constant exported by a "use client" file.

/** Controls laid over a photo: out of sight until the card is pointed at or reached with the keyboard. */
export const CARD_CONTROL_REVEAL =
  "opacity-0 pointer-events-none transition-opacity group-hover:opacity-100 group-hover:pointer-events-auto group-has-focus-visible:opacity-100 group-has-focus-visible:pointer-events-auto";
export const CARD_CONTROL =
  "cut-fill flex items-center justify-center bg-surface text-primary hover:text-on-primary active:scale-[0.96]";
