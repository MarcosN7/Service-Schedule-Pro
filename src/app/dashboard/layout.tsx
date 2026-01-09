'use client';
import { ProtectedRoute } from "@/lib/auth";
import { Sidebar } from "@/components/sidebar";
import { UserButton } from "@/components/user-button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Menu } from "lucide-react";
import { Logo } from "@/components/logo";
import Link from "next/link";
import { NAV_LINKS } from "@/lib/constants";
import { useTranslation } from "@/lib/i18n";


export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { t } = useTranslation();

  return (
    <ProtectedRoute>
      <div className="flex min-h-screen w-full">
        <Sidebar />
        <div className="flex flex-1 flex-col">
          <header className="sticky top-0 z-10 flex h-16 items-center gap-4 border-b bg-background/80 px-4 backdrop-blur-sm md:px-6">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" size="icon" className="shrink-0 lg:hidden">
                  <Menu className="h-5 w-5" />
                  <span className="sr-only">{t('dashboard.layout.toggle_nav')}</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="flex flex-col p-0">
                <SheetHeader className="flex h-16 flex-row items-center justify-between border-b px-6">
                  <Logo />
                  <SheetTitle className="sr-only">{t('dashboard.layout.nav_menu')}</SheetTitle>
                  <SheetDescription className="sr-only">{t('dashboard.layout.main_nav')}</SheetDescription>
                </SheetHeader>
                <nav className="grid gap-2 p-4 text-lg font-medium">
                  {NAV_LINKS.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      className="flex items-center gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary"
                    >
                      <link.icon className="h-5 w-5" />
                      {t(link.labelKey)}
                    </Link>
                  ))}
                </nav>
              </SheetContent>
            </Sheet>
            <div className="flex w-full items-center justify-end">
              <UserButton />
            </div>
          </header>
          <main className="flex-1 bg-background p-4 md:p-6 lg:p-8">
            {children}
          </main>
        </div>
      </div>
    </ProtectedRoute>
  );
}
