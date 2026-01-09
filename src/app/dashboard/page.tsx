'use client';

import {
  collection,
  query,
  where,
  getDocs,
  Timestamp,
  orderBy,
  limit,
  getCountFromServer,
} from 'firebase/firestore';
import { useFirebase } from '@/firebase/provider';
import { useAuth } from '@/lib/auth';
import { StatCard } from '@/components/stat-card';
import { Users, Wrench, CheckCircle } from 'lucide-react';
import { Appointment } from '@/lib/definitions';
import { SchedulesByDayChart } from '@/components/dashboard/schedules-by-day-chart';
import { UpcomingSchedules } from '@/components/dashboard/upcoming-schedules';
import { useEffect, useState } from 'react';
import Loading from './loading';
import { useTranslation } from '@/lib/i18n';

interface DashboardData {
  upcomingSchedules: Appointment[];
  completedThisMonthCount: number;
  totalClientsCount: number;
  weekSchedules: Appointment[];
}

export default function DashboardPage() {
    const { t } = useTranslation();
    const { user } = useAuth();
    const { db } = useFirebase();
    const [data, setData] = useState<DashboardData | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user) return;

        async function getDashboardData(userId: string) {
            setLoading(true);
            const now = new Date();
            const startOfToday = new Date(now.setHours(0, 0, 0, 0));
            const endOfToday = new Date(now.setHours(23, 59, 59, 999));
        
            const upcomingQuery = query(
                collection(db, 'appointments'),
                where('userId', '==', userId),
                where('dateTime', '>=', Timestamp.fromDate(startOfToday)),
                orderBy('dateTime', 'asc'),
                limit(3)
            );
        
            const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
            const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
            
            const completedThisMonthQuery = query(
                collection(db, 'appointments'),
                where('userId', '==', userId),
                where('status', '==', 'Concluído'),
                where('dateTime', '>=', Timestamp.fromDate(startOfMonth)),
                where('dateTime', '<=', Timestamp.fromDate(endOfMonth))
            );
            
            const clientsQuery = query(collection(db, 'clients'), where('userId', '==', userId));
            
            const startOfWeek = new Date(startOfToday);
            startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay());
            const endOfWeek = new Date(startOfWeek);
            endOfWeek.setDate(endOfWeek.getDate() + 6);
            endOfWeek.setHours(23, 59, 59, 999);
        
            const weekSchedulesQuery = query(
                collection(db, 'appointments'),
                where('userId', '==', userId),
                where('dateTime', '>=', Timestamp.fromDate(startOfWeek)),
                where('dateTime', '<=', Timestamp.fromDate(endOfWeek))
            );
        
            try {
                const [
                upcomingSnap,
                completedThisMonthSnap,
                clientsSnap,
                weekSchedulesSnap
                ] = await Promise.all([
                    getDocs(upcomingQuery),
                    getCountFromServer(completedThisMonthQuery),
                    getCountFromServer(clientsQuery),
                    getDocs(weekSchedulesQuery)
                ]);
        
                const upcomingSchedules = upcomingSnap.docs.map(doc => ({
                id: doc.id,
                ...doc.data(),
                })) as Appointment[];
        
                const completedThisMonthCount = completedThisMonthSnap.data().count;
                const totalClientsCount = clientsSnap.data().count;
        
                const weekSchedules = weekSchedulesSnap.docs.map(doc => ({
                    id: doc.id,
                    ...doc.data(),
                })) as Appointment[];
        
                setData({ upcomingSchedules, completedThisMonthCount, totalClientsCount, weekSchedules });
            } catch (error) {
                console.error("Error fetching dashboard data: ", error);
                setData({ upcomingSchedules: [], completedThisMonthCount: 0, totalClientsCount: 0, weekSchedules: [] });
            } finally {
                setLoading(false);
            }
        }

        getDashboardData(user.uid);
    }, [user, db]);

    if (loading) {
        return <Loading />;
    }

    if (!data) {
        return null;
    }

    const { upcomingSchedules, completedThisMonthCount, totalClientsCount, weekSchedules } = data;

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">{t('dashboard.title')}</h1>
        <p className="text-muted-foreground">{t('dashboard.description')}</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <StatCard
          title={t('dashboard.stats.upcoming')}
          value={upcomingSchedules.filter(s => new Date(s.dateTime.seconds * 1000).toDateString() === new Date().toDateString()).length}
          icon={Wrench}
          description={t('dashboard.stats.upcoming_desc')}
        />
        <StatCard
          title={t('dashboard.stats.total_clients')}
          value={totalClientsCount}
          icon={Users}
          description={t('dashboard.stats.total_clients_desc')}
        />
        <StatCard
          title={t('dashboard.stats.completed_services')}
          value={completedThisMonthCount}
          icon={CheckCircle}
          description={t('dashboard.stats.completed_services_desc')}
        />
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <UpcomingSchedules schedules={upcomingSchedules} />
        <SchedulesByDayChart schedules={weekSchedules} />
      </div>
    </div>
  );
}
