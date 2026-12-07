'use client';

import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { useAuth } from '@/contexts/AuthContext';
import { api } from '@/services/api';
import { loginSchema, type LoginFormData } from '@/validations/schemas';
import { Mail, Lock, AlertCircle, Loader2, Eye, EyeOff, ArrowRight, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

function LoginFormContent() {
  const [serverError, setServerError] = useState('');
  const [banReason, setBanReason] = useState('');
  const [reviewMessage, setReviewMessage] = useState('');
  const [reviewStatus, setReviewStatus] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { login } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectUrl = searchParams.get('redirect');

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: yupResolver(loginSchema),
    mode: 'onBlur',
  });

  const emailValue = watch('email');

  const onSubmit = async (data: LoginFormData) => {
    setServerError('');
    setBanReason('');
    setReviewStatus('');
    setLoading(true);
    try {
      const loggedUser = await login(data.email, data.password);
      toast.success(`Bem-vindo(a) de volta, ${loggedUser.name.split(' ')[0]}!`);
      if (redirectUrl) {
        router.push(redirectUrl);
      } else {
        router.push(loggedUser.role === 'admin' ? '/admin' : '/agenda');
      }
    } catch (err: any) {
      const msg = err.message || 'Erro ao fazer login';
      setServerError(msg);
      if (err.code === 'ACCOUNT_BANNED') {
        setBanReason(err.banReason || '');
      } else {
        toast.error(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleReviewRequest = async () => {
    setReviewStatus('');
    try {
      const response = await api.requestBanReview(emailValue || '', reviewMessage);
      setReviewStatus(response.message);
      toast.success('Solicitação de revisão enviada!');
    } catch (err: any) {
      const msg = err.message || 'Não foi possível solicitar revisão.';
      setReviewStatus(msg);
      toast.error(msg);
    }
  };

  return (
    <div className="min-h-[calc(100vh-72px)] bg-background px-4 py-10 sm:py-14">
      <div className="mx-auto w-full max-w-6xl grid lg:grid-cols-2 gap-8 items-center">
        <div className="hidden lg:block px-6">
          <span className="section-eyebrow bg-white text-primary-700 border border-primary-100 mb-6">
            <ShieldCheck className="w-3.5 h-3.5" /> Acesso seguro
          </span>
          <h1 className="font-display text-4xl xl:text-5xl font-semibold text-foreground tracking-tight leading-[1.1] text-balance">
            Bom ter você <span className="text-primary-600">de volta</span>.
          </h1>
          <p className="mt-5 text-lg text-muted-foreground leading-relaxed max-w-lg">
            Acesse sua conta para acompanhar agendamentos, conversar com cuidadores e cuidar de quem você ama com tranquilidade.
          </p>
          <div className="mt-10 space-y-4">
            {[
              'Encontre profissionais verificados perto de você.',
              'Acompanhe sua agenda e conversas em um só lugar.',
              'Seus dados protegidos com cuidado e transparência.',
            ].map((text) => (
              <div key={text} className="flex items-start gap-3 text-[15px] text-muted-foreground">
                <span className="mt-0.5 w-5 h-5 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center shrink-0">
                  <svg viewBox="0 0 20 20" fill="currentColor" className="w-3.5 h-3.5"><path fillRule="evenodd" d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.05-.143z" clipRule="evenodd" /></svg>
                </span>
                <span>{text}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="w-full max-w-[480px] mx-auto lg:mx-0 lg:justify-self-end">
          <div className="text-center lg:text-left mb-8">
            <Link href="/" className="inline-flex items-center gap-2 mb-6 lg:hidden">
              <img src="/logo_cuidadores_transparente.png" alt="CuidarBem" className="w-10 h-10 object-contain" />
              <span className="font-display text-2xl font-semibold text-primary-800">Cuidar<span className="text-primary-600">Bem</span></span>
            </Link>
            <p className="text-sm font-semibold text-primary-700 mb-2 lg:hidden">Acesso à conta</p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-foreground tracking-tight">Entrar</h2>
            <p className="text-muted-foreground mt-2">Use seu e-mail e senha para continuar.</p>
          </div>

          <Card className="border-sand-200 shadow-soft">
            <CardContent className="p-6 sm:p-8">
              {serverError && (
                <Alert variant="destructive" className="mb-6 bg-red-50 text-red-900 border-red-100">
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>Não foi possível entrar</AlertTitle>
                  <AlertDescription>{serverError}</AlertDescription>
                </Alert>
              )}

              {banReason && (
                <Alert className="mb-6 border-amber-200 bg-amber-50 text-amber-900">
                  <AlertCircle className="h-4 w-4 text-amber-700" />
                  <AlertTitle className="font-semibold">Conta bloqueada</AlertTitle>
                  <AlertDescription className="space-y-4">
                    <p className="text-amber-800">Motivo: <span className="font-medium">{banReason}</span></p>
                    <textarea
                      value={reviewMessage}
                      onChange={(e) => setReviewMessage(e.target.value)}
                      className="w-full min-h-[100px] rounded-xl border border-amber-200 bg-white px-3 py-2.5 text-sm text-foreground outline-none focus:ring-4 focus:ring-amber-100"
                      placeholder="Explique por que sua conta deve ser revisada..."
                    />
                    <Button type="button" onClick={handleReviewRequest} className="w-full bg-amber-600 hover:bg-amber-700 text-white">
                      Solicitar revisão
                    </Button>
                    {reviewStatus && <p className="text-xs font-medium text-amber-800">{reviewStatus}</p>}
                  </AlertDescription>
                </Alert>
              )}

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-foreground">E-mail</Label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                    <Input
                      id="email"
                      type="email"
                      autoComplete="email"
                      {...register('email')}
                      className={cn('pl-10 h-12', errors.email && 'border-red-400 focus-visible:ring-red-100')}
                      placeholder="seu@email.com"
                    />
                  </div>
                  {errors.email && <p className="text-xs font-medium text-red-600">{errors.email.message}</p>}
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-3">
                    <Label htmlFor="password" className="text-foreground">Senha</Label>
                    <Link href="/recuperar-senha" className="text-sm font-medium text-primary-700 hover:text-primary-800 hover:underline">
                      Esqueci minha senha
                    </Link>
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                    <Input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      {...register('password')}
                      className={cn('pl-10 pr-11 h-12', errors.password && 'border-red-400 focus-visible:ring-red-100')}
                      placeholder="Digite sua senha"
                    />
                    <button
                      type="button"
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-muted-foreground hover:text-foreground rounded-lg hover:bg-sand-100 transition-colors"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  {errors.password && <p className="text-xs font-medium text-red-600">{errors.password.message}</p>}
                </div>

                <Button type="submit" disabled={loading} className="w-full h-12 text-[15px] font-semibold">
                  {loading ? (
                    <><Loader2 className="h-4 w-4 animate-spin" /> Entrando...</>
                  ) : (
                    <>Entrar <ArrowRight className="w-4 h-4" /></>
                  )}
                </Button>
              </form>

              <p className="mt-7 text-center text-sm text-muted-foreground">
                Ainda não tem conta?{' '}
                <Link href="/registro" className="text-primary-700 font-semibold hover:underline">
                  Criar conta grátis
                </Link>
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-background" />}>
      <LoginFormContent />
    </Suspense>
  );
}
