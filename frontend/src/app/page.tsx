'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Footer } from '@/components/Footer';
import { SeoJsonLd } from '@/components/SeoJsonLd';
import { api } from '@/services/api';
import { Caregiver } from '@/types';
import {
  Heart,
  Search,
  Star,
  Users,
  Clock,
  CheckCircle2,
  ArrowRight,
  Stethoscope,
  Accessibility,
  HeartIcon,
  Award,
  ChevronRight,
  LayoutDashboard,
  CalendarCheck,
  TrendingUp,
  UserCheck,
  Bell,
  Sparkles,
  BadgeCheck,
  FileText,
  MessageSquare,
  BookOpen,
  PlusCircle,
  BarChart3,
  Wallet,
  Medal,
  Trophy,
  ShieldCheck,
  Headphones,
  Lock,
  Smartphone,
  Download,
  WifiOff,
  MapPin,
  HeartHandshake,
  Shield,
  Calendar,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { UserAvatar } from '@/components/UserAvatar';
import { cn } from '@/lib/utils';
import { buttonVariants } from '@/components/ui/button';
import { CaregiverCard } from '@/components/CaregiverCard';
import { useFavorites } from './hooks/useFavorites';

const SERVICES = [
  {
    icon: HeartIcon,
    title: 'Cuidado de idosos',
    desc: 'Acompanhamento diário, apoio nas rotinas e companhia com carinho.',
    specialty: 'cuidado_idosos',
    tint: 'bg-primary-50 text-primary-700 border-primary-100',
  },
  {
    icon: Accessibility,
    title: 'Cuidado PcD',
    desc: 'Suporte respeitoso e especializado para pessoas com deficiência.',
    specialty: 'cuidado_deficiencia',
    tint: 'bg-accent-50 text-accent-700 border-accent-100',
  },
  {
    icon: Stethoscope,
    title: 'Enfermagem',
    desc: 'Profissionais de enfermagem para cuidados domiciliares com segurança.',
    specialty: 'enfermagem',
    tint: 'bg-primary-50 text-primary-700 border-primary-100',
  },
  {
    icon: Clock,
    title: 'Acompanhamento',
    desc: 'Presença em consultas, passeios e momentos importantes do dia a dia.',
    specialty: 'companhia',
    tint: 'bg-accent-50 text-accent-600 border-accent-100',
  },
];

function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'center',
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: 'center' | 'left';
}) {
  return (
    <div className={cn('mb-12', align === 'center' ? 'text-center max-w-2xl mx-auto' : 'max-w-2xl')}>
      {eyebrow && (
        <span className="section-eyebrow bg-primary-50 text-primary-700 border border-primary-100 mb-4">
          {eyebrow}
        </span>
      )}
      <h2 className="font-display text-3xl sm:text-4xl font-semibold text-foreground tracking-tight text-balance">
        {title}
      </h2>
      {description && (
        <p className="mt-4 text-[17px] text-muted-foreground leading-relaxed text-balance">{description}</p>
      )}
    </div>
  );
}

