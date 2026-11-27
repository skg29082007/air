import {
  LayoutDashboard,
  MessageSquare,
  Calendar,
  Home,
  Navigation,
  Leaf,
  Users,
  Settings,
  LucideIcon,
} from 'lucide-react';

export interface NavItemConfig {
  to: string;
  label: string;
  icon: LucideIcon;
}

export const PRIMARY_NAV_ITEMS: NavItemConfig[] = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/assistant', label: 'AI Assistant', icon: MessageSquare },
  { to: '/routine', label: 'Daily Routine', icon: Calendar },
  { to: '/indoor', label: 'Indoor Air', icon: Home },
  { to: '/travel', label: 'Travel Advisor', icon: Navigation },
  { to: '/sustainable', label: 'Sustainable Living', icon: Leaf },
  { to: '/community', label: 'Community Reports', icon: Users },
  { to: '/settings', label: 'Settings', icon: Settings },
];
