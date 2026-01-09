'use client';
import { getDocs, collection, query, where, orderBy, Timestamp } from 'firebase/firestore';
import { useFirebase } from '@/firebase/provider';
import { Client } from '@/lib/definitions';
import { ClientsClientPage } from './clients-client-page';
import { useAuth } from '@/lib/auth';
import { useState, useEffect } from 'react';
import Loading from '../loading';
import { useTranslation } from '@/lib/i18n';

export type ProcessedClient = Omit<Client, 'createdAt' | 'lastServiceDate'> & {
    createdAt: Date;
    lastServiceDate?: Date;
};

export default function ClientsPage() {
    const { t } = useTranslation();
    const { user } = useAuth();
    const { db } = useFirebase();
    const [clients, setClients] = useState<ProcessedClient[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user) {
            setLoading(false);
            return;
        };

        async function getClients(userId: string): Promise<ProcessedClient[]> {
            const q = query(
                collection(db, 'clients'),
                where('userId', '==', userId),
                orderBy('name', 'asc')
            );

            try {
                const querySnapshot = await getDocs(q);
                const clientsData = querySnapshot.docs.map(doc => {
                    const data = doc.data();
                    
                    const processedData: ProcessedClient = {
                        id: doc.id,
                        userId: data.userId,
                        name: data.name,
                        phone: data.phone,
                        address: data.address,
                        createdAt: (data.createdAt as Timestamp).toDate(),
                    };
                    if (data.lastServiceDate) {
                        processedData.lastServiceDate = (data.lastServiceDate as Timestamp).toDate();
                    }

                    return processedData;
                });
                return clientsData;
            } catch (error) {
                console.error("Error fetching clients: ", error);
                return [];
            }
        }

        getClients(user.uid).then(data => {
            setClients(data);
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
        <h1 className="text-3xl font-bold tracking-tight">{t('clients.title')}</h1>
        <p className="text-muted-foreground">
          {t('clients.description')}
        </p>
      </div>
      <ClientsClientPage initialClients={clients} />
    </div>
  );
}
