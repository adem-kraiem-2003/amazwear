import { clamp, loadOrder, nearestIndex, windowIndices } from "./film-math";

export type FrameStoreOptions = {
  concurrency?: number;
  fetchTimeoutMs?: number;
  retryDelayMs?: number;
  firstFrameDeadlineMs?: number;
};

const DEFAULT_OPTIONS: Required<FrameStoreOptions> = {
  concurrency: 6,
  fetchTimeoutMs: 8000,
  retryDelayMs: 800,
  firstFrameDeadlineMs: 12000,
};
const HEAD_FRAMES = 16;
// One frame in ten up front, so any scroll position has a frame close by.
const SPARSE_STRIDE = 10;
// 13 decoded frames at 1280 x 720 is about 48 MB: enough to scrub smoothly, small enough for a phone.
const DECODE_RADIUS = 6;
// The same 13 frames lean towards where the visitor is going: 9 ahead, 3 behind.
const DECODE_LEAD = 3;
// A fling crosses dozens of frames: decoding them all would only be thrown away.
// Four keep up with a fling on a slow phone; three left gaps of up to six frames.
const MAX_DECODES = 4;
const MAX_ATTEMPTS = 2;
// Losing one of the opening frames makes the film unusable: the still takes over.
const FATAL_HEAD = 4;

type Callback = () => void;

/**
 * Downloads the film frames as compressed blobs (a few MB in total) and keeps only the frames
 * around the target position decoded, so memory stays flat however long the film is.
 */
export class FrameStore {
  private readonly blobs: (Blob | undefined)[];
  private readonly attempts: number[];
  private readonly retryAt: number[];
  private readonly failed = new Set<number>();
  private readonly inFlight = new Set<number>();
  private readonly bitmaps = new Map<number, ImageBitmap>();
  private readonly decoding = new Set<number>();
  private readonly priority: number[];
  private readonly controller = new AbortController();
  private readonly timers = new Set<ReturnType<typeof setTimeout>>();
  private readonly options: Required<FrameStoreOptions>;
  private center = 0;
  private direction: 1 | -1 = 1;
  /** Frames travelled while the last decode ran: 0 at rest, several during a fling. */
  private drift = 0;
  private active = true;
  private fullLoad = false;
  private received = false;
  private disposed = false;

  constructor(
    private readonly urls: readonly string[],
    private readonly onChange: Callback,
    private readonly onFatal: Callback,
    options: FrameStoreOptions = {},
  ) {
    this.options = { ...DEFAULT_OPTIONS, ...options };
    this.blobs = new Array(urls.length);
    this.attempts = new Array(urls.length).fill(0);
    this.retryAt = new Array(urls.length).fill(0);
    this.priority = loadOrder(urls.length, HEAD_FRAMES, SPARSE_STRIDE);
  }

  /** Fetches the opening frames and the sparse pass only, so the first visit stays light. */
  start(): void {
    this.later(() => {
      if (!this.received) this.fail();
    }, this.options.firstFrameDeadlineMs);
    this.pump();
  }

  /** Lets the remaining frames download, nearest to the current position first. */
  loadAll(): void {
    if (this.fullLoad) return;
    this.fullLoad = true;
    this.pump();
  }

  setCenter(position: number): void {
    const center = Math.round(position);
    if (center === this.center && (this.bitmaps.size > 0 || this.decoding.size > 0)) return;
    if (center !== this.center) this.direction = center > this.center ? 1 : -1;
    this.center = center;
    this.evictOutsideWindow();
    this.pumpDecodes();
  }

  /** Off screen the decoded frames are released; downloads carry on. */
  setActive(active: boolean): void {
    if (active === this.active) return;
    this.active = active;
    if (active) this.pumpDecodes();
    else this.releaseDecoded();
  }

  bitmap(index: number): ImageBitmap | undefined {
    return this.bitmaps.get(index);
  }

  nearestDecoded(index: number): number {
    return nearestIndex(index, this.urls.length, (candidate) => this.bitmaps.has(candidate));
  }

  dispose(): void {
    this.disposed = true;
    this.controller.abort();
    for (const timer of this.timers) clearTimeout(timer);
    this.timers.clear();
    this.releaseDecoded();
  }

  private later(callback: Callback, delay: number): void {
    const timer = setTimeout(() => {
      this.timers.delete(timer);
      if (!this.disposed) callback();
    }, delay);
    this.timers.add(timer);
  }

