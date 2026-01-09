'use server';

import { revalidatePath } from 'next/cache';
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp,
} from 'firebase/firestore';
import { db, auth } from '@/lib/firebase';
import { z } from 'zod';
import { ServiceType, AppointmentStatus } from '@/lib/definitions';
import { SERVICE_TYPES, APPOINTMENT_STATUSES } from '@/lib/constants';

const appointmentSchema = z.object({
  clientName: z.string(),
  clientPhone: z.string(),
  clientAddress: z.string(),
  serviceType: z.enum(SERVICE_TYPES),
  status: z.enum(APPOINTMENT_STATUSES),
  notes: z.string().optional(),
  dateTime: z.date(),
  value: z.number().optional(),
});

const clientSchema = z.object({
    name: z.string().min(2, 'Nome muito curto'),
    phone: z.string().min(10, 'Telefone inválido'),
    address: z.string().min(5, 'Endereço muito curto'),
});

const getCurrentUserId = () => {
    // In a real server action context, you'd get the user from the session.
    // Since we're using client-side Firebase Auth, we assume the client ensures this.
    // This is a placeholder for a more secure server-side session check.
    if (!auth.currentUser) throw new Error('Not authenticated');
    return auth.currentUser.uid;
}

export async function createAppointment(data: z.infer<typeof appointmentSchema>) {
  const userId = getCurrentUserId();
  const validatedData = appointmentSchema.safeParse(data);
  if (!validatedData.success) {
    throw new Error('Invalid appointment data');
  }

  await addDoc(collection(db, 'appointments'), {
    ...validatedData.data,
    userId,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  revalidatePath('/dashboard/schedules');
}

export async function updateAppointment(id: string, data: z.infer<typeof appointmentSchema>) {
  const userId = getCurrentUserId();
  const validatedData = appointmentSchema.safeParse(data);
  if (!validatedData.success) {
    throw new Error('Invalid appointment data');
  }

  const appointmentRef = doc(db, 'appointments', id);
  // Add a check to ensure user owns this appointment before updating
  await updateDoc(appointmentRef, {
    ...validatedData.data,
    updatedAt: serverTimestamp(),
  });
  revalidatePath('/dashboard/schedules');
}

export async function deleteAppointment(id: string) {
    const userId = getCurrentUserId();
    const appointmentRef = doc(db, 'appointments', id);
    // Add a check to ensure user owns this appointment before deleting
    await deleteDoc(appointmentRef);
    revalidatePath('/dashboard/schedules');
}

export async function createClient(data: z.infer<typeof clientSchema>) {
    const userId = getCurrentUserId();
    const validatedData = clientSchema.safeParse(data);
    if (!validatedData.success) {
        throw new Error('Invalid client data');
    }

    await addDoc(collection(db, 'clients'), {
        ...validatedData.data,
        userId,
        createdAt: serverTimestamp(),
    });
    revalidatePath('/dashboard/clients');
}

export async function updateClient(id: string, data: z.infer<typeof clientSchema>) {
    const userId = getCurrentUserId();
    const validatedData = clientSchema.safeParse(data);
    if (!validatedData.success) {
        throw new Error('Invalid client data');
    }

    const clientRef = doc(db, 'clients', id);
    await updateDoc(clientRef, {
        ...validatedData.data
    });
    revalidatePath('/dashboard/clients');
}

export async function deleteClient(id: string) {
    const userId = getCurrentUserId();
    const clientRef = doc(db, 'clients', id);
    await deleteDoc(clientRef);
    revalidatePath('/dashboard/clients');
}
