type Props = {
  className?: string;
};

export default function SoldOutBadge({ className = "" }: Props) {
  return (
    <span className={`cut-edge w-max bg-primary text-on-primary font-label-sm text-label-sm uppercase px-2 py-0.5 ${className}`}>
      Sold out
    </span>
  );
}
