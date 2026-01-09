
'use server';

import { revalidatePath } from 'next/cache';
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp,
  getFirestore,
} from 'firebase/firestore';
import { z } from 'zod';
import { ServiceType, AppointmentStatus } from '@/lib/definitions';
import { SERVICE_TYPES, APPOINTMENT_STATUSES } from '@/lib/constants';
import { getApp, getApps, initializeApp } from 'firebase/app';

// This is a temporary workaround to get a Firestore instance on the server.
// In a real app, you'd use the Admin SDK for server-side operations.
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

const app = !getApps().length ? initializeApp(firebaseConfig, "server") : getApp("server");
const db = getFirestore(app);


const appointmentSchema = z.object({
  clientName: z.string(),
  clientPhone: z.string(),
  clientAddress: z.string(),
  serviceType: z.enum(SERVICE_TYPES),
  status: z.enum(APPOINTMENT_STATUSES),
  notes: z.string().optional(),
  dateTime: z.date(),
  value: z.number().optional(),
  userId: z.string(), // Added userId to schema
});

const clientSchema = z.object({
    name: z.string().min(2, 'Nome muito curto'),
    phone: z.string().min(10, 'Telefone inválido'),
    address: z.string().min(5, 'Endereço muito curto'),
    userId: z.string(), // Added userId to schema
});


export async function createAppointment(data: z.infer<typeof appointmentSchema>) {
  const validatedData = appointmentSchema.safeParse(data);
  if (!validatedData.success) {
    throw new Error('Invalid appointment data');
  }

  await addDoc(collection(db, 'appointments'), {
    ...validatedData.data,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  revalidatePath('/dashboard/schedules');
}

export async function updateAppointment(id: string, data: Partial<z.infer<typeof appointmentSchema>>) {
  const appointmentRef = doc(db, 'appointments', id);
  // In a real app, you would add a check here to ensure the user owns this appointment.
  await updateDoc(appointmentRef, {
    ...data,
    updatedAt: serverTimestamp(),
  });
  revalidatePath('/dashboard/schedules');
}

export async function deleteAppointment(id: string) {
    const appointmentRef = doc(db, 'appointments', id);
    // In a real app, you would add a check here to ensure the user owns this appointment.
    await deleteDoc(appointmentRef);
    revalidatePath('/dashboard/schedules');
}

export async function createClient(data: z.infer<typeof clientSchema>) {
    const validatedData = clientSchema.safeParse(data);
    if (!validatedData.success) {
        throw new Error('Invalid client data');
    }

    await addDoc(collection(db, 'clients'), {
        ...validatedData.data,
        createdAt: serverTimestamp(),
    });
    revalidatePath('/dashboard/clients');
}

export async function updateClient(id: string, data: Partial<z.infer<typeof clientSchema>>) {
    const clientRef = doc(db, 'clients', id);
    // In a real app, you would add a check here to ensure the user owns this appointment.
    await updateDoc(clientRef, {
        ...data
    });
    revalidatePath('/dashboard/clients');
}

export async function deleteClient(id: string) {
    const clientRef = doc(db, 'clients', id);
    // In a real app, you would add a check here to ensure the user owns this appointment.
    await deleteDoc(clientRef);
    revalidatePath('/dashboard/clients');
}