  private fail(): void {
    if (!this.disposed) this.onFatal();
  }

  private releaseDecoded(): void {
    for (const bitmap of this.bitmaps.values()) bitmap.close();
    this.bitmaps.clear();
  }

  private isWaiting(index: number): boolean {
    return !this.blobs[index] && !this.inFlight.has(index) && !this.failed.has(index) && this.retryAt[index] === 0;
  }

  private nextToFetch(): number | undefined {
    const fromPriority = this.priority.find((index) => this.isWaiting(index));
    if (fromPriority !== undefined || !this.fullLoad) return fromPriority;
    return windowIndices(this.center, this.urls.length, this.urls.length).find((index) => this.isWaiting(index));
  }

  private pump(): void {
    while (!this.disposed && this.inFlight.size < this.options.concurrency) {
      const index = this.nextToFetch();
      if (index === undefined) return;
      this.fetchFrame(index);
    }
  }

  private fetchFrame(index: number): void {
    this.inFlight.add(index);
    this.attempts[index] += 1;
    // A stalled request must end, or it would hold a connection and the fallback would never trigger.
    const request = new AbortController();
    const abort = () => request.abort();
    this.controller.signal.addEventListener("abort", abort);
    const timeout = setTimeout(abort, this.options.fetchTimeoutMs);

    fetch(this.urls[index], { signal: request.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.blob();
      })
      .then((blob) => {
        if (this.disposed) return;
        this.blobs[index] = blob;
        this.received = true;
        this.pumpDecodes();
      })
      .catch(() => {
        if (!this.disposed) this.retryOrFail(index);
      })
      .finally(() => {
        clearTimeout(timeout);
        this.controller.signal.removeEventListener("abort", abort);
        this.inFlight.delete(index);
        this.pump();
      });
  }

  private retryOrFail(index: number): void {
    if (this.attempts[index] >= MAX_ATTEMPTS) {
      this.failed.add(index);
      if (index < FATAL_HEAD) this.fail();
      return;
    }
    const delay = this.options.retryDelayMs * this.attempts[index];
    this.retryAt[index] = Infinity;
    // The timer itself releases the frame: comparing its firing time with Date.now() can be off by a millisecond.
    this.later(() => {
      this.retryAt[index] = 0;
      this.pump();
    }, delay);
  }

  private isWanted(index: number): boolean {
    const ahead = (index - this.center) * this.direction;
    return ahead <= DECODE_RADIUS + DECODE_LEAD && -ahead <= DECODE_RADIUS - DECODE_LEAD;
  }

  private evictOutsideWindow(): void {
    for (const [index, bitmap] of this.bitmaps) {
      if (!this.isWanted(index)) {
        bitmap.close();
        this.bitmaps.delete(index);
      }
    }
  }

  /** Where the film will be once a decode started now is ready: a frame decoded for the present spot comes too late. */
  private aim(): number {
    const lead = Math.min(this.drift, DECODE_RADIUS + DECODE_LEAD);
    return clamp(this.center + lead * this.direction, 0, this.urls.length - 1);
  }

  /** Nearest to the aim first, a few at a time; frames that left the window before their turn are never decoded. */
  private pumpDecodes(): void {
    if (this.disposed || !this.active) return;
    const aim = this.aim();
    const wanted = windowIndices(this.center, DECODE_RADIUS, this.urls.length, DECODE_LEAD, this.direction);
    const byDistance = [...wanted].sort((a, b) => Math.abs(a - aim) - Math.abs(b - aim));
    for (const index of byDistance) {
      if (this.decoding.size >= MAX_DECODES) return;
      if (this.blobs[index] && !this.bitmaps.has(index) && !this.decoding.has(index)) this.decode(index);
    }
  }

  private decode(index: number): void {
    const blob = this.blobs[index];
    if (!blob) return;
    this.decoding.add(index);
    const startedAt = this.center;
    createImageBitmap(blob)
      .then((bitmap) => {
        if (this.disposed || !this.active || !this.isWanted(index)) {
          bitmap.close();
          return;
        }
        this.bitmaps.set(index, bitmap);
        this.onChange();
      })
      .catch(() => {
        if (this.disposed) return;
        this.blobs[index] = undefined;
        this.retryOrFail(index);
      })
      .finally(() => {
        this.decoding.delete(index);
        this.drift = Math.abs(this.center - startedAt);
        this.pumpDecodes();
      });
  }
}
