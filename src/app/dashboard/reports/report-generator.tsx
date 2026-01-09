'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { CalendarIcon } from 'lucide-react';
import { format, Locale } from 'date-fns';
import { enUS, es, ptBR } from 'date-fns/locale';
import { DateRange } from 'react-day-picker';

import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { generateServiceReport } from '@/ai/flows/generate-service-report';
import { useTranslation } from '@/lib/i18n';

const locales: { [key: string]: Locale } = {
  en: enUS,
  es: es,
  'pt-BR': ptBR,
};

const ReportGenerator = () => {
    const { t, language } = useTranslation();
    const reportSchema = z.object({
        dateRange: z
          .object({
            from: z.date(),
            to: z.date(),
          })
          .refine((data) => data.from && data.to, {
            message: t('reports.generator.validation.select_period'),
          }),
      });

    return <ReportGeneratorComponent reportSchema={reportSchema} language={language} />
}


function ReportGeneratorComponent({reportSchema, language}: {reportSchema: any, language: string}) {
  const { t } = useTranslation();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<string | null>(null);

  type ReportFormValues = z.infer<typeof reportSchema>;

  const form = useForm<ReportFormValues>({
    resolver: zodResolver(reportSchema),
  });

  const onSubmit = async (data: ReportFormValues) => {
    setLoading(true);
    setReport(null);
    try {
      const result = await generateServiceReport({
        startDate: format(data.dateRange.from, 'yyyy-MM-dd'),
        endDate: format(data.dateRange.to, 'yyyy-MM-dd'),
      });
      setReport(result.report);
    } catch (error) {
      toast({
        variant: 'destructive',
        title: t('reports.generator.toast.error_title'),
        description: t('reports.generator.toast.error_description'),
      });
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    const printWindow = window.open('', '', 'height=600,width=800');
    if (printWindow) {
      printWindow.document.write(`<html><head><title>${t('reports.generator.print_title')}</title>`);
      printWindow.document.write('<style>body { font-family: sans-serif; } pre { white-space: pre-wrap; word-wrap: break-word; }</style>');
      printWindow.document.write('</head><body>');
      printWindow.document.write(`<h1>${t('reports.generator.print_title')}</h1>`);
      printWindow.document.write(`<pre>${report}</pre>`);
      printWindow.document.write('</body></html>');
      printWindow.document.close();
      printWindow.print();
    }
  };

  const locale = locales[language] || ptBR;

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('reports.generator.title')}</CardTitle>
        <CardDescription>
          {t('reports.generator.description')}
        </CardDescription>
      </CardHeader>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <CardContent>
          <div className="grid gap-2">
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  id="date"
                  variant={'outline'}
                  className={cn(
                    'w-full justify-start text-left font-normal',
                    !form.watch('dateRange') && 'text-muted-foreground'
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {form.watch('dateRange.from') ? (
                    form.watch('dateRange.to') ? (
                      <>
                        {format(form.watch('dateRange.from'), 'LLL dd, y', {locale})} -{' '}
                        {format(form.watch('dateRange.to'), 'LLL dd, y', {locale})}
                      </>
                    ) : (
                      format(form.watch('dateRange.from'), 'LLL dd, y', {locale})
                    )
                  ) : (
                    <span>{t('reports.generator.select_period')}</span>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  initialFocus
                  mode="range"
                  defaultMonth={form.watch('dateRange.from')}
                  selected={form.watch('dateRange') as DateRange}
                  onSelect={(range) => form.setValue('dateRange', range as any)}
                  numberOfMonths={2}
                  locale={locale}
                />
              </PopoverContent>
            </Popover>
             {form.formState.errors.dateRange && <p className="text-sm text-destructive">{(form.formState.errors.dateRange as any).message}</p>}
          </div>
        </CardContent>
        <CardFooter className="border-t px-6 py-4">
          <Button type="submit" disabled={loading}>
            {loading ? t('reports.generator.generating') : t('reports.generator.generate_button')}
          </Button>
        </CardFooter>
      </form>

      {loading && (
        <div className="flex h-64 items-center justify-center">
            <div className="h-12 w-12 animate-spin rounded-full border-4 border-solid border-primary border-t-transparent"></div>
        </div>
      )}

      {report && (
        <div className="p-6">
          <CardTitle className="mb-4">{t('reports.generator.report_generated_title')}</CardTitle>
          <Card className="bg-muted/50 p-4">
            <pre className="whitespace-pre-wrap text-sm font-sans">{report}</pre>
          </Card>
           <Button onClick={handlePrint} className="mt-4">
            {t('reports.generator.print_button')}
          </Button>
        </div>
      )}
    </Card>
  );
}
export { ReportGenerator };
