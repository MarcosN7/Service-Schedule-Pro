
'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Client } from '@/lib/definitions';
import { createClient, updateClient } from '../actions';
import { useState } from 'react';
import { useAuth } from '@/lib/auth';

const clientFormSchema = z.object({
  name: z.string().min(2, { message: 'O nome deve ter pelo menos 2 caracteres.' }),
  phone: z.string().min(10, { message: 'Número de telefone inválido.' }),
  address: z.string().min(5, { message: 'Endereço muito curto.' }),
});

type ClientFormValues = z.infer<typeof clientFormSchema>;

interface ClientFormProps {
  client?: (Omit<Client, 'createdAt'> & { createdAt: Date }) | null;
  onFinished: () => void;
}

export function ClientForm({ client, onFinished }: ClientFormProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  const defaultValues: Partial<ClientFormValues> = client
    ? {
        name: client.name,
        phone: client.phone,
        address: client.address,
      }
    : {
        name: '',
        phone: '',
        address: '',
      };

  const form = useForm<ClientFormValues>({
    resolver: zodResolver(clientFormSchema),
    defaultValues,
  });

  async function onSubmit(data: ClientFormValues) {
    if (!user) {
        toast({
            variant: 'destructive',
            title: 'Você não está autenticado.',
        });
        return;
    }
    setLoading(true);
    try {
      if (client) {
        await updateClient(client.id, { ...data, userId: user.uid });
        toast({ title: 'Cliente atualizado com sucesso!' });
      } else {
        await createClient({ ...data, userId: user.uid });
        toast({ title: 'Cliente criado com sucesso!' });
      }
      onFinished();
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Ocorreu um erro',
        description: 'Não foi possível salvar os dados do cliente.',
      });
    } finally {
        setLoading(false);
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nome Completo</FormLabel>
              <FormControl>
                <Input placeholder="Nome do cliente" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="phone"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Telefone / WhatsApp</FormLabel>
              <FormControl>
                <Input placeholder="(99) 99999-9999" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="address"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Endereço</FormLabel>
              <FormControl>
                <Input placeholder="Rua, número, bairro, cidade" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? 'Salvando...' : 'Salvar Cliente'}
        </Button>
      </form>
    </Form>
  );
}
