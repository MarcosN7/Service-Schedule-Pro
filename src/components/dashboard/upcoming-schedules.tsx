import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Appointment } from '@/lib/definitions';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface UpcomingSchedulesProps {
  schedules: Appointment[];
}

export function UpcomingSchedules({ schedules }: UpcomingSchedulesProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Próximos Agendamentos</CardTitle>
        <CardDescription>
          Seus próximos 3 compromissos.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {schedules.length > 0 ? (
          <div className="space-y-4">
            {schedules.map((schedule) => (
              <div key={schedule.id} className="flex items-center gap-4">
                <Avatar className="hidden h-10 w-10 sm:flex">
                  <AvatarFallback className="bg-primary text-primary-foreground">
                    {schedule.clientName.charAt(0)}
                  </AvatarFallback>
                </Avatar>
                <div className="grid gap-1">
                  <p className="text-sm font-medium leading-none">{schedule.clientName}</p>
                  <p className="text-sm text-muted-foreground">{schedule.clientAddress}</p>
                </div>
                <div className="ml-auto text-right">
                    <p className="text-sm font-medium">
                        {format(new Date(schedule.dateTime.seconds * 1000), 'HH:mm')}
                    </p>
                     <p className="text-sm text-muted-foreground">
                        {format(new Date(schedule.dateTime.seconds * 1000), 'dd/MM')}
                    </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex h-[150px] items-center justify-center">
            <p className="text-muted-foreground">Nenhum agendamento futuro encontrado.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
