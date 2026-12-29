const LONGEST_WAIT_MS = 4000;

/** The old photo stays on top until the new one is ready, then leaves. */
export type PhotoChange = { from: number; to: number; isReady: boolean };

/** The change to make on screen, or null when the photo asked for is the one still visible. */
export function changePhoto(current: PhotoChange | null, shown: number, to: number): PhotoChange | null {
  const from = current && !current.isReady ? current.from : shown;
  return from === to ? null : { from, to, isReady: false };
}

/** Resolves once a photo can be drawn without a gap. A photo that fails or takes too long does not hold the page. */
export async function whenDrawable(image: Pick<HTMLImageElement, "decode"> | null | undefined, longestWait = LONGEST_WAIT_MS): Promise<void> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const tooLong = new Promise<void>((resolve) => {
    timer = setTimeout(resolve, longestWait);
  });
  await Promise.race([image?.decode().catch(() => {}), tooLong]);
  clearTimeout(timer);
}
