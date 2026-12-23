import { DESKTOP_MEDIA, FILM, frameUrl, type FilmFormat } from "./film-manifest";

type Props = {
  format: FilmFormat;
  index: number;
  alt: string;
  className?: string;
  eager?: boolean;
};

const BLANK_PIXEL = "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==";

// Both trees are in the DOM: in the hidden one the source swaps the frame for a blank pixel, so it is never downloaded.
const OTHER_TREE: Record<FilmFormat, string> = {
  desktop: `not all and ${DESKTOP_MEDIA}`,
  mobile: DESKTOP_MEDIA,
};

export default function FilmPicture({ format, index, alt, className, eager = false }: Props) {
  const cut = FILM[format];
  return (
    <picture>
      <source media={OTHER_TREE[format]} srcSet={BLANK_PIXEL} />
      <img
        src={frameUrl(format, index)}
        alt={alt}
        width={cut.width}
        height={cut.height}
        className={className}
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : "auto"}
        decoding="async"
      />
    </picture>
  );
}
