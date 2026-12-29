const GAP_PX = 4;

type Props = {
  count: number;
  index: number;
  className?: string;
};

/** Which photo is on screen: a dark bar that slides along one light bar per photo. */
export default function PhotoPosition({ count, index, className = "" }: Props) {
  return (
    <div aria-hidden="true" className={`flex h-0.5 ${className}`} style={{ gap: GAP_PX }}>
      {Array.from({ length: count }, (_, i) => (
        <span key={i} className="relative flex-1 bg-outline-variant">
          {i === 0 && (
            <span
              className="absolute inset-0 z-10 bg-primary transition-transform duration-move"
              style={{ transform: `translateX(calc(${index * 100}% + ${index * GAP_PX}px))` }}
            />
          )}
        </span>
      ))}
    </div>
  );
}
