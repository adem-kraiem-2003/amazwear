import { useEffect, useRef, useState } from "react";
import { changePhoto, whenDrawable, type PhotoChange } from "@/lib/photo-change";

/**
 * Follows the photo asked for by a colour or a thumbnail and says which change to draw over the frame.
 * Each photo in the frame carries its number in `data-photo`.
 */
export function usePhotoChange(index: number) {
  const frame = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(index);
  const [change, setChange] = useState<PhotoChange | null>(null);

  if (shown !== index) {
    setShown(index);
    setChange(changePhoto(change, shown, index));
  }

  useEffect(() => {
    if (!change || change.isReady) return;
    let isCurrent = true;
    const photo = frame.current?.querySelector<HTMLImageElement>(`[data-photo="${change.to}"] img`);
    whenDrawable(photo).then(() => {
      if (isCurrent) setChange({ ...change, isReady: true });
    });
    return () => {
      isCurrent = false;
    };
  }, [change]);

  return {
    frame,
    change,
    endChange: () => setChange(null),
    /** A swipe has already brought the photo on screen: there is nothing left to draw. */
    followSwipe: (next: number) => {
      setShown(next);
      setChange(null);
    },
  };
}
