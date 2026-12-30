import {
  LayoutDashboard,
  ClipboardList,
  TerminalSquare,
  UserCheck,
  FileText,
  Clock,
  Cpu,
  MemoryStick,
  Gauge,
  HardDrive,
  type LucideIcon,
} from 'lucide-react';
import type { IconName } from '@/types';

const ICON_MAP: Record<IconName, LucideIcon> = {
  'layout-dashboard': LayoutDashboard,
  'clipboard-list': ClipboardList,
  'terminal-square': TerminalSquare,
  'user-check': UserCheck,
  'file-text': FileText,
  clock: Clock,
  cpu: Cpu,
  'memory-stick': MemoryStick,
  gauge: Gauge,
  'hard-drive': HardDrive,
};

export function getIcon(name: IconName): LucideIcon {
  return ICON_MAP[name];
}
