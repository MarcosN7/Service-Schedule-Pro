'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { sendPasswordResetEmail } from 'firebase/auth';
import { ArrowLeft } from 'lucide-react';

import { useFirebase } from '@/firebase/provider';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { useTranslation } from '@/lib/i18n';

export default function ForgotPasswordPage() {
  const { t, getTranslation } = useTranslation();
  const { auth } = useFirebase();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const forgotPasswordSchema = z.object({
    email: z.string().email({ message: t('forgot_password.validation.invalid_email') }),
  });

  type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
  });

  const onSubmit = async (data: ForgotPasswordFormValues) => {
    setLoading(true);
    try {
      await sendPasswordResetEmail(auth, data.email);
      setSubmitted(true);
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: t('forgot_password.toast.error_title'),
        description: t('forgot_password.toast.error_description'),
      });
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{t('forgot_password.submitted.title')}</CardTitle>
          <CardDescription>
            {t('forgot_password.submitted.description')}
          </CardDescription>
        </CardHeader>
        <CardFooter>
          <Link href="/login" passHref className="w-full">
            <Button className="w-full">
              <ArrowLeft className="mr-2 h-4 w-4" />
              {t('forgot_password.submitted.back_to_login')}
            </Button>
          </Link>
        </CardFooter>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('forgot_password.form.title')}</CardTitle>
        <CardDescription>
          {t('forgot_password.form.description')}
        </CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit(onSubmit)}>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">{t('common.email')}</Label>
            <Input
              id="email"
              type="email"
              placeholder="seu@email.com"
              {...register('email')}
              disabled={loading}
            />
            {errors.email && <p className="text-sm text-destructive">{errors.email.message}</p>}
          </div>
        </CardContent>
        <CardFooter className="flex flex-col gap-4">
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? t('common.sending') : t('forgot_password.form.submit_button')}
          </Button>
          <Link href="/login" passHref>
             <Button variant="ghost">
                <ArrowLeft className="mr-2 h-4 w-4" /> {t('forgot_password.form.back_to_login')}
             </Button>
          </Link>
        </CardFooter>
      </form>
    </Card>
  );
}
