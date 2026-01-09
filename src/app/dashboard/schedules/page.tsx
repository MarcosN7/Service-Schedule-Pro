'use client';
import { getDocs, collection, query, where, orderBy, Timestamp } from 'firebase/firestore';
import { useFirebase } from '@/firebase/provider';
import { Appointment, Client } from '@/lib/definitions';
import { SchedulesClientPage } from './schedules-client-page';
import { useAuth } from '@/lib/auth';
import { useState, useEffect } from 'react';
import Loading from '../loading';
import { useTranslation } from '@/lib/i18n';

export type ProcessedAppointment = Omit<Appointment, 'dateTime' | 'createdAt' | 'updatedAt'> & {
    dateTime: Date;
    createdAt: Date;
    updatedAt: Date;
};

export default function SchedulesPage() {
    const { t } = useTranslation();
    const { user } = useAuth();
    const { db } = useFirebase();
    const [schedules, setSchedules] = useState<ProcessedAppointment[]>([]);
    const [clients, setClients] = useState<Client[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user) {
            setLoading(false);
            return;
        }

        async function getSchedules(userId: string): Promise<ProcessedAppointment[]> {
            const q = query(
                collection(db, 'appointments'),
                where('userId', '==', userId),
                orderBy('dateTime', 'desc')
            );
            
            try {
                const querySnapshot = await getDocs(q);
                return querySnapshot.docs.map(doc => {
                    const data = doc.data();
                    return {
                        id: doc.id,
                        ...data,
                        dateTime: (data.dateTime as Timestamp).toDate(),
                        createdAt: (data.createdAt as Timestamp).toDate(),
                        updatedAt: (data.updatedAt as Timestamp).toDate(),
                    } as ProcessedAppointment;
                });
            } catch (error) {
                console.error("Error fetching schedules: ", error);
                return [];
            }
        }

        async function getClients(userId: string): Promise<Client[]> {
            const q = query(
                collection(db, 'clients'),
                where('userId', '==', userId),
                orderBy('name', 'asc')
            );
            try {
                const querySnapshot = await getDocs(q);
                return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Client));
            } catch (error) {
                console.error("Error fetching clients: ", error);
                return [];
            }
        }

        Promise.all([getSchedules(user.uid), getClients(user.uid)]).then(([schedulesData, clientsData]) => {
            setSchedules(schedulesData);
            setClients(clientsData);
            setLoading(false);
        });

    }, [user, db]);

    if (loading) {
        return <Loading />;
    }

    if (!user) {
        return <p>{t('common.unauthenticated')}</p>;
    }

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">{t('schedules.title')}</h1>
        <p className="text-muted-foreground">
          {t('schedules.description')}
        </p>
      </div>
      <SchedulesClientPage initialSchedules={schedules} clients={clients}/>
    </div>
  );
}