/* ─── Hero: visitante ─── */
function HeroGuest() {
  return (
    <section className="relative overflow-hidden bg-background">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute -top-24 -right-24 w-[520px] h-[520px] rounded-full bg-primary-100/70 blur-3xl" />
        <div className="absolute top-1/2 -left-32 w-[420px] h-[420px] rounded-full bg-accent-100/60 blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-[260px] h-[260px] rounded-full bg-primary-200/40 blur-2xl" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 lg:py-24">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-8 items-center">
          <div className="lg:col-span-7">
            <span className="section-eyebrow bg-white text-primary-700 border border-primary-100 shadow-sm mb-6">
              <HeartHandshake className="w-3.5 h-3.5" />
              Cuidado humano, perto de você
            </span>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.6rem] font-semibold text-foreground leading-[1.1] tracking-tight text-balance">
              O cuidado que quem você ama{' '}
              <span className="text-primary-600 relative">
                merece
                <svg className="absolute -bottom-1 left-0 w-full h-3 text-accent-200" viewBox="0 0 200 12" preserveAspectRatio="none" aria-hidden="true">
                  <path d="M2 9C40 4 120 2 198 8" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
                </svg>
              </span>
              .
            </h1>

            <p className="mt-6 text-lg sm:text-[1.15rem] text-muted-foreground leading-relaxed max-w-2xl">
              Encontre cuidadores qualificados e verificados para idosos e pessoas com deficiência. Mais segurança para a família e mais acolhimento no dia a dia.
            </p>

            <div className="mt-9 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <Link
                href="/cuidadores"
                className={cn(buttonVariants({ size: 'lg' }), 'h-12 px-7 text-[15px]')}
              >
                <Search className="w-[18px] h-[18px]" />
                Encontrar cuidador
              </Link>
              <Link
                href="/registro?role=caregiver"
                className={cn(buttonVariants({ variant: 'outline', size: 'lg' }), 'h-12 px-7 text-[15px] bg-white/70')}
              >
                Quero oferecer cuidado
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center"><ShieldCheck className="w-3.5 h-3.5" /></span>
                Perfis verificados
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center"><Heart className="w-3.5 h-3.5" /></span>
                Cuidado humanizado
              </span>
              <span className="inline-flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center"><Clock className="w-3.5 h-3.5" /></span>
                No seu ritmo
              </span>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="relative mx-auto max-w-[520px]">
              <div className="absolute -inset-4 bg-white/60 rounded-[2rem] rotate-2 border border-white shadow-soft" aria-hidden="true" />
              <div className="relative bg-white rounded-[1.75rem] border border-sand-200 shadow-lift p-6 sm:p-8">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <p className="text-sm font-semibold text-primary-700">Comece com tranquilidade</p>
                    <p className="text-xs text-muted-foreground mt-1">Três passos simples para encontrar apoio</p>
                  </div>
                  <div className="w-11 h-11 rounded-2xl bg-accent-50 text-accent-500 flex items-center justify-center">
                    <Heart className="w-5 h-5 fill-accent-200" />
                  </div>
                </div>

                <div className="space-y-4">
                  {[
                    { icon: Search, title: 'Busque por especialidade', desc: 'Filtre por cidade, avaliação e tipo de cuidado.', color: 'bg-primary-50 text-primary-700' },
                    { icon: Users, title: 'Conheça o profissional', desc: 'Veja experiência, avaliações e perfil completo.', color: 'bg-sand-100 text-primary-800' },
                    { icon: CalendarCheck, title: 'Agende com segurança', desc: 'Combine o atendimento e acompanhe pela agenda.', color: 'bg-accent-50 text-accent-600' },
                  ].map((item, i) => (
                    <div key={i} className="flex items-start gap-4 p-4 rounded-2xl bg-sand-50 border border-sand-200">
                      <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center shrink-0', item.color)}>
                        <item.icon className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="font-semibold text-foreground text-[15px]">{item.title}</p>
                        <p className="text-sm text-muted-foreground mt-0.5 leading-relaxed">{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-6 pt-5 border-t border-sand-200 flex items-center justify-between gap-4">
                  <div className="flex -space-x-2">
                    {['M', 'A', 'J', 'C'].map((letter, i) => (
                      <div key={i} className="w-9 h-9 rounded-full bg-primary-100 text-primary-700 border-2 border-white flex items-center justify-center text-xs font-bold">
                        {letter}
                      </div>
                    ))}
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Famílias encontrando cuidado com <span className="font-semibold text-foreground">confiança</span>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─── Hero: cliente ─── */
function HeroClient({ user }: { user: NonNullable<ReturnType<typeof useAuth>['user']> }) {
  const firstName = user.name?.split(' ')[0] ?? 'você';
  return (
    <section className="relative overflow-hidden bg-background border-b border-sand-200">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute -top-20 right-0 w-[420px] h-[420px] rounded-full bg-primary-100/60 blur-3xl" />
        <div className="absolute bottom-0 left-10 w-[260px] h-[260px] rounded-full bg-accent-100/50 blur-3xl" />
      </div>
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-8">
          <div className="max-w-2xl">
            <div className="flex items-center gap-4 mb-6">
              <UserAvatar name={user.name} avatar={user.avatar} size={60} className="rounded-2xl shadow-soft" />
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary-700 bg-primary-50 border border-primary-100 px-3 py-1 rounded-full">
                  <Sparkles className="w-3.5 h-3.5" />
                  Bem-vindo(a) de volta
                </span>
                <p className="text-sm text-muted-foreground mt-1.5">Que bom ter você por aqui, {firstName}.</p>
              </div>
            </div>
            <h1 className="font-display text-4xl sm:text-5xl font-semibold text-foreground tracking-tight leading-[1.1] text-balance">
              Olá, {firstName}. <span className="text-primary-600">Quem precisa de cuidado hoje?</span>
            </h1>
            <p className="mt-4 text-lg text-muted-foreground leading-relaxed max-w-xl">
              Encontre um profissional de confiança ou acompanhe seus agendamentos com tranquilidade.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/cuidadores" className={cn(buttonVariants({ size: 'lg' }), 'h-12 px-6')}>
                <Search className="w-4 h-4" /> Buscar cuidadores
              </Link>
              <Link href="/agenda" className={cn(buttonVariants({ variant: 'outline', size: 'lg' }), 'h-12 px-6 bg-white/70')}>
                <Calendar className="w-4 h-4" /> Minha agenda
              </Link>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 w-full lg:w-auto">
            {[
              { href: '/cuidadores', icon: Search, label: 'Buscar', desc: 'Encontrar profissional' },
              { href: '/favoritos', icon: Heart, label: 'Favoritos', desc: 'Cuidadores salvos' },
              { href: '/chat', icon: MessageSquare, label: 'Mensagens', desc: 'Conversas ativas' },
              { href: '/dependentes', icon: Users, label: 'Dependentes', desc: 'Pessoas assistidas' },
            ].map((a) => (
              <Link key={a.href} href={a.href} className="group bg-white/80 backdrop-blur-sm border border-sand-200 rounded-2xl p-4 hover:shadow-soft hover:border-primary-200 transition-all">
                <div className="w-9 h-9 rounded-xl bg-primary-50 text-primary-700 flex items-center justify-center mb-3 group-hover:bg-primary-100 transition-colors">
                  <a.icon className="w-[18px] h-[18px]" />
                </div>
                <p className="font-semibold text-foreground text-sm">{a.label}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{a.desc}</p>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─── Hero: cuidador ─── */
function HeroCaregiver({ user }: { user: NonNullable<ReturnType<typeof useAuth>['user']> }) {
  const firstName = user.name?.split(' ')[0] ?? 'você';
  const stats = [
    { icon: TrendingUp, label: 'Perfil ativo', value: 'Online' },
    { icon: BadgeCheck, label: 'Verificação', value: 'Conta' },
    { icon: Bell, label: 'Notificações', value: 'Ativas' },
  ];
  return (
    <section className="relative overflow-hidden bg-background border-b border-sand-200">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute -top-20 left-1/3 w-[480px] h-[480px] rounded-full bg-primary-100/60 blur-3xl" />
        <div className="absolute bottom-0 right-10 w-[260px] h-[260px] rounded-full bg-accent-100/50 blur-3xl" />
      </div>
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-10">
          <div className="max-w-2xl">
            <div className="flex items-center gap-4 mb-6">
              <UserAvatar name={user.name} avatar={user.avatar} size={60} className="rounded-2xl shadow-soft" />
              <div>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent-600 bg-accent-50 border border-accent-100 px-3 py-1 rounded-full">
                  <Heart className="w-3.5 h-3.5 fill-accent-200" />
                  Perfil profissional
                </span>
                <p className="text-sm text-muted-foreground mt-1.5">Bom ver você, {firstName}.</p>
              </div>
            </div>
            <h1 className="font-display text-4xl sm:text-5xl font-semibold text-foreground tracking-tight leading-[1.1] text-balance">
              Pronto para <span className="text-primary-600">cuidar</span> hoje, {firstName}?
            </h1>
            <p className="mt-4 text-lg text-muted-foreground leading-relaxed max-w-xl">
              Gerencie sua agenda, responda famílias e mantenha seu perfil atualizado para receber mais oportunidades.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/agenda" className={cn(buttonVariants({ size: 'lg' }), 'h-12 px-6')}>
                <CalendarCheck className="w-4 h-4" /> Ver agenda
              </Link>
              <Link href="/perfil/cuidador" className={cn(buttonVariants({ variant: 'outline', size: 'lg' }), 'h-12 px-6 bg-white/70')}>
                <UserCheck className="w-4 h-4" /> Meu perfil
              </Link>
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            {stats.map((s, i) => (
              <div key={i} className="bg-white/80 backdrop-blur-sm border border-sand-200 rounded-2xl px-5 py-4 min-w-[140px]">
                <s.icon className="w-5 h-5 text-primary-600 mb-3" />
                <p className="text-lg font-semibold text-foreground leading-none">{s.value}</p>
                <p className="text-xs text-muted-foreground mt-1.5">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─── PWA info ─── */
function PWAInfoSection() {
  const [isInstalled, setIsInstalled] = useState(false);
  useEffect(() => {
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
    if (isStandalone) setIsInstalled(true);
  }, []);
  if (isInstalled) return null;

  const benefits = [
    { icon: Smartphone, title: 'Na tela inicial', desc: 'Acesse o CuidarBem com um toque, como um app.' },
    { icon: Download, title: 'Rápido e prático', desc: 'Abra em tela cheia, com navegação mais fluida.' },
    { icon: WifiOff, title: 'Mais preparado', desc: 'Mesmo com conexão instável, você recebe orientação.' },
  ];

  return (
    <section className="py-10 bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-primary-100 bg-primary-50/40 p-6 sm:p-8">
          <div className="flex flex-col lg:flex-row lg:items-center gap-8">
            <div className="max-w-xl">
              <span className="section-eyebrow bg-white text-primary-700 border border-primary-100 mb-4">
                <Sparkles className="w-3.5 h-3.5" /> Novidade
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-foreground tracking-tight">
                Instale o CuidarBem no seu celular
              </h2>
              <p className="mt-3 text-muted-foreground leading-relaxed">
                Tenha o cuidado por perto quando precisar. No iPhone, toque em compartilhar e depois em "Adicionar à Tela de Início".
              </p>
            </div>
            <div className="grid sm:grid-cols-3 gap-3 flex-1">
              {benefits.map((b) => (
                <div key={b.title} className="bg-white rounded-2xl border border-sand-200 p-4">
                  <div className="w-10 h-10 rounded-xl bg-primary-50 text-primary-700 flex items-center justify-center mb-3">
                    <b.icon className="w-5 h-5" />
                  </div>
                  <p className="font-semibold text-foreground text-sm">{b.title}</p>
                  <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{b.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─── Services ─── */
function ServicesSection({ showSearchHint = false }: { showSearchHint?: boolean }) {
  return (
    <section className="py-20 bg-background" id="servicos">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow={showSearchHint ? 'Para você' : 'Especialidades'}
          title={showSearchHint ? 'Que tipo de cuidado você procura?' : 'Cuidado para cada necessidade'}
          description="Profissionais preparados para diferentes momentos da vida, com respeito, paciência e atenção aos detalhes."
        />
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {SERVICES.map((service) => (
            <Link
              key={service.specialty}
              href={`/cuidadores?specialty=${service.specialty}`}
              className="group bg-white rounded-2xl border border-sand-200 p-6 hover:shadow-lift hover:-translate-y-0.5 transition-all duration-300"
            >
              <div className={cn('w-13 h-13 w-12 h-12 rounded-2xl flex items-center justify-center mb-5 border', service.tint)}>
                <service.icon className="w-6 h-6" />
              </div>
              <h3 className="font-display text-xl font-semibold text-foreground mb-2">{service.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed mb-5">{service.desc}</p>
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary-700 group-hover:gap-2.5 transition-all">
                {showSearchHint ? 'Buscar agora' : 'Ver cuidadores'}
                <ArrowRight className="w-4 h-4" />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── Top caregivers ─── */
function CaregiverSkeleton() {
  return (
    <div className="bg-white rounded-2xl border border-sand-200 p-6 animate-pulse">
      <div className="flex items-start gap-4 mb-4">
        <div className="w-16 h-16 rounded-2xl bg-sand-100" />
        <div className="flex-1 space-y-2.5 pt-1">
          <div className="h-4 bg-sand-100 rounded w-2/3" />
          <div className="h-3 bg-sand-100 rounded w-1/2" />
          <div className="h-3 bg-sand-100 rounded w-1/3" />
        </div>
      </div>
      <div className="space-y-2 mb-4">
        <div className="h-3 bg-sand-100 rounded" />
        <div className="h-3 bg-sand-100 rounded w-4/5" />
      </div>
      <div className="flex gap-2 mb-5">
        <div className="h-7 w-20 bg-sand-100 rounded-lg" />
        <div className="h-7 w-24 bg-sand-100 rounded-lg" />
      </div>
      <div className="pt-4 border-t border-sand-200 flex justify-between">
        <div className="h-4 w-20 bg-sand-100 rounded" />
        <div className="h-5 w-16 bg-sand-100 rounded" />
      </div>
    </div>
  );
}

function TopCaregiversSection({ caregivers, loading }: { caregivers: Caregiver[]; loading: boolean }) {
  const { isFavorited, toggleFavorite } = useFavorites();
  return (
    <section className="py-20 bg-sand-50 border-y border-sand-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-12">
          <SectionHeading
            eyebrow="Destaques"
            title="Cuidadores bem avaliados"
            description="Profissionais reconhecidos pelas famílias pela dedicação, responsabilidade e carinho no cuidado."
            align="left"
          />
          <Link
            href="/cuidadores"
            className={cn(buttonVariants({ variant: 'outline' }), 'bg-white shrink-0 self-start md:self-auto mb-2')}
          >
            Ver todos
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(3)].map((_, i) => <CaregiverSkeleton key={i} />)}
          </div>
        ) : caregivers.length === 0 ? (
          <div className="bg-white rounded-2xl border border-sand-200 p-12 text-center">
            <div className="w-14 h-14 rounded-2xl bg-primary-50 text-primary-600 flex items-center justify-center mx-auto mb-4">
              <Users className="w-6 h-6" />
            </div>
            <p className="text-foreground font-semibold text-lg">Ainda não há cuidadores em destaque</p>
            <p className="text-muted-foreground mt-2">Explore a busca para encontrar profissionais disponíveis na sua região.</p>
            <Link href="/cuidadores" className={cn(buttonVariants(), 'mt-6')}>Buscar cuidadores</Link>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {caregivers.slice(0, 3).map((caregiver, index) => (
              <div key={caregiver._id} className="relative">
                {index === 0 && (
                  <div className="absolute -top-3 left-5 z-10 inline-flex items-center gap-1.5 bg-white border border-amber-200 text-amber-700 px-3 py-1 rounded-full text-xs font-semibold shadow-sm">
                    <Trophy className="w-3.5 h-3.5" /> Mais bem avaliado
                  </div>
                )}
                <CaregiverCard
                  caregiver={caregiver}
                  isFavorited={isFavorited(caregiver._id)}
                  onToggleFavorite={toggleFavorite}
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

/* ─── How it works ─── */
function HowItWorksSection() {
  const steps = [
    { step: '01', title: 'Busque com calma', desc: 'Pesquise por especialidade, cidade e avaliações para encontrar o perfil ideal.', icon: Search },
    { step: '02', title: 'Conheça de perto', desc: 'Veja experiência, certificações e a história de cada profissional antes de decidir.', icon: Users },
    { step: '03', title: 'Agende com segurança', desc: 'Combine o atendimento pelo app e acompanhe tudo em um só lugar.', icon: CheckCircle2 },
  ];
  return (
    <section className="py-20 bg-background" id="como-funciona">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Como funciona"
          title="Cuidado de qualidade em poucos passos"
          description="Um processo simples, pensado para trazer tranquilidade para você e sua família."
        />
        <div className="grid md:grid-cols-3 gap-6 lg:gap-8">
          {steps.map((item, i) => (
            <div key={i} className="relative bg-white rounded-2xl border border-sand-200 p-7">
              <div className="flex items-start justify-between gap-4 mb-6">
                <div className="w-12 h-12 rounded-2xl bg-primary-50 text-primary-700 flex items-center justify-center border border-primary-100">
                  <item.icon className="w-5 h-5" />
                </div>
                <span className="font-display text-3xl font-semibold text-primary-100">{item.step}</span>
              </div>
              <h3 className="font-display text-xl font-semibold text-foreground mb-2">{item.title}</h3>
              <p className="text-muted-foreground leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── Trust ─── */
function TrustAndSafetySection() {
  const pillars = [
    { icon: ShieldCheck, title: 'Perfis verificados', desc: 'Validação de documentos e informações para mais segurança na hora de escolher.' },
    { icon: Lock, title: 'Pagamento protegido', desc: 'Transações seguras e transparentes, com acompanhamento em cada etapa.' },
    { icon: Headphones, title: 'Suporte humano', desc: 'Acompanhamento antes, durante e depois do atendimento, quando você precisar.' },
  ];
  return (
    <section className="py-20 bg-primary-900 text-white overflow-hidden relative">
      <div className="absolute inset-0 pointer-events-none opacity-20">
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary-400 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-72 h-72 bg-accent-400 rounded-full blur-3xl" />
      </div>
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-12">
          <span className="section-eyebrow bg-white/10 text-primary-100 border border-white/10 mb-4">
            <Shield className="w-3.5 h-3.5" /> Confiança em primeiro lugar
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-balance">
            Segurança para sua família, tranquilidade para você
          </h2>
          <p className="mt-4 text-primary-100/80 text-[17px] leading-relaxed">
            Cuidar de quem amamos pede confiança. Por isso, criamos uma experiência transparente do começo ao fim.
          </p>
        </div>
        <div className="grid md:grid-cols-3 gap-5">
          {pillars.map((item) => (
            <div key={item.title} className="bg-white/[0.06] backdrop-blur-sm border border-white/10 rounded-2xl p-6">
              <div className="w-12 h-12 rounded-2xl bg-white/10 text-primary-100 flex items-center justify-center mb-5">
                <item.icon className="w-6 h-6" />
              </div>
              <h3 className="font-semibold text-lg text-white mb-2">{item.title}</h3>
              <p className="text-primary-100/75 leading-relaxed text-[15px]">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── CTA guest ─── */
function GuestCTASection() {
  return (
    <section className="py-20 bg-background">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[2rem] bg-sand-100 border border-sand-200 p-8 sm:p-12 lg:p-14">
          <div className="absolute -top-16 -right-16 w-64 h-64 rounded-full bg-primary-100/70 blur-2xl" />
          <div className="absolute -bottom-10 -left-10 w-48 h-48 rounded-full bg-accent-100/70 blur-2xl" />
          <div className="relative max-w-2xl">
            <span className="section-eyebrow bg-white text-primary-700 border border-primary-100 mb-5">
              Comece hoje
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-foreground tracking-tight text-balance">
              Encontre o cuidado ideal para quem você ama
            </h2>
            <p className="mt-4 text-lg text-muted-foreground leading-relaxed">
              Cadastre-se gratuitamente e conecte-se a profissionais verificados, prontos para ajudar com carinho e responsabilidade.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/registro" className={cn(buttonVariants({ size: 'lg' }), 'h-12 px-7')}>
                Criar minha conta
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link href="/cuidadores" className={cn(buttonVariants({ variant: 'outline', size: 'lg' }), 'h-12 px-7 bg-white')}>
                Ver cuidadores
              </Link>
            </div>
            <p className="mt-6 text-sm text-muted-foreground">
              Já tem conta? <Link href="/login" className="text-primary-700 font-semibold hover:underline">Entrar</Link>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─── Client sections ─── */
function ClientCTASection() {
  return (
    <section className="py-16 bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-primary-50/60 border border-primary-100 rounded-3xl p-8 sm:p-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-foreground tracking-tight">Precisa de ajuda para escolher?</h2>
            <p className="mt-2 text-muted-foreground leading-relaxed max-w-xl">Veja perfis, compare experiências e converse com o cuidador antes de agendar.</p>
          </div>
          <Link href="/cuidadores" className={cn(buttonVariants({ size: 'lg' }), 'h-12 px-7 shrink-0')}>
            Explorar cuidadores <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}

/* ─── Caregiver sections ─── */
function CaregiverAgendaSection() {
  const tools = [
    { href: '/agenda', icon: LayoutDashboard, title: 'Agenda', desc: 'Acompanhe solicitações e atendimentos.', color: 'bg-primary-50 text-primary-700' },
    { href: '/perfil/cuidador', icon: UserCheck, title: 'Meu perfil', desc: 'Atualize sua apresentação e especialidades.', color: 'bg-sand-100 text-primary-800' },
    { href: '/perfil/cuidador/disponibilidade', icon: CalendarCheck, title: 'Disponibilidade', desc: 'Defina horários para receber agendamentos.', color: 'bg-primary-50 text-primary-700' },
    { href: '/perfil/cuidador/rating', icon: Star, title: 'Avaliações', desc: 'Veja o que as famílias dizem sobre você.', color: 'bg-amber-50 text-amber-700' },
    { href: '/agenda', icon: Wallet, title: 'Ganhos', desc: 'Acompanhe pagamentos e histórico financeiro.', color: 'bg-accent-50 text-accent-600' },
    { href: '/chat', icon: MessageSquare, title: 'Mensagens', desc: 'Converse com clientes com agilidade.', color: 'bg-accent-50 text-accent-700' },
  ];
  return (
    <section className="py-20 bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading eyebrow="Seu espaço" title="Tudo para cuidar do seu trabalho" description="Ferramentas simples para organizar sua rotina e fortalecer sua presença na plataforma." />
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {tools.map((tool) => (
            <Link key={tool.title} href={tool.href} className="group bg-white rounded-2xl border border-sand-200 p-6 hover:shadow-lift hover:-translate-y-0.5 transition-all duration-300">
              <div className={cn('w-12 h-12 rounded-2xl flex items-center justify-center mb-4', tool.color)}>
                <tool.icon className="w-5 h-5" />
              </div>
              <h3 className="font-display text-xl font-semibold text-foreground mb-1.5">{tool.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed mb-4">{tool.desc}</p>
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary-700 group-hover:gap-2.5 transition-all">
                Acessar <ArrowRight className="w-4 h-4" />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

function CaregiverTipsSection() {
  const tips = [
    { icon: FileText, title: 'Perfil completo gera confiança', desc: 'Foto, bio e certificações ajudam as famílias a conhecer você antes do primeiro contato.', action: { label: 'Completar perfil', href: '/perfil/cuidador' }, color: 'bg-primary-50 text-primary-700' },
    { icon: Star, title: 'Avaliações fazem a diferença', desc: 'Um bom atendimento vira reputação. Peça feedback após cada serviço.', action: { label: 'Ver avaliações', href: '/perfil/cuidador/rating' }, color: 'bg-amber-50 text-amber-700' },
    { icon: BookOpen, title: 'Mantenha tudo atualizado', desc: 'Especialidades e disponibilidade atualizadas aumentam suas chances de aparecer nas buscas.', action: { label: 'Atualizar dados', href: '/perfil/cuidador' }, color: 'bg-accent-50 text-accent-600' },
  ];
  return (
    <section className="py-20 bg-sand-50 border-y border-sand-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionHeading eyebrow="Dicas" title="Pequenos passos, grandes resultados" description="Cuide do seu perfil com o mesmo carinho que você dedica às famílias." />
        <div className="grid md:grid-cols-3 gap-6">
          {tips.map((tip) => (
            <div key={tip.title} className="bg-white rounded-2xl border border-sand-200 p-6 flex flex-col">
              <div className={cn('w-12 h-12 rounded-2xl flex items-center justify-center mb-4', tip.color)}>
                <tip.icon className="w-5 h-5" />
              </div>
              <h3 className="font-display text-xl font-semibold text-foreground mb-2">{tip.title}</h3>
              <p className="text-muted-foreground text-[15px] leading-relaxed flex-1">{tip.desc}</p>
              <Link href={tip.action.href} className="mt-5 inline-flex items-center gap-1.5 text-primary-700 text-sm font-semibold hover:gap-2.5 transition-all">
                {tip.action.label} <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function CaregiverStatsSection() {
  const items = [
    { value: 'Verificado', label: 'Perfis com validação', icon: ShieldCheck },
    { value: 'Humanizado', label: 'Atendimento acolhedor', icon: Heart },
    { value: 'Confiável', label: 'Ambiente seguro', icon: Lock },
    { value: 'Acessível', label: 'Suporte próximo', icon: Headphones },
  ];
  return (
    <section className="py-20 bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-primary-800 rounded-[2rem] p-8 sm:p-10 lg:p-12 text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 w-72 h-72 bg-primary-600/40 rounded-full blur-3xl" />
          <div className="relative grid lg:grid-cols-2 gap-10 items-center">
            <div>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-balance">
                Uma plataforma que valoriza quem cuida
              </h2>
              <p className="mt-4 text-primary-100/80 text-lg leading-relaxed">
                Perfil claro, comunicação fácil e mais visibilidade para o seu trabalho chegar a quem precisa.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/agenda" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white text-primary-800 font-semibold hover:bg-primary-50 transition-colors">
                  <LayoutDashboard className="w-4 h-4" /> Ir para agenda
                </Link>
                <Link href="/perfil/cuidador" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white/10 border border-white/20 text-white font-semibold hover:bg-white/15 transition-colors">
                  <PlusCircle className="w-4 h-4" /> Atualizar perfil
                </Link>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {items.map((s) => (
                <div key={s.label} className="bg-white/[0.07] border border-white/10 rounded-2xl p-5">
                  <s.icon className="w-5 h-5 text-primary-200 mb-3" />
                  <p className="font-semibold text-white">{s.value}</p>
                  <p className="text-sm text-primary-100/70 mt-1">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─── Compositions ─── */
function GuestHome({ caregivers, loading }: { caregivers: Caregiver[]; loading: boolean }) {
  return (
    <>
      <HeroGuest />
      <PWAInfoSection />
      <ServicesSection />
      <TopCaregiversSection caregivers={caregivers} loading={loading} />
      <HowItWorksSection />
      <TrustAndSafetySection />
      <GuestCTASection />
    </>
  );
}

function ClientHome({ user, caregivers, loading }: { user: NonNullable<ReturnType<typeof useAuth>['user']>; caregivers: Caregiver[]; loading: boolean }) {
  return (
    <>
      <HeroClient user={user} />
      <PWAInfoSection />
      <ServicesSection showSearchHint />
      <TopCaregiversSection caregivers={caregivers} loading={loading} />
      <ClientCTASection />
    </>
  );
}

function CaregiverHome({ user }: { user: NonNullable<ReturnType<typeof useAuth>['user']> }) {
  return (
    <>
      <HeroCaregiver user={user} />
      <PWAInfoSection />
      <CaregiverAgendaSection />
      <CaregiverTipsSection />
      <CaregiverStatsSection />
    </>
  );
}

export default function HomePage() {
  const { user, isAuthenticated } = useAuth();
  const [topCaregivers, setTopCaregivers] = useState<Caregiver[]>([]);
  const [loadingCaregivers, setLoadingCaregivers] = useState(true);

  const organizationSchema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'CuidarBem',
    url: 'https://www.cuidarbem.services',
    logo: 'https://www.cuidarbem.services/icons/icon-512x512.png',
    description:
      'Plataforma para encontrar cuidadores qualificados, profissionais de enfermagem e apoio para idosos e pessoas com deficiência.',
    areaServed: 'Brasil',
    sameAs: [],
  };

  const serviceSchema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: 'CuidarBem',
    serviceType: 'Cuidado domiciliar para idosos e pessoas com deficiência',
    provider: {
      '@type': 'Organization',
      name: 'CuidarBem',
    },
    areaServed: 'Brasil',
    url: 'https://www.cuidarbem.services',
  };

  useEffect(() => {
    const fetchTopCaregivers = async () => {
      try {
        const response = await api.getCaregivers({ limit: '6', minRating: '4' });
        setTopCaregivers(response.data || []);
      } catch (error) {
        console.error('Erro ao buscar cuidadores:', error);
      } finally {
        setLoadingCaregivers(false);
      }
    };
    fetchTopCaregivers();
  }, []);

  const renderContent = () => {
    if (!isAuthenticated || !user) {
      return <GuestHome caregivers={topCaregivers} loading={loadingCaregivers} />;
    }
    if (user.role === 'caregiver') {
      return <CaregiverHome user={user} />;
    }
    return <ClientHome user={user} caregivers={topCaregivers} loading={loadingCaregivers} />;
  };

  return (
    <div className="bg-background">
      <SeoJsonLd data={organizationSchema} />
      <SeoJsonLd data={serviceSchema} />
      {renderContent()}
      <Footer />
    </div>
  );
}
