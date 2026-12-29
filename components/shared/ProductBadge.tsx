import SoldOutBadge from "./SoldOutBadge";

type Props = {
  soldOut?: boolean;
  isNew?: boolean;
  className?: string;
};

export default function ProductBadge({ soldOut, isNew, className = "" }: Props) {
  // A sold out product is not announced as new.
  if (soldOut) return <SoldOutBadge className={className} />;
  if (!isNew) return null;

  return <span className={`cut-edge w-max bg-primary text-on-primary font-label-sm text-label-sm uppercase px-2 py-0.5 ${className}`}>NEW</span>;
}
