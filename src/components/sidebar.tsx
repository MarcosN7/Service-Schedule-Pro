'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { NAV_LINKS } from '@/lib/constants';
import { Logo } from './logo';
import { Button } from './ui/button';
import { useTranslation } from '@/lib/i18n';

export function Sidebar() {
  const pathname = usePathname();
  const { t } = useTranslation();

  return (
    <aside className="hidden w-64 flex-col border-r bg-card lg:flex">
      <div className="flex h-16 items-center border-b px-6">
        <Logo />
      </div>
      <div className="flex-1 overflow-y-auto">
        <nav className="grid items-start p-4 text-sm font-medium">
          {NAV_LINKS.map((link) => (
            <Link key={link.href} href={link.href} passHref>
              <Button
                variant={pathname === link.href ? 'secondary' : 'ghost'}
                className="w-full justify-start"
              >
                <link.icon className="mr-3 h-5 w-5" />
                {t(link.labelKey)}
              </Button>
            </Link>
          ))}
        </nav>
      </div>
    </aside>
  );
}
