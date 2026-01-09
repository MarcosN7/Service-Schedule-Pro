import { getDocs, collection, query, where, orderBy } from 'firebase/firestore';
import { db, auth } from '@/lib/firebase';
import { Client } from '@/lib/definitions';
import { ClientsClientPage } from './clients-client-page';

async function getClients(userId: string): Promise<Client[]> {
  const q = query(
    collection(db, 'clients'),
    where('userId', '==', userId),
    orderBy('name', 'asc')
  );
  
  try {
    const querySnapshot = await getDocs(q);
    const clients = querySnapshot.docs.map(doc => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        createdAt: data.createdAt.toDate().toISOString(),
      };
    });
    return clients as unknown as Client[];
  } catch (error) {
    console.error("Error fetching clients: ", error);
    return [];
  }
}

export default async function ClientsPage() {
    const userId = auth.currentUser?.uid;
    if (!userId) {
        return <p>Você precisa estar logado para ver os clientes.</p>;
    }

    const clients = await getClients(userId);
  
    const processedClients = clients.map(c => ({
      ...c,
      createdAt: new Date((c.createdAt as unknown as string)),
    }));

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Clientes</h1>
        <p className="text-muted-foreground">
          Gerencie sua lista de clientes.
        </p>
      </div>
      <ClientsClientPage initialClients={processedClients} />
    </div>
  );
}
