import {
  LayoutDashboard,
  Calendar,
  Users,
  FileText,
} from 'lucide-react';

export const NAV_LINKS = [
  {
    href: '/dashboard',
    labelKey: 'nav.dashboard',
    icon: LayoutDashboard,
  },
  {
    href: '/dashboard/schedules',
    labelKey: 'nav.schedules',
    icon: Calendar,
  },
  {
    href: '/dashboard/clients',
    labelKey: 'nav.clients',
    icon: Users,
  },
  {
    href: '/dashboard/reports',
    labelKey: 'nav.reports',
    icon: FileText,
  },
];

export const SERVICE_TYPES = [
  'Limpeza',
  'Instalação',
  'Reparo',
  'Manutenção Preventiva',
] as const;

export const SERVICE_TYPE_KEYS = [
    'cleaning', 'installation', 'repair', 'preventive_maintenance'
] as const;

export const APPOINTMENT_STATUSES = [
  'Pendente',
  'Confirmado',
  'Concluído',
  'Cancelado',
] as const;

export const APPOINTMENT_STATUS_KEYS = [
    'pending', 'confirmed', 'completed', 'canceled'
] as const;


export const STATUS_COLORS: { [key: string]: string } = {
  Pendente: 'bg-yellow-500/80 border-yellow-500/90 text-yellow-950',
  Pending: 'bg-yellow-500/80 border-yellow-500/90 text-yellow-950',
  Confirmado: 'bg-blue-500/80 border-blue-500/90 text-blue-950',
  Confirmed: 'bg-blue-500/80 border-blue-500/90 text-blue-950',
  Concluído: 'bg-green-500/80 border-green-500/90 text-green-950',
  Completed: 'bg-green-500/80 border-green-500/90 text-green-950',
  Cancelado: 'bg-red-500/80 border-red-500/90 text-red-950',
  Canceled: 'bg-red-500/80 border-red-500/90 text-red-950',
};
