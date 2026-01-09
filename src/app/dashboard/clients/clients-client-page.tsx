'use client';

import { useState, useMemo, useEffect } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { MoreHorizontal, PlusCircle, Phone } from 'lucide-react';
import { Client } from '@/lib/definitions';
import { ProcessedClient } from './page';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { ClientForm, ClientFormProps } from './client-form';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/lib/auth';
import { collection, onSnapshot, query, where, orderBy } from 'firebase/firestore';
import { useFirebase } from '@/firebase/provider';
import { Card } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { deleteClient } from '../actions';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import Link from 'next/link';
import { useTranslation } from '@/lib/i18n';

interface ClientsClientPageProps {
  initialClients: ProcessedClient[];
}

export function ClientsClientPage({ initialClients }: ClientsClientPageProps) {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { db } = useFirebase();
  const { toast } = useToast();
  const [clients, setClients] = useState(initialClients);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedClient, setSelectedClient] = useState<ProcessedClient | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (!user) return;
    const q = query(
      collection(db, 'clients'),
      where('userId', '==', user.uid),
      orderBy('name', 'asc')
    );
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const updatedClients = querySnapshot.docs.map((doc) => {
        const data = doc.data();
        const processed: ProcessedClient = {
            id: doc.id,
            ...data,
            createdAt: data.createdAt.toDate(),
        } as ProcessedClient;

        if (data.lastServiceDate) {
            processed.lastServiceDate = data.lastServiceDate.toDate();
        }
        return processed;
      });
      setClients(updatedClients);
    }, (error) => {
        console.error("Error fetching clients: ", error);
        toast({
            variant: "destructive",
            title: t('clients.toast.load_error_title'),
            description: t('clients.toast.load_error_description'),
        });
    });
    return () => unsubscribe();
  }, [user, toast, db, t]);

  const filteredClients = useMemo(() => {
    return clients.filter((client) =>
      client.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [clients, searchTerm]);
  
  const handleDelete = async (id: string) => {
      try {
          await deleteClient(id);
          toast({ title: t('clients.toast.delete_success') });
      } catch (error) {
          toast({ variant: 'destructive', title: t('clients.toast.delete_error') });
      }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:justify-between">
        <Input
          placeholder={t('clients.search_placeholder')}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="max-w-sm"
        />
        <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => setSelectedClient(null)}>
              <PlusCircle className="mr-2 h-4 w-4" />
              {t('clients.new_client_button')}
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>{selectedClient ? t('clients.edit_client_title') : t('clients.new_client_title')}</DialogTitle>
            </DialogHeader>
            <ClientForm client={selectedClient} onFinished={() => setIsFormOpen(false)} />
          </DialogContent>
        </Dialog>
      </div>
      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t('clients.table.name')}</TableHead>
              <TableHead>{t('clients.table.phone')}</TableHead>
              <TableHead>{t('clients.table.address')}</TableHead>
              <TableHead>{t('clients.table.actions')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredClients.length > 0 ? (
              filteredClients.map((client) => (
                <TableRow key={client.id}>
                  <TableCell className="font-medium">{client.name}</TableCell>
                  <TableCell>{client.phone}</TableCell>
                  <TableCell>{client.address}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Link href={`https://wa.me/55${client.phone.replace(/\D/g, '')}`} target="_blank" passHref>
                        <Button variant="outline" size="icon" className="h-8 w-8">
                          <Phone className="h-4 w-4" />
                        </Button>
                      </Link>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0">
                            <span className="sr-only">{t('common.open_menu')}</span>
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>{t('common.actions')}</DropdownMenuLabel>
                          <DropdownMenuItem
                            onClick={() => {
                              setSelectedClient(client);
                              setIsFormOpen(true);
                            }}
                          >
                            {t('common.edit')}
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                           <AlertDialog>
                                <AlertDialogTrigger asChild>
                                    <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                                        {t('common.delete')}
                                    </DropdownMenuItem>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                    <AlertDialogHeader>
                                    <AlertDialogTitle>{t('common.confirmation_title')}</AlertDialogTitle>
                                    <AlertDialogDescription>
                                        {t('clients.delete_confirmation_description')}
                                    </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                    <AlertDialogCancel>{t('common.cancel')}</AlertDialogCancel>
                                    <AlertDialogAction onClick={() => handleDelete(client.id)}>{t('common.continue')}</AlertDialogAction>
                                    </AlertDialogFooter>
                                </AlertDialogContent>
                            </AlertDialog>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={4} className="h-24 text-center">
                  {t('clients.no_clients_found')}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
