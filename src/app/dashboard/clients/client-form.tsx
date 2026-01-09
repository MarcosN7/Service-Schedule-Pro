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
import { ProcessedClient } from './page';
import { createClient, updateClient } from '../actions';
import { useState } from 'react';
import { useAuth } from '@/lib/auth';
import { useTranslation } from '@/lib/i18n';

const ClientForm = ({ client, onFinished }: ClientFormProps) => {
  const { t } = useTranslation();

  const clientFormSchema = z.object({
    name: z.string().min(2, { message: t('client_form.validation.name_length') }),
    phone: z.string().min(10, { message: t('client_form.validation.invalid_phone') }),
    address: z.string().min(5, { message: t('client_form.validation.address_length') }),
  });
  
  return <ClientFormComponent client={client} onFinished={onFinished} clientFormSchema={clientFormSchema} />
}


export interface ClientFormProps {
  client?: ProcessedClient | null;
  onFinished: () => void;
}

interface ClientFormComponentProps extends ClientFormProps {
    clientFormSchema: any;
}


function ClientFormComponent({ client, onFinished, clientFormSchema }: ClientFormComponentProps) {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  type ClientFormValues = z.infer<typeof clientFormSchema>;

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
            title: t('client_form.toast.not_authenticated'),
        });
        return;
    }
    setLoading(true);
    try {
      if (client) {
        await updateClient(client.id, { ...data, userId: user.uid });
        toast({ title: t('client_form.toast.update_success') });
      } else {
        await createClient({ ...data, userId: user.uid });
        toast({ title: t('client_form.toast.create_success') });
      }
      onFinished();
    } catch (error) {
      toast({
        variant: 'destructive',
        title: t('client_form.toast.error_title'),
        description: t('client_form.toast.error_description'),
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
              <FormLabel>{t('client_form.name_label')}</FormLabel>
              <FormControl>
                <Input placeholder={t('client_form.name_placeholder')} {...field} value={field.value ?? ''}/>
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
              <FormLabel>{t('client_form.phone_label')}</FormLabel>
              <FormControl>
                <Input placeholder="(99) 99999-9999" {...field} value={field.value ?? ''}/>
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
              <FormLabel>{t('client_form.address_label')}</FormLabel>
              <FormControl>
                <Input placeholder={t('client_form.address_placeholder')} {...field} value={field.value ?? ''}/>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? t('common.saving') : t('client_form.submit_button')}
        </Button>
      </form>
    </Form>
  );
}

export { ClientForm };
