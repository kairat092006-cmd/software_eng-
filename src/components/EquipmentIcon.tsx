import { Box, Monitor, Presentation, Projector, type LucideIcon } from 'lucide-react';

const ICONS: Record<string, LucideIcon> = {
  Projector,
  Whiteboard: Presentation,
  Computer: Monitor,
};

type EquipmentIconProps = {
  name: string;
  className?: string;
};

export default function EquipmentIcon({ name, className }: EquipmentIconProps) {
  const Icon = ICONS[name] ?? Box;
  return <Icon className={className} aria-hidden="true" />;
}
