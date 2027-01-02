export type FilmTimeline = {
  /** Section progress at which the first frame starts moving. */
  hold: number;
  /** Section progress at which the last frame is reached. */
  filmEnd: number;
};

export type Rect = { x: number; y: number; width: number; height: number };

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** For what comes in with the scroll: fast at first, then slower, until it lands. */
export function braked(share: number): number {
  return 1 - (1 - clamp(share, 0, 1)) ** 3;
}

export function sectionProgress(scrolled: number, travel: number): number {
  if (travel <= 0) return 0;
  return clamp(scrolled / travel, 0, 1);
}

export function filmPosition(progress: number, timeline: FilmTimeline, frameCount: number): number {
  const span = timeline.filmEnd - timeline.hold;
  const ratio = span > 0 ? clamp((progress - timeline.hold) / span, 0, 1) : 0;
  return ratio * Math.max(frameCount - 1, 0);
}

export function progressAtTime(seconds: number, duration: number, timeline: FilmTimeline): number {
  const ratio = duration > 0 ? clamp(seconds / duration, 0, 1) : 0;
  return timeline.hold + ratio * (timeline.filmEnd - timeline.hold);
}

/** Fade-in start, fully visible, fade-out start, gone: the input range of an opacity transform. */
export function cueRange(
  start: number,
  end: number,
  duration: number,
  timeline: FilmTimeline,
  fadeSeconds: number,
): [number, number, number, number] {
  const fade = Math.min(fadeSeconds, (end - start) / 2);
  return [
    progressAtTime(start, duration, timeline),
    progressAtTime(start + fade, duration, timeline),
    progressAtTime(end - fade, duration, timeline),
    progressAtTime(end, duration, timeline),
  ];
}

/** First frames, then a sparse pass over the whole film so any scroll position has a frame close by. */
export function loadOrder(frameCount: number, head: number, stride: number): number[] {
  const order: number[] = [];
  const seen = new Set<number>();
  const push = (index: number) => {
    if (index >= 0 && index < frameCount && !seen.has(index)) {
      seen.add(index);
      order.push(index);
    }
  };
  for (let index = 0; index < Math.min(head, frameCount); index += 1) push(index);
  for (let index = 0; index < frameCount; index += Math.max(stride, 1)) push(index);
  push(frameCount - 1);
  return order;
}

/**
 * Indices around `center`, nearest first. `lead` moves that many frames of the window from behind to ahead,
 * `direction` (1 or -1) says which side is ahead and wins the ties.
 */
export function windowIndices(center: number, radius: number, frameCount: number, lead = 0, direction = 1): number[] {
  const middle = clamp(Math.round(center), 0, Math.max(frameCount - 1, 0));
  const indices: number[] = [];
  if (frameCount <= 0) return indices;
  indices.push(middle);
  const push = (index: number) => {
    if (index >= 0 && index < frameCount) indices.push(index);
  };
  for (let distance = 1; distance <= radius + lead; distance += 1) {
    push(middle + distance * direction);
    if (distance <= radius - lead) push(middle - distance * direction);
  }
  return indices;
}

export function nearestIndex(target: number, frameCount: number, isAvailable: (index: number) => boolean): number {
  const middle = clamp(Math.round(target), 0, frameCount - 1);
  for (let distance = 0; distance < frameCount; distance += 1) {
    if (middle - distance >= 0 && isAvailable(middle - distance)) return middle - distance;
    if (middle + distance < frameCount && isAvailable(middle + distance)) return middle + distance;
  }
  return -1;
}

/** Same placement as CSS object-fit: cover, centred. */
export function coverRect(sourceWidth: number, sourceHeight: number, width: number, height: number): Rect {
  const scale = Math.max(width / sourceWidth, height / sourceHeight);
  const drawWidth = sourceWidth * scale;
  const drawHeight = sourceHeight * scale;
  return { x: (width - drawWidth) / 2, y: (height - drawHeight) / 2, width: drawWidth, height: drawHeight };
}

/** Canvas pixels per CSS pixel: the screen's density, capped where a covering frame has no more detail to give. */
export function canvasRatio(
  screenRatio: number,
  frame: { width: number; height: number },
  stage: { width: number; height: number },
): number {
  const coverScale = Math.max(stage.width / frame.width, stage.height / frame.height);
  const usefulRatio = coverScale > 0 ? Math.max(1, 1 / coverScale) : 1;
  return Math.min(screenRatio, usefulRatio);
}

/** Frame-rate independent easing towards the scroll target; snaps once the gap is invisible. */
export function approach(current: number, target: number, elapsedMs: number, timeConstantMs: number): number {
  const step = 1 - Math.exp(-Math.max(elapsedMs, 0) / timeConstantMs);
  const next = current + (target - current) * step;
  return Math.abs(target - next) < 0.01 ? target : next;
}

/**
 * Clip polygon of a wipe whose edge leans like the R foot and the Y blade (36 degrees from vertical).
 * `amount` 0 hides everything, 1 shows everything; `slant` is the edge's horizontal run as a share of the width.
 */
export function slantedWipe(amount: number, slant: number): string {
  const lead = clamp(amount, 0, 1) * (100 + slant * 100);
  const top = lead.toFixed(2);
  const bottom = (lead - slant * 100).toFixed(2);
  return `polygon(0% 0%, ${top}% 0%, ${bottom}% 100%, 0% 100%)`;
}

/** The same wipe over the whole screen, whose shape is not known here: `--lean` is the run of the edge over its height. */
export function screenWipe(amount: number): string {
  const top = `(100% + var(--lean)) * ${clamp(amount, 0, 1).toFixed(4)}`;
  return `polygon(0% 0%, calc(${top}) 0%, calc(${top} - var(--lean)) 100%, 0% 100%)`;
}

/** The other half of screenWipe: the edge goes on, and takes away what it had uncovered. */
export function screenErase(amount: number): string {
  const right = "100% + var(--lean)";
  const top = `(${right}) * ${clamp(amount, 0, 1).toFixed(4)}`;
  return `polygon(calc(${top}) 0%, calc(${right}) 0%, calc(${right}) 100%, calc(${top} - var(--lean)) 100%)`;
}

/** A caption through its range: uncovered by the edge, whole, then taken away by it. */
export function cueWipe(progress: number, [from, shown, leaving, gone]: readonly [number, number, number, number]): string {
  if (progress < leaving) return screenWipe(braked((progress - from) / (shown - from)));
  return screenErase((progress - leaving) / (gone - leaving));
}
