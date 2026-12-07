'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import {
  Mail,
  Shield,
  Lock,
  FileText,
  Cookie,
  ChevronRight,
  HeartHandshake,
} from 'lucide-react';

export function Footer() {
  const { user } = useAuth();
  const [accessWarning, setAccessWarning] = useState<'client' | 'caregiver' | null>(null);

  const handleRestrictedLink = (
    event: React.MouseEvent<HTMLAnchorElement>,
    targetRole: 'client' | 'caregiver',
  ) => {
    if (!user || user.role === targetRole || user.role === 'admin') return;
    event.preventDefault();
    setAccessWarning(targetRole);
  };

  const warningContent = accessWarning === 'client'
    ? {
        title: 'Área exclusiva para clientes',
        description: 'Esta funcionalidade é destinada a clientes. Seu perfil de cuidador não pode acessá-la.',
      }
    : {
        title: 'Área exclusiva para cuidadores',
        description: 'Esta funcionalidade é destinada a cuidadores. Seu perfil de cliente não pode acessá-la.',
      };

  const linkClass = "text-[15px] text-primary-100/75 hover:text-white transition-colors flex items-center gap-1.5 group";

  return (
    <>
      <footer className="bg-primary-900 text-primary-50 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12">
            {/* Brand */}
            <div className="lg:col-span-4">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center ring-1 ring-white/15">
                  <img
                    src="/logo_cuidadores_transparente.png"
                    alt="CuidarBem"
                    className="w-9 h-9 object-contain"
                  />
                </div>
                <div>
                  <span className="text-white font-display font-semibold text-2xl block leading-none tracking-tight">
                    CuidarBem
                  </span>
                  <span className="text-primary-200/80 text-xs mt-1 block">
                    Cuidado com amor e segurança
                  </span>
                </div>
              </div>

              <p className="text-primary-100/75 text-[15px] leading-relaxed mb-6 max-w-sm">
                Conectamos famílias a cuidadores qualificados e verificados, com acolhimento, transparência e respeito em cada atendimento.
              </p>

              <div className="flex items-center gap-2 text-sm text-primary-100/80 mb-6">
                <Mail className="w-4 h-4 text-primary-300" />
                <span>contato@cuidarbem.services</span>
              </div>

              <div className="inline-flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-sm text-primary-100/85">
                <HeartHandshake className="w-4 h-4 text-accent-300" />
                <span>Cuidado humano, do início ao fim.</span>
              </div>
            </div>

            {/* Para Clientes */}
            <div className="lg:col-span-2">
              <h4 className="text-white font-semibold mb-4 text-sm tracking-wide">Para famílias</h4>
              <ul className="space-y-3">
                {[
                  { label: 'Buscar cuidadores', href: '/cuidadores' },
                  { label: 'Como funciona', href: '/#como-funciona' },
                  { label: 'Cuidado de idosos', href: '/cuidadores?specialty=cuidado_idosos' },
                  { label: 'Cuidado PcD', href: '/cuidadores?specialty=cuidado_deficiencia' },
                  { label: 'Enfermagem', href: '/cuidadores?specialty=enfermagem' },
                ].map((link) => (
                  <li key={link.href + link.label}>
                    <Link
                      href={link.href}
                      onClick={(event) => handleRestrictedLink(event, 'client')}
                      className={linkClass}
                    >
                      <ChevronRight className="w-3.5 h-3.5 text-primary-400 opacity-0 -ml-5 group-hover:opacity-100 group-hover:ml-0 transition-all" />
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Para Cuidadores */}
            <div className="lg:col-span-3">
              <h4 className="text-white font-semibold mb-4 text-sm tracking-wide">Para cuidadores</h4>
              <ul className="space-y-3">
                {[
                  { label: 'Cadastrar-se', href: '/registro?role=caregiver' },
                  { label: 'Meu perfil profissional', href: '/perfil/cuidador' },
                  { label: 'Agenda de atendimentos', href: '/agenda' },
                  { label: 'Configurar recebimentos', href: '/perfil' },
                ].map((link) => (
                  <li key={link.href + link.label}>
                    <Link
                      href={link.href}
                      onClick={(event) => handleRestrictedLink(event, 'caregiver')}
                      className={linkClass}
                    >
                      <ChevronRight className="w-3.5 h-3.5 text-primary-400 opacity-0 -ml-5 group-hover:opacity-100 group-hover:ml-0 transition-all" />
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Segurança e Privacidade */}
            <div className="lg:col-span-3">
              <h4 className="text-white font-semibold mb-4 text-sm tracking-wide flex items-center gap-2">
                <Shield className="w-4 h-4 text-primary-300" />
                Segurança e privacidade
              </h4>
              <ul className="space-y-3">
                {[
                  { label: 'Política de Privacidade', href: '/privacidade', icon: Lock },
                  { label: 'Termos de Uso', href: '/termos', icon: FileText },
                  { label: 'Política de Cookies', href: '/cookies', icon: Cookie },
                  { label: 'Segurança dos Dados', href: '/seguranca', icon: Shield },
                ].map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-[15px] text-primary-100/75 hover:text-white transition-colors flex items-center gap-2.5 group"
                    >
                      <link.icon className="w-4 h-4 text-primary-400 group-hover:text-primary-200 transition-colors" />
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>

              <div className="mt-6 flex items-center gap-2">
                <div className="bg-white/5 border border-white/10 px-3 py-1.5 rounded-lg text-xs font-semibold text-primary-100/80 flex items-center gap-1.5">
                  <Lock className="w-3 h-3 text-primary-300" />
                  SSL
                </div>
                <div className="bg-white/5 border border-white/10 px-3 py-1.5 rounded-lg text-xs font-semibold text-primary-100/80 flex items-center gap-1.5">
                  <Shield className="w-3 h-3 text-primary-300" />
                  LGPD
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-primary-200/70">
            <p>© {new Date().getFullYear()} CuidarBem. Todos os direitos reservados.</p>
            <p className="flex items-center gap-1.5">
              Feito com cuidado para quem cuida.
            </p>
          </div>
        </div>
      </footer>

      <Dialog open={accessWarning !== null} onOpenChange={(open) => !open && setAccessWarning(null)}>
        <DialogContent className="rounded-2xl">
          <DialogHeader>
            <DialogTitle>{warningContent.title}</DialogTitle>
            <DialogDescription>{warningContent.description}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" className="rounded-xl" />}>Entendi</DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
