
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { CalendarIcon } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useToast } from '@/hooks/use-toast';
import {
  Appointment,
  Client,
  ServiceType,
  AppointmentStatus,
} from '@/lib/definitions';
import { SERVICE_TYPES, APPOINTMENT_STATUSES } from '@/lib/constants';
import { createAppointment, updateAppointment } from '../actions';
import { useState } from 'react';
import { useAuth } from '@/lib/auth';

const scheduleFormSchema = z.object({
  clientId: z.string().min(1, 'Selecione um cliente.'),
  serviceType: z.enum(SERVICE_TYPES, {
    required_error: 'Selecione um tipo de serviço.',
  }),
  date: z.date({ required_error: 'A data é obrigatória.' }),
  time: z.string().min(1, 'A hora é obrigatória.'),
  status: z.enum(APPOINTMENT_STATUSES, {
    required_error: 'Selecione um status.',
  }),
  notes: z.string().optional(),
  value: z.coerce.number().optional(),
});

type ScheduleFormValues = z.infer<typeof scheduleFormSchema>;

interface ScheduleFormProps {
  clients: Client[];
  schedule?: (Omit<Appointment, 'dateTime'> & { dateTime: Date }) | null;
  onFinished: () => void;
}

export function ScheduleForm({
  clients,
  schedule,
  onFinished,
}: ScheduleFormProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  const defaultValues: Partial<ScheduleFormValues> = schedule
    ? {
        clientId: clients.find(c => c.name === schedule.clientName)?.id || '',
        serviceType: schedule.serviceType as ServiceType,
        date: schedule.dateTime,
        time: format(schedule.dateTime, 'HH:mm'),
        status: schedule.status as AppointmentStatus,
        notes: schedule.notes || '',
        value: schedule.value || 0,
      }
    : {
        clientId: '',
        date: new Date(),
        status: 'Pendente',
        time: '09:00',
        notes: '',
        value: 0,
      };

  const form = useForm<ScheduleFormValues>({
    resolver: zodResolver(scheduleFormSchema),
    defaultValues,
  });

  const selectedClient = clients.find(c => c.id === form.watch('clientId'));

  async function onSubmit(data: ScheduleFormValues) {
    if (!user) {
      toast({ variant: 'destructive', title: 'Você não está autenticado.' });
      return;
    }

    setLoading(true);
    const client = clients.find((c) => c.id === data.clientId);
    if (!client) {
      toast({ variant: 'destructive', title: 'Cliente não encontrado.' });
      setLoading(false);
      return;
    }

    const [hours, minutes] = data.time.split(':').map(Number);
    const dateTime = new Date(data.date);
    dateTime.setHours(hours, minutes);

    const appointmentData = {
      clientName: client.name,
      clientPhone: client.phone,
      clientAddress: client.address,
      serviceType: data.serviceType,
      status: data.status,
      notes: data.notes,
      dateTime,
      value: data.value,
      userId: user.uid,
    };

    try {
      if (schedule) {
        await updateAppointment(schedule.id, appointmentData);
        toast({ title: 'Agendamento atualizado com sucesso!' });
      } else {
        await createAppointment(appointmentData);
        toast({ title: 'Agendamento criado com sucesso!' });
      }
      onFinished();
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Ocorreu um erro',
        description: 'Não foi possível salvar o agendamento.',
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
          name="clientId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Cliente</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione um cliente" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {clients.map((client) => (
                    <SelectItem key={client.id} value={client.id}>
                      {client.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {selectedClient && <p className="text-sm text-muted-foreground mt-1">{selectedClient.address}</p>}
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid grid-cols-2 gap-4">
            <FormField
            control={form.control}
            name="serviceType"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Tipo de Serviço</FormLabel>
                <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                >
                    <FormControl>
                    <SelectTrigger>
                        <SelectValue placeholder="Selecione o serviço" />
                    </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                    {SERVICE_TYPES.map((type) => (
                        <SelectItem key={type} value={type}>
                        {type}
                        </SelectItem>
                    ))}
                    </SelectContent>
                </Select>
                <FormMessage />
                </FormItem>
            )}
            />
             <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Status</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                        <SelectTrigger>
                            <SelectValue placeholder="Selecione o status" />
                        </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                        {APPOINTMENT_STATUSES.map((status) => (
                            <SelectItem key={status} value={status}>
                            {status}
                            </SelectItem>
                        ))}
                        </SelectContent>
                    </Select>
                    <FormMessage />
                    </FormItem>
                )}
                />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="date"
            render={({ field }) => (
              <FormItem className="flex flex-col">
                <FormLabel>Data</FormLabel>
                <Popover>
                  <PopoverTrigger asChild>
                    <FormControl>
                      <Button
                        variant={'outline'}
                        className={cn(
                          'pl-3 text-left font-normal',
                          !field.value && 'text-muted-foreground'
                        )}
                      >
                        {field.value ? (
                          format(field.value, 'PPP', { locale: ptBR })
                        ) : (
                          <span>Escolha uma data</span>
                        )}
                        <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                      </Button>
                    </FormControl>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={field.value}
                      onSelect={field.onChange}
                      disabled={(date) => date < new Date('1900-01-01')}
                      initialFocus
                      locale={ptBR}
                    />
                  </PopoverContent>
                </Popover>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="time"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Hora</FormLabel>
                <Input type="time" {...field} />
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <FormField
            control={form.control}
            name="value"
            render={({ field }) => (
                <FormItem>
                    <FormLabel>Valor (R$)</FormLabel>
                    <FormControl>
                        <Input type="number" placeholder="0,00" {...field} />
                    </FormControl>
                    <FormMessage />
                </FormItem>
            )}
        />

        <FormField
          control={form.control}
          name="notes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Anotações</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Detalhes sobre o serviço, peças necessárias, etc."
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? 'Salvando...' : 'Salvar Agendamento'}
        </Button>
      </form>
    </Form>
  );
}
