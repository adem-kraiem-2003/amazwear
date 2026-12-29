import {
  ShoppingBag, X, Minus, Plus, ArrowRight, MagnifyingGlass,
  MagnifyingGlassPlus, CaretLeft, CaretRight, Lock, House, Check, Spinner, Play, ShareNetwork,
} from "@phosphor-icons/react";
import type { IconProps } from "@phosphor-icons/react";

const iconMap: Record<string, React.ComponentType<IconProps>> = {
  shopping_bag: ShoppingBag,
  close: X,
  remove: Minus,
  add: Plus,
  arrow_forward: ArrowRight,
  search: MagnifyingGlass,
  zoom_in: MagnifyingGlassPlus,
  chevron_left: CaretLeft,
  chevron_right: CaretRight,
  lock: Lock,
  home: House,
  check: Check,
  progress_activity: Spinner,
  play_arrow: Play,
  share: ShareNetwork,
};

type Props = {
  icon: string;
  className?: string;
  fill?: number;
  size?: number;
};

export default function PhosphorIcon({ icon, className = "", fill = 0, size = 24 }: Props) {
  const Icon = iconMap[icon];
  if (!Icon) return null;
  return <Icon className={className} size={size} weight={fill === 1 ? "fill" : "thin"} />;
}
