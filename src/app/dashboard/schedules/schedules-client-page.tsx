'use client';

import { useState, useMemo, useEffect } from 'react';
import { Calendar } from '@/components/ui/calendar';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { MoreHorizontal, PlusCircle } from 'lucide-react';
import { format, Locale } from 'date-fns';
import { enUS, es, ptBR } from 'date-fns/locale';
import { Appointment, Client, AppointmentStatus } from '@/lib/definitions';
import { ProcessedAppointment } from './page';
import { STATUS_COLORS, APPOINTMENT_STATUS_KEYS } from '@/lib/constants';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { ScheduleForm, ScheduleFormProps } from './schedule-form';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useAuth } from '@/lib/auth';
import {
  collection,
  onSnapshot,
  query,
  where,
  orderBy,
} from 'firebase/firestore';
import { useFirebase } from '@/firebase/provider';
import { Card, CardContent } from '@/components/ui/card';
import { deleteAppointment } from '../actions';
import { useToast } from '@/hooks/use-toast';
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
import { useTranslation } from '@/lib/i18n';

const locales: { [key: string]: Locale } = {
  'en': enUS,
  'es': es,
  'pt-BR': ptBR
};

interface SchedulesClientPageProps {
  initialSchedules: ProcessedAppointment[];
  clients: Client[];
}

export function SchedulesClientPage({
  initialSchedules,
  clients,
}: SchedulesClientPageProps) {
  const { t, language } = useTranslation();
  const { user } = useAuth();
  const { db } = useFirebase();
  const { toast } = useToast();
  const [schedules, setSchedules] = useState(initialSchedules);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedSchedule, setSelectedSchedule] = useState<ProcessedAppointment | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('Todos');

  useEffect(() => {
    if (!user) return;
    const q = query(
      collection(db, 'appointments'),
      where('userId', '==', user.uid),
      orderBy('dateTime', 'desc')
    );
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const updatedSchedules = querySnapshot.docs.map((doc) => {
          const data = doc.data();
          return {
            id: doc.id,
            ...data,
            dateTime: data.dateTime.toDate(),
            createdAt: data.createdAt.toDate(),
            updatedAt: data.updatedAt.toDate(),
          } as ProcessedAppointment;
      });
      setSchedules(updatedSchedules);
    }, (error) => {
        console.error("Error fetching schedules: ", error);
        toast({
            variant: "destructive",
            title: t('schedules.toast.load_error_title'),
            description: t('schedules.toast.load_error_description'),
        });
    });
    return () => unsubscribe();
  }, [user, toast, db, t]);

  const filteredSchedules = useMemo(() => {
    return schedules.filter((schedule) => {
      const matchDate = selectedDate
        ? format(schedule.dateTime, 'yyyy-MM-dd') ===
          format(selectedDate, 'yyyy-MM-dd')
        : true;
      const matchSearch =
        searchTerm === '' ||
        schedule.clientName.toLowerCase().includes(searchTerm.toLowerCase());
      const matchStatus =
        statusFilter === 'Todos' || schedule.status === statusFilter;
      return matchDate && matchSearch && matchStatus;
    });
  }, [schedules, selectedDate, searchTerm, statusFilter]);
  
  const handleDelete = async (id: string) => {
      try {
          await deleteAppointment(id);
          toast({ title: t('schedules.toast.delete_success') });
      } catch (error) {
          toast({ variant: 'destructive', title: t('schedules.toast.delete_error') });
      }
  }
  
  const locale = locales[language] || ptBR;

  return (
    <div className="grid gap-8 md:grid-cols-[280px_1fr]">
      <div>
        <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
          <DialogTrigger asChild>
            <Button className="w-full" onClick={() => setSelectedSchedule(null)}>
              <PlusCircle className="mr-2 h-4 w-4" />
              {t('schedules.new_appointment_button')}
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>
                {selectedSchedule ? t('schedules.edit_appointment_title') : t('schedules.new_appointment_title')}
              </DialogTitle>
            </DialogHeader>
            <ScheduleForm
              clients={clients}
              schedule={selectedSchedule}
              onFinished={() => setIsFormOpen(false)}
            />
          </DialogContent>
        </Dialog>
        <Card className="mt-4">
          <CardContent className="p-0">
            <Calendar
              mode="single"
              selected={selectedDate}
              onSelect={setSelectedDate}
              locale={locale}
              className="p-0"
              classNames={{
                day_selected: "bg-primary text-primary-foreground hover:bg-primary/90",
                day_today: "bg-accent text-accent-foreground"
              }}
              modifiers={{
                withSchedule: schedules.map((s) => s.dateTime),
              }}
              modifiersStyles={{
                withSchedule: {
                  border: '2px solid hsl(var(--primary))',
                  borderRadius: '9999px',
                },
              }}
            />
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-4 sm:flex-row">
          <Input
            placeholder={t('schedules.search_placeholder')}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="flex-1"
          />
          <Select
            value={statusFilter}
            onValueChange={(value) => setStatusFilter(value as AppointmentStatus | 'Todos')}
          >
            <SelectTrigger className="w-full sm:w-[180px]">
              <SelectValue placeholder={t('schedules.status_placeholder')} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Todos">{t('schedules.all_statuses')}</SelectItem>
              {APPOINTMENT_STATUS_KEYS.map((key) => (
                <SelectItem key={key} value={t(`appointment_statuses.${key}`)}>
                  {t(`appointment_statuses.${key}`)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t('schedules.table.client')}</TableHead>
                <TableHead>{t('schedules.table.service')}</TableHead>
                <TableHead>{t('schedules.table.status')}</TableHead>
                <TableHead>{t('schedules.table.time')}</TableHead>
                <TableHead>{t('schedules.table.actions')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredSchedules.length > 0 ? (
                filteredSchedules.map((schedule) => (
                  <TableRow key={schedule.id}>
                    <TableCell>
                      <div className="font-medium">{schedule.clientName}</div>
                      <div className="text-sm text-muted-foreground">
                        {schedule.clientPhone}
                      </div>
                    </TableCell>
                    <TableCell>{schedule.serviceType}</TableCell>
                    <TableCell>
                      <Badge className={cn(STATUS_COLORS[schedule.status as keyof typeof STATUS_COLORS])}>
                        {schedule.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {format(schedule.dateTime, 'HH:mm')}
                    </TableCell>
                    <TableCell>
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
                              setSelectedSchedule(schedule);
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
                                        {t('schedules.delete_confirmation_description')}
                                    </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                    <AlertDialogCancel>{t('common.cancel')}</AlertDialogCancel>
                                    <AlertDialogAction onClick={() => handleDelete(schedule.id)}>{t('common.continue')}</AlertDialogAction>
                                    </AlertDialogFooter>
                                </AlertDialogContent>
                            </AlertDialog>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="h-24 text-center text-muted-foreground"
                  >
                    {t('schedules.no_schedules_found')}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </Card>
      </div>
    </div>
  );
}
