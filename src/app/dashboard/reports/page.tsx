'use client';
import { ReportGenerator } from './report-generator';
import { useTranslation } from '@/lib/i18n';

export default function ReportsPage() {
  const { t } = useTranslation();
  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">{t('reports.title')}</h1>
        <p className="text-muted-foreground">
          {t('reports.description')}
        </p>
      </div>
      <ReportGenerator />
    </div>
  );
}
