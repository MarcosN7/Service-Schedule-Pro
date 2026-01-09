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
import { format, Locale } from 'date-fns';
import { enUS, es, ptBR } from 'date-fns/locale';
import { useToast } from '@/hooks/use-toast';
import {
  Appointment,
  Client,
  ServiceType,
  AppointmentStatus,
} from '@/lib/definitions';
import { ProcessedAppointment } from './page';
import { SERVICE_TYPES, APPOINTMENT_STATUSES, SERVICE_TYPE_KEYS, APPOINTMENT_STATUS_KEYS } from '@/lib/constants';
import { createAppointment, updateAppointment } from '../actions';
import { useState } from 'react';
import { useAuth } from '@/lib/auth';
import { useTranslation } from '@/lib/i18n';


const locales: { [key: string]: Locale } = {
    'en': enUS,
    'es': es,
    'pt-BR': ptBR
};

const ScheduleForm = ({
  clients,
  schedule,
  onFinished,
}: ScheduleFormProps) => {
    const { t, language } = useTranslation();
    const scheduleFormSchema = z.object({
        clientId: z.string().min(1, t('schedule_form.validation.select_client')),
        serviceType: z.enum(SERVICE_TYPES, {
          required_error: t('schedule_form.validation.select_service_type'),
        }),
        date: z.date({ required_error: t('schedule_form.validation.date_required') }),
        time: z.string().min(1, t('schedule_form.validation.time_required')),
        status: z.enum(APPOINTMENT_STATUSES, {
          required_error: t('schedule_form.validation.select_status'),
        }),
        notes: z.string().optional(),
        value: z.coerce.number().optional(),
      });

    return <ScheduleFormComponent clients={clients} schedule={schedule} onFinished={onFinished} scheduleFormSchema={scheduleFormSchema} language={language}/>
}


export interface ScheduleFormProps {
  clients: Client[];
  schedule?: ProcessedAppointment | null;
  onFinished: () => void;
}
interface ScheduleFormComponentProps extends ScheduleFormProps {
    scheduleFormSchema: any;
    language: string;
}

function ScheduleFormComponent({
  clients,
  schedule,
  onFinished,
  scheduleFormSchema,
  language
}: ScheduleFormComponentProps) {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  type ScheduleFormValues = z.infer<typeof scheduleFormSchema>;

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
      toast({ variant: 'destructive', title: t('schedule_form.toast.not_authenticated') });
      return;
    }

    setLoading(true);
    const client = clients.find((c) => c.id === data.clientId);
    if (!client) {
      toast({ variant: 'destructive', title: t('schedule_form.toast.client_not_found') });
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
      value: data.value,
      dateTime,
      userId: user.uid,
    };

    try {
      if (schedule) {
        await updateAppointment(schedule.id, appointmentData);
        toast({ title: t('schedule_form.toast.update_success') });
      } else {
        await createAppointment(appointmentData);
        toast({ title: t('schedule_form.toast.create_success') });
      }
      onFinished();
    } catch (error) {
      toast({
        variant: 'destructive',
        title: t('schedule_form.toast.error_title'),
        description: t('schedule_form.toast.error_description'),
      });
    } finally {
        setLoading(false);
    }
  }
  
  const locale = locales[language] || ptBR;

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="clientId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>{t('schedule_form.client_label')}</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder={t('schedule_form.client_placeholder')} />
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
                <FormLabel>{t('schedule_form.service_type_label')}</FormLabel>
                <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                >
                    <FormControl>
                    <SelectTrigger>
                        <SelectValue placeholder={t('schedule_form.service_type_placeholder')} />
                    </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                    {SERVICE_TYPE_KEYS.map((key) => (
                        <SelectItem key={key} value={t(`service_types.${key}`)}>
                            {t(`service_types.${key}`)}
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
                    <FormLabel>{t('schedule_form.status_label')}</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                        <SelectTrigger>
                            <SelectValue placeholder={t('schedule_form.status_placeholder')} />
                        </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                        {APPOINTMENT_STATUS_KEYS.map((key) => (
                            <SelectItem key={key} value={t(`appointment_statuses.${key}`)}>
                            {t(`appointment_statuses.${key}`)}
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
                <FormLabel>{t('schedule_form.date_label')}</FormLabel>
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
                          format(field.value, 'PPP', { locale })
                        ) : (
                          <span>{t('schedule_form.date_placeholder')}</span>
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
                      locale={locale}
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
                <FormLabel>{t('schedule_form.time_label')}</FormLabel>
                <Input type="time" {...field} value={field.value ?? ''}/>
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
                    <FormLabel>{t('schedule_form.value_label')}</FormLabel>
                    <FormControl>
                        <Input type="number" placeholder="0,00" {...field} value={field.value ?? ''}/>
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
              <FormLabel>{t('schedule_form.notes_label')}</FormLabel>
              <FormControl>
                <Textarea
                  placeholder={t('schedule_form.notes_placeholder')}
                  {...field}
                  value={field.value ?? ''}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? t('common.saving') : t('schedule_form.submit_button')}
        </Button>
      </form>
    </Form>
  );
}

export { ScheduleForm };
