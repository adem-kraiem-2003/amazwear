const IMAGEKIT_HOST = "ik.imagekit.io";
const SUPABASE_HOST_SUFFIX = ".supabase.co";
const IMAGE_QUALITY = 80;
const NEXT_IMAGE_QUALITY = 75;

export const IMAGE_WIDTH = {
  thumbnail: 240,
  card: 640,
  gallery: 1200,
} as const;

export type ImageSize = keyof typeof IMAGE_WIDTH;

function hostOf(src: string): string {
  try {
    return new URL(src).hostname;
  } catch {
    return "";
  }
}

export function imageUrl(src: string, size: ImageSize): string {
  const host = hostOf(src);
  if (host === IMAGEKIT_HOST) {
    const separator = src.includes("?") ? "&" : "?";
    return `${src}${separator}tr=w-${IMAGE_WIDTH[size]},q-${IMAGE_QUALITY},f-auto`;
  }
  // Supabase serves the original file, several hundred KB per photo: Next resizes it for the cards.
  if (size === "card" && host.endsWith(SUPABASE_HOST_SUFFIX)) {
    return `/_next/image?url=${encodeURIComponent(src)}&w=${IMAGE_WIDTH.card}&q=${NEXT_IMAGE_QUALITY}`;
  }
  return src;
}
