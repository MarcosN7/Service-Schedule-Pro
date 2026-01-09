'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { Eye, EyeOff } from 'lucide-react';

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

export default function SignupPage() {
  const { t } = useTranslation();
  const router = useRouter();
  const { auth, db } = useFirebase();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const signupSchema = z.object({
    name: z.string().min(2, { message: t('signup.validation.name_length') }),
    email: z.string().email({ message: t('signup.validation.invalid_email') }),
    password: z.string().min(6, { message: t('signup.validation.password_length') }),
  });

  type SignupFormValues = z.infer<typeof signupSchema>;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema),
  });

  const onSubmit = async (data: SignupFormValues) => {
  console.log('🔵 Iniciando cadastro...', data);
  setLoading(true);
  try {
    console.log('🔵 Tentando criar usuário no Firebase Auth...');
    const userCredential = await createUserWithEmailAndPassword(auth, data.email, data.password);
    const user = userCredential.user;
    console.log('✅ Usuário criado com sucesso!', user.uid);

    console.log('🔵 Atualizando perfil...');
    await updateProfile(user, { displayName: data.name });
    console.log('✅ Perfil atualizado!');
    
    console.log('🔵 Salvando no Firestore...');
    await setDoc(doc(db, 'users', user.uid), {
      name: data.name,
      email: data.email,
      createdAt: serverTimestamp(),
      companyName: '',
      phone: '',
    });
    console.log('✅ Firestore atualizado!');

    toast({
      title: t('signup.toast.success_title'),
      description: t('signup.toast.success_description'),
    });
    console.log('🔵 Redirecionando para dashboard...');
    router.push('/dashboard');
  } catch (error: any) {
    console.error('❌ ERRO NO CADASTRO:', error);
    console.error('❌ Código do erro:', error.code);
    console.error('❌ Mensagem:', error.message);
    
    let description = t('signup.toast.error_description_default');
    if (error.code === 'auth/email-already-in-use') {
      description = t('signup.toast.error_email_in_use')
    }
    
    toast({
      variant: 'destructive',
      title: t('signup.toast.error_title'),
      description,
    });
  } finally {
    setLoading(false);
  }
};


  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('signup.title')}</CardTitle>
        <CardDescription>{t('signup.description')}</CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit(onSubmit)}>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">{t('signup.full_name')}</Label>
            <Input id="name" type="text" placeholder={t('signup.full_name_placeholder')} {...register('name')} disabled={loading} />
            {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">{t('common.email')}</Label>
            <Input id="email" type="email" placeholder="seu@email.com" {...register('email')} disabled={loading} />
            {errors.email && <p className="text-sm text-destructive">{errors.email.message}</p>}
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">{t('common.password')}</Label>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder={t('signup.password_placeholder')}
                {...register('password')}
                disabled={loading}
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="absolute right-1 top-1/2 h-7 w-7 -translate-y-1/2 text-muted-foreground"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </Button>
            </div>
            {errors.password && (
              <p className="text-sm text-destructive">{errors.password.message}</p>
            )}
          </div>
        </CardContent>
        <CardFooter className="flex flex-col gap-4">
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? t('signup.creating_account') : t('signup.submit_button')}
          </Button>
          <div className="text-center text-sm text-muted-foreground">
            {t('signup.have_account')}{' '}
            <Link href="/login" className="font-medium text-primary hover:underline">
              {t('signup.login')}
            </Link>
          </div>
        </CardFooter>
      </form>
    </Card>
  );
}
