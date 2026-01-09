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
import { useTranslation } from '@/lib/i18n';

interface SchedulesByDayChartProps {
  schedules: Appointment[];
}

export function SchedulesByDayChart({ schedules }: SchedulesByDayChartProps) {
  const { t } = useTranslation();
  
  const processDataForChart = () => {
    const daysOfWeek = [
        t('week_days.sun'),
        t('week_days.mon'),
        t('week_days.tue'),
        t('week_days.wed'),
        t('week_days.thu'),
        t('week_days.fri'),
        t('week_days.sat'),
    ];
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
        <CardTitle>{t('schedules_by_day_chart.title')}</CardTitle>
        <CardDescription>
          {t('schedules_by_day_chart.description')}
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
            <p className="text-muted-foreground">{t('schedules_by_day_chart.no_schedules')}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
