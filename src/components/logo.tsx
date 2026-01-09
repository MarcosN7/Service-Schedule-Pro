import { Bolt } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Logo({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        'flex items-center gap-2 text-lg font-semibold text-primary',
        className
      )}
    >
      <div className="rounded-full bg-primary p-2 text-primary-foreground">
        <Bolt className="h-5 w-5" />
      </div>
      <span className="font-bold">Service Pro</span>
    </div>
  );
}
