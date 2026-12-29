const IMAGEKIT_HOST = "ik.imagekit.io";
const SUPABASE_HOST_SUFFIX = ".supabase.co";
const IMAGE_QUALITY = 80;
const NEXT_IMAGE_QUALITY = 75;

export type ImageSize = "thumbnail" | "card" | "gallery" | "zoom";

export type ImageSource = { src: string; srcSet?: string; sizes?: string };

// Next refuses a width that is not in its deviceSizes or imageSizes lists.
const WIDTHS: Record<ImageSize, readonly number[]> = {
  thumbnail: [256, 384],
  card: [640],
  gallery: [640, 828, 1200, 1920],
  zoom: [1920],
};

// The phone and the desktop gallery are both in the page: one shared value makes them ask for the same file.
// 400px is a phone at full width: the largest ones would otherwise take the photo made for tablets.
const SIZES: Partial<Record<ImageSize, string>> = {
  thumbnail: "112px",
  gallery: "(min-width: 1280px) 570px, (min-width: 1024px) 45vw, (min-width: 768px) 100vw, 400px",
};

function hostOf(src: string): string {
  try {
    return new URL(src).hostname;
  } catch {
    return "";
  }
}

function resizerFor(src: string): ((width: number) => string) | null {
  const host = hostOf(src);
  if (host === IMAGEKIT_HOST) {
    const separator = src.includes("?") ? "&" : "?";
    return (width) => `${src}${separator}tr=w-${width},q-${IMAGE_QUALITY},f-auto`;
  }
  // Supabase serves the original file, several hundred KB per photo: Next resizes it.
  if (host.endsWith(SUPABASE_HOST_SUFFIX)) {
    return (width) => `/_next/image?url=${encodeURIComponent(src)}&w=${width}&q=${NEXT_IMAGE_QUALITY}`;
  }
  return null;
}

/** Starts loading the gallery photo a shopper is about to ask for. */
export function loadPhoto(photo: string | undefined): void {
  if (!photo) return;
  const { src, srcSet = "", sizes = "" } = imageSource(photo, "gallery");
  Object.assign(new Image(), { sizes, srcset: srcSet, src });
}

export function imageSource(src: string, size: ImageSize): ImageSource {
  const resize = resizerFor(src);
  if (!resize) return { src };

  const widths = WIDTHS[size];
  const largest = resize(widths[widths.length - 1]);
  if (widths.length === 1) return { src: largest };

  return { src: largest, srcSet: widths.map((width) => `${resize(width)} ${width}w`).join(", "), sizes: SIZES[size] };
}

/** The card's file of a photo, as a background: already loaded, it fills the frame until the larger one is there. */
export function cardBackdrop(src: string): { backgroundImage: string } {
  return { backgroundImage: `url("${imageSource(src, "card").src}")` };
}
