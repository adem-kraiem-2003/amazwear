const DIGITS = [..."0123456789"];

function Digit({ value }: { value: number }) {
  return (
    <span className="h-[1.2em] overflow-clip">
      <span className="flex flex-col transition-transform duration-move" style={{ transform: `translateY(${value * -10}%)` }}>
        {DIGITS.map((digit) => (
          <span key={digit} className="h-[1.2em] text-center">{digit}</span>
        ))}
      </span>
    </span>
  );
}

/** A number whose digits roll to their new value. Screen readers and copied text get the plain number. */
export default function RollingNumber({ children }: { children: string }) {
  const characters = [...children];

  return (
    <span className="inline-flex leading-[1.2]">
      <span className="sr-only">{children}</span>
      <span aria-hidden="true" className="inline-flex select-none">
        {characters.map((character, index) => {
          // Counted from the right: the units stay the units when a digit is added.
          const place = characters.length - index;
          return DIGITS.includes(character) ? <Digit key={place} value={Number(character)} /> : <span key={place}>{character}</span>;
        })}
      </span>
    </span>
  );
}
