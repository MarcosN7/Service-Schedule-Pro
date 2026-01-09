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
import { Button } from '@/components/ui/button';
import { MoreHorizontal, PlusCircle } from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Appointment, Client, AppointmentStatus } from '@/lib/definitions';
import { STATUS_COLORS } from '@/lib/constants';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { ScheduleForm } from './schedule-form';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { APPOINTMENT_STATUSES } from '@/lib/constants';
import { useAuth } from '@/lib/auth';
import {
  collection,
  onSnapshot,
  query,
  where,
  orderBy,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';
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

interface SchedulesClientPageProps {
  initialSchedules: (Omit<Appointment, 'dateTime'> & { dateTime: Date })[];
  clients: Client[];
}

export function SchedulesClientPage({
  initialSchedules,
  clients,
}: SchedulesClientPageProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [schedules, setSchedules] = useState(initialSchedules);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedSchedule, setSelectedSchedule] = useState<
    (Omit<Appointment, 'dateTime'> & { dateTime: Date }) | null
  >(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<AppointmentStatus | 'Todos'>(
    'Todos'
  );

  useEffect(() => {
    if (!user) return;
    const q = query(
      collection(db, 'appointments'),
      where('userId', '==', user.uid),
      orderBy('dateTime', 'desc')
    );
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const updatedSchedules = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
        dateTime: doc.data().dateTime.toDate(),
      })) as (Omit<Appointment, 'dateTime'> & { dateTime: Date })[];
      setSchedules(updatedSchedules);
    }, (error) => {
        console.error("Error fetching schedules: ", error);
        toast({
            variant: "destructive",
            title: "Erro ao carregar agendamentos",
            description: "Você não tem permissão para visualizar estes dados.",
        });
    });
    return () => unsubscribe();
  }, [user, toast]);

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
          toast({ title: 'Agendamento deletado com sucesso!' });
      } catch (error) {
          toast({ variant: 'destructive', title: 'Erro ao deletar agendamento.' });
      }
  }

  return (
    <div className="grid gap-8 md:grid-cols-[280px_1fr]">
      <div>
        <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
          <DialogTrigger asChild>
            <Button className="w-full" onClick={() => setSelectedSchedule(null)}>
              <PlusCircle className="mr-2 h-4 w-4" />
              Novo Agendamento
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>
                {selectedSchedule ? 'Editar Agendamento' : 'Novo Agendamento'}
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
              locale={ptBR}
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
            placeholder="Buscar por cliente..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="flex-1"
          />
          <Select
            value={statusFilter}
            onValueChange={(value) => setStatusFilter(value as AppointmentStatus | 'Todos')}
          >
            <SelectTrigger className="w-full sm:w-[180px]">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Todos">Todos Status</SelectItem>
              {APPOINTMENT_STATUSES.map((status) => (
                <SelectItem key={status} value={status}>
                  {status}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Cliente</TableHead>
                <TableHead>Serviço</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Horário</TableHead>
                <TableHead>Ações</TableHead>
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
                      <Badge className={cn(STATUS_COLORS[schedule.status])}>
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
                            <span className="sr-only">Abrir menu</span>
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>Ações</DropdownMenuLabel>
                          <DropdownMenuItem
                            onClick={() => {
                              setSelectedSchedule(schedule);
                              setIsFormOpen(true);
                            }}
                          >
                            Editar
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                           <AlertDialog>
                                <AlertDialogTrigger asChild>
                                    <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                                        Deletar
                                    </DropdownMenuItem>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                    <AlertDialogHeader>
                                    <AlertDialogTitle>Você tem certeza?</AlertDialogTitle>
                                    <AlertDialogDescription>
                                        Essa ação não pode ser desfeita. Isso irá deletar permanentemente o agendamento.
                                    </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter>
                                    <AlertDialogCancel>Cancelar</AlertDialogCancel>
                                    <AlertDialogAction onClick={() => handleDelete(schedule.id)}>Continuar</AlertDialogAction>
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
                    Nenhum agendamento encontrado para a data ou filtros
                    selecionados.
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
