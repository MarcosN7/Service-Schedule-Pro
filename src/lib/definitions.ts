import type { Timestamp } from 'firebase/firestore';

export type UserProfile = {
  id: string;
  name: string;
  companyName: string;
  phone: string;
  email: string;
};

export type AppointmentStatus = 'Pendente' | 'Confirmado' | 'Concluído' | 'Cancelado';
export type ServiceType = 'Limpeza' | 'Instalação' | 'Reparo' | 'Manutenção Preventiva';

export interface Appointment {
  id: string;
  userId: string;
  clientName: string;
  clientPhone: string;
  clientAddress: string;
  dateTime: Timestamp;
  serviceType: ServiceType;
  status: AppointmentStatus;
  notes?: string;
  value?: number;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface Client {
  id: string;
  userId: string;
  name: string;
  phone: string;
  address: string;
  lastServiceDate?: Timestamp;
  createdAt: Timestamp;
}
