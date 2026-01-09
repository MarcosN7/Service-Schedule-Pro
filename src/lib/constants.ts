import {
  LayoutDashboard,
  Calendar,
  Users,
  FileText,
  Settings,
} from 'lucide-react';

export const NAV_LINKS = [
  {
    href: '/dashboard',
    label: 'Dashboard',
    icon: LayoutDashboard,
  },
  {
    href: '/dashboard/schedules',
    label: 'Agendamentos',
    icon: Calendar,
  },
  {
    href: '/dashboard/clients',
    label: 'Clientes',
    icon: Users,
  },
  {
    href: '/dashboard/reports',
    label: 'Relatórios',
    icon: FileText,
  },
  // {
  //   href: '/dashboard/settings',
  //   label: 'Configurações',
  //   icon: Settings,
  // },
];

export const SERVICE_TYPES = [
  'Limpeza',
  'Instalação',
  'Reparo',
  'Manutenção Preventiva',
] as const;

export const APPOINTMENT_STATUSES = [
  'Pendente',
  'Confirmado',
  'Concluído',
  'Cancelado',
] as const;

export const STATUS_COLORS: { [key: string]: string } = {
  Pendente: 'bg-yellow-500/80 border-yellow-500/90 text-yellow-950',
  Confirmado: 'bg-blue-500/80 border-blue-500/90 text-blue-950',
  Concluído: 'bg-green-500/80 border-green-500/90 text-green-950',
  Cancelado: 'bg-red-500/80 border-red-500/90 text-red-950',
};
