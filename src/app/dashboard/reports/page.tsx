import { ReportGenerator } from './report-generator';

export default function ReportsPage() {
  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Relatórios</h1>
        <p className="text-muted-foreground">
          Gere relatórios de serviço para análise e tomada de decisão.
        </p>
      </div>
      <ReportGenerator />
    </div>
  );
}
