'use client';

import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from 'recharts';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Appointment } from '@/lib/definitions';

interface SchedulesByDayChartProps {
  schedules: Appointment[];
}

export function SchedulesByDayChart({ schedules }: SchedulesByDayChartProps) {
  const processDataForChart = () => {
    const daysOfWeek = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
    const data = daysOfWeek.map(day => ({ name: day, total: 0 }));

    schedules.forEach(schedule => {
      const dayIndex = new Date(schedule.dateTime.seconds * 1000).getDay();
      data[dayIndex].total += 1;
    });

    return data;
  };

  const chartData = processDataForChart();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Agendamentos da Semana</CardTitle>
        <CardDescription>
          Contagem de serviços agendados para cada dia da semana atual.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {schedules.length > 0 ? (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <XAxis
                dataKey="name"
                stroke="hsl(var(--muted-foreground))"
                fontSize={12}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                stroke="hsl(var(--muted-foreground))"
                fontSize={12}
                tickLine={false}
                axisLine={false}
                allowDecimals={false}
              />
               <Tooltip
                cursor={{ fill: 'hsl(var(--muted))' }}
                contentStyle={{ 
                  backgroundColor: 'hsl(var(--background))', 
                  border: '1px solid hsl(var(--border))',
                  borderRadius: 'var(--radius)'
                }}
              />
              <Bar dataKey="total" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex h-[300px] items-center justify-center">
            <p className="text-muted-foreground">Nenhum agendamento esta semana.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
