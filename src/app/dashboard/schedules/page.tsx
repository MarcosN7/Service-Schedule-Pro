import { getDocs, collection, query, where, orderBy } from 'firebase/firestore';
import { db, auth } from '@/lib/firebase';
import { Appointment } from '@/lib/definitions';
import { SchedulesClientPage } from './schedules-client-page';

async function getSchedules(userId: string): Promise<Appointment[]> {
  const q = query(
    collection(db, 'appointments'),
    where('userId', '==', userId),
    orderBy('dateTime', 'desc')
  );
  
  try {
    const querySnapshot = await getDocs(q);
    const schedules = querySnapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        // Firestore Timestamps need to be converted to be serializable
        dateTime: data.dateTime.toDate().toISOString(),
        createdAt: data.createdAt.toDate().toISOString(),
        updatedAt: data.updatedAt.toDate().toISOString(),
      };
    });
    return schedules as unknown as Appointment[];
  } catch (error) {
    console.error("Error fetching schedules: ", error);
    return [];
  }
}

async function getClients(userId: string) {
    const q = query(
        collection(db, 'clients'),
        where('userId', '==', userId),
        orderBy('name', 'asc')
    );
    try {
        const querySnapshot = await getDocs(q);
        return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
        console.error("Error fetching clients: ", error);
        return [];
    }
}

export default async function SchedulesPage() {
    const userId = auth.currentUser?.uid;
    if (!userId) {
        return <p>Você precisa estar logado para ver os agendamentos.</p>;
    }

    const schedules = await getSchedules(userId);
    const clients = await getClients(userId);
  
    // Convert dateTime back to Date objects after fetching
    const processedSchedules = schedules.map(s => ({
      ...s,
      dateTime: new Date((s.dateTime as unknown as string)),
    }));

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Agendamentos</h1>
        <p className="text-muted-foreground">
          Gerencie seus serviços e visualize sua agenda.
        </p>
      </div>
      <SchedulesClientPage initialSchedules={processedSchedules} clients={clients as any}/>
    </div>
  );
}
