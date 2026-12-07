'use client';

import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { useAuth } from '@/contexts/AuthContext';
import { registerSchema, type RegisterFormData } from '@/validations/schemas';
import { maskPhone } from '@/utils/masks';
import {
  User, Mail, Lock, Phone, AlertCircle, Users,
  Stethoscope, Loader2, Shield, ArrowRight, Eye, EyeOff, HeartHandshake
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Checkbox } from '@/components/ui/checkbox';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

function RegisterForm() {
  const searchParams = useSearchParams();
  const defaultRole = searchParams.get('role') || 'client';
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register: authRegister } = useAuth();
  const router = useRouter();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: yupResolver(registerSchema) as any,
    mode: 'onBlur',
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
      phone: '',
      role: defaultRole,
      acceptedTerms: false,
    },
  });

  const role = watch('role');
  const acceptedTerms = watch('acceptedTerms');

  const onSubmit = async (data: RegisterFormData) => {
    setServerError('');
    setLoading(true);
    try {
      await authRegister({
        name: data.name,
        email: data.email,
        password: data.password,
        role: data.role,
        phone: data.phone || '',
      });
      toast.success('Conta criada com sucesso! Bem-vindo(a).');
      if (data.role === 'caregiver') {
        router.push('/perfil/cuidador');
      } else {
        router.push('/cuidadores');
      }
    } catch (err: any) {
      setServerError(err.message || 'Erro ao cadastrar');
      toast.error(err.message || 'Erro ao criar conta');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-[560px]">
      <div className="text-center lg:text-left mb-8">
        <Link href="/" className="inline-flex items-center gap-2 mb-6 lg:hidden">
          <img src="/logo_cuidadores_transparente.png" alt="CuidarBem" className="w-10 h-10 object-contain" />
          <span className="font-display text-2xl font-semibold text-primary-800">Cuidar<span className="text-primary-600">Bem</span></span>
        </Link>
        <p className="text-sm font-semibold text-primary-700 mb-2">Crie sua conta</p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-foreground tracking-tight">Comece com cuidado</h1>
        <p className="text-muted-foreground mt-2">Leva poucos minutos para encontrar ou oferecer apoio de qualidade.</p>
      </div>

      <Card className="border-sand-200 shadow-soft">
        <CardContent className="p-6 sm:p-8">
          {serverError && (
            <Alert variant="destructive" className="mb-6 bg-red-50 text-red-900 border-red-100">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Não foi possível criar a conta</AlertTitle>
              <AlertDescription>{serverError}</AlertDescription>
            </Alert>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="space-y-3">
              <Label className="text-foreground">Como você quer usar o CuidarBem?</Label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setValue('role', 'client', { shouldValidate: true })}
                  className={cn(
                    'flex items-start gap-3 p-4 rounded-2xl border text-left transition-all',
                    role === 'client'
                      ? 'border-primary-300 bg-primary-50/70 ring-2 ring-primary-100'
                      : 'border-sand-200 bg-white hover:border-primary-200 hover:bg-sand-50'
                  )}
                >
                  <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center shrink-0', role === 'client' ? 'bg-primary-600 text-white' : 'bg-sand-100 text-muted-foreground')}>
                    <Users className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="block text-sm font-semibold text-foreground">Busco um cuidador</span>
                    <span className="block text-xs text-muted-foreground mt-0.5 leading-relaxed">Para mim ou para alguém da família</span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setValue('role', 'caregiver', { shouldValidate: true })}
                  className={cn(
                    'flex items-start gap-3 p-4 rounded-2xl border text-left transition-all',
                    role === 'caregiver'
                      ? 'border-primary-300 bg-primary-50/70 ring-2 ring-primary-100'
                      : 'border-sand-200 bg-white hover:border-primary-200 hover:bg-sand-50'
                  )}
                >
                  <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center shrink-0', role === 'caregiver' ? 'bg-primary-600 text-white' : 'bg-sand-100 text-muted-foreground')}>
                    <Stethoscope className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="block text-sm font-semibold text-foreground">Sou cuidador(a)</span>
                    <span className="block text-xs text-muted-foreground mt-0.5 leading-relaxed">Quero oferecer meus serviços</span>
                  </div>
                </button>
              </div>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Nome completo</Label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                  <Input id="name" autoComplete="name" {...register('name')} className={cn('pl-10 h-12', errors.name && 'border-red-400 focus-visible:ring-red-100')} placeholder="Como você gostaria de ser chamado(a)?" />
                </div>
                {errors.name && <p className="text-xs font-medium text-red-600">{errors.name.message}</p>}
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="email">E-mail</Label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                    <Input id="email" type="email" autoComplete="email" {...register('email')} className={cn('pl-10 h-12', errors.email && 'border-red-400 focus-visible:ring-red-100')} placeholder="seu@email.com" />
                  </div>
                  {errors.email && <p className="text-xs font-medium text-red-600">{errors.email.message}</p>}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone">Telefone</Label>
                  <div className="relative">
                    <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                    <Input
                      id="phone"
                      type="tel"
                      autoComplete="tel"
                      {...register('phone', {
                        onChange: (e) => {
                          const masked = maskPhone(e.target.value);
                          setValue('phone', masked, { shouldValidate: true });
                        },
                      })}
                      className={cn('pl-10 h-12', errors.phone && 'border-red-400 focus-visible:ring-red-100')}
                      placeholder="(11) 99999-0000"
                    />
                  </div>
                  {errors.phone && <p className="text-xs font-medium text-red-600">{errors.phone.message}</p>}
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="password">Senha</Label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                    <Input id="password" type={showPassword ? 'text' : 'password'} autoComplete="new-password" {...register('password')} className={cn('pl-10 pr-11 h-12', errors.password && 'border-red-400 focus-visible:ring-red-100')} placeholder="Crie uma senha" />
                    <button type="button" className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-muted-foreground hover:text-foreground rounded-lg hover:bg-sand-100" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}>
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  {errors.password && <p className="text-xs font-medium text-red-600">{errors.password.message}</p>}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">Confirmar senha</Label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                    <Input id="confirmPassword" type={showPassword ? 'text' : 'password'} autoComplete="new-password" {...register('confirmPassword')} className={cn('pl-10 h-12', errors.confirmPassword && 'border-red-400 focus-visible:ring-red-100')} placeholder="Repita a senha" />
                  </div>
                  {errors.confirmPassword && <p className="text-xs font-medium text-red-600">{errors.confirmPassword.message}</p>}
                </div>
              </div>
            </div>

            <div className="space-y-4 pt-1">
              <div className="flex items-start gap-3 rounded-2xl border border-sand-200 bg-sand-50/70 p-4">
                <Checkbox
                  id="terms"
                  checked={acceptedTerms}
                  onCheckedChange={(checked) => setValue('acceptedTerms', checked as boolean, { shouldValidate: true })}
                  className="mt-0.5"
                />
                <div className="space-y-2">
                  <label htmlFor="terms" className="text-sm text-muted-foreground leading-relaxed cursor-pointer">
                    Li e aceito os{' '}
                    <Link href="/termos" target="_blank" className="text-primary-700 font-semibold hover:underline">Termos de Uso</Link>
                    {' '}e a{' '}
                    <Link href="/privacidade" target="_blank" className="text-primary-700 font-semibold hover:underline">Política de Privacidade</Link>.
                  </label>
                  {errors.acceptedTerms && <p className="text-xs font-medium text-red-600">{errors.acceptedTerms.message}</p>}
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Shield className="w-3.5 h-3.5 text-primary-600" />
                    <span>Seus dados são tratados com segurança e conforme a LGPD.</span>
                  </div>
                </div>
              </div>

              <Button type="submit" disabled={loading} className="w-full h-12 text-[15px] font-semibold">
                {loading ? (
                  <><Loader2 className="h-4 w-4 animate-spin" /> Criando sua conta...</>
                ) : (
                  <>Criar minha conta <ArrowRight className="w-4 h-4" /></>
                )}
              </Button>
            </div>
          </form>

          <p className="mt-7 text-center text-sm text-muted-foreground">
            Já tem uma conta?{' '}
            <Link href="/login" className="text-primary-700 font-semibold hover:underline">Entrar</Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <div className="min-h-[calc(100vh-72px)] bg-background px-4 py-10 sm:py-14">
      <div className="mx-auto w-full max-w-6xl grid lg:grid-cols-2 gap-10 items-start">
        <div className="hidden lg:block px-6 pt-8 sticky top-28">
          <span className="section-eyebrow bg-white text-primary-700 border border-primary-100 mb-6">
            <HeartHandshake className="w-3.5 h-3.5" /> Comunidade de cuidado
          </span>
          <h2 className="font-display text-4xl xl:text-5xl font-semibold text-foreground tracking-tight leading-[1.1] text-balance">
            Cuidado de confiança começa por uma <span className="text-primary-600">boa conexão</span>.
          </h2>
          <p className="mt-5 text-lg text-muted-foreground leading-relaxed max-w-lg">
            Seja para encontrar apoio para quem você ama ou para oferecer seu trabalho como cuidador, o CuidarBem foi feito para aproximar pessoas com respeito e segurança.
          </p>
          <div className="mt-10 grid gap-4 max-w-md">
            {[
              { title: 'Para famílias', desc: 'Encontre profissionais com transparência e avaliações reais.' },
              { title: 'Para cuidadores', desc: 'Mostre seu trabalho e receba oportunidades com mais visibilidade.' },
            ].map((item) => (
              <div key={item.title} className="bg-white/70 border border-sand-200 rounded-2xl p-5">
                <p className="font-semibold text-foreground">{item.title}</p>
                <p className="text-sm text-muted-foreground mt-1 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="flex justify-center lg:justify-end">
          <Suspense
            fallback={
              <div className="flex flex-col items-center justify-center gap-4 py-24">
                <Loader2 className="w-8 h-8 text-primary-600 animate-spin" />
                <p className="text-muted-foreground font-medium">Carregando formulário...</p>
              </div>
            }
          >
            <RegisterForm />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
