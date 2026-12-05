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
  Heart,
  Mail,
  Phone,
  MapPin,
  Shield,
  Lock,
  FileText,
  Cookie,
  ChevronRight,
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

  return (
    <>
      <footer className="cb-footer bg-gray-900 text-gray-300">
      {/* Footer Principal */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Sobre */}
          <div>
            <div className="mb-4">
              <span className="brand-wordmark text-2xl font-semibold block">cuidar<span>bem</span></span>
              <span className="mt-1 block text-gray-500 text-xs">Cuidado de verdade, sempre por perto.</span>
            </div>

            <p className="text-gray-400 text-sm leading-relaxed mb-4">
              Conectamos famílias a profissionais de cuidado. Consulte as informações disponíveis em cada perfil antes de combinar um atendimento.
            </p>

            <div className="space-y-2 text-sm">
              <div className="flex items-start gap-2 text-gray-400">
                <Mail className="w-4 h-4 mt-0.5" />
                <div><a href="mailto:contato@cuidarbem.services" className="hover:text-white underline-offset-4 hover:underline">contato@cuidarbem.services</a><p className="mt-1 text-xs text-gray-500">Atendimento: 08h às 18h</p></div>
              </div>
            </div>
          </div>

          {/* Para Clientes */}
          <div>
              <h4 className="text-white font-semibold mb-4">Para Clientes</h4>
              <ul className="space-y-2.5">
                {[
                  { label: 'Buscar Cuidadores', href: '/cuidadores' },
                  { label: 'Como Funciona', href: '/#como-funciona' },
                  { label: 'Cuidado de Idosos', href: '/cuidadores?specialty=cuidado_idosos' },
                  { label: 'Cuidado PcD', href: '/cuidadores?specialty=cuidado_deficiencia' },
                  { label: 'Enfermagem', href: '/cuidadores?specialty=enfermagem' },
                ].map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      onClick={(event) => handleRestrictedLink(event, 'client')}
                      className="text-gray-400 hover:text-white text-sm transition-colors flex items-center gap-1 group"
                    >
                      <ChevronRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
          </div>

          {/* Para Cuidadores */}
          <div>
            <h4 className="text-white font-semibold mb-4">Para Cuidadores</h4>
            <ul className="space-y-2.5">
              {[
                { label: 'Cadastrar-se', href: '/registro?role=caregiver' },
                { label: 'Meu Perfil', href: '/perfil/cuidador' },
                { label: 'Agenda', href: '/agenda' },
                { label: 'Configurar Saque', href: '/perfil' },
              ].map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                      onClick={(event) => handleRestrictedLink(event, 'caregiver')}
                    className="text-gray-400 hover:text-white text-sm transition-colors flex items-center gap-1 group"
                  >
                    <ChevronRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Segurança e Privacidade */}
          <div>
            <h4 className="text-white font-semibold mb-4 flex items-center gap-2">
              <Shield className="w-4 h-4 text-[#A9C9B2]" />
              Segurança & Privacidade
            </h4>
            <ul className="space-y-2.5">
              {[
                { label: 'Política de Privacidade', href: '/privacidade', icon: Lock },
                { label: 'Termos de Uso', href: '/termos', icon: FileText },
                { label: 'Política de Cookies', href: '/cookies', icon: Cookie },
                { label: 'Segurança dos Dados', href: '/seguranca', icon: Shield },
              ].map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-gray-400 hover:text-white text-sm transition-colors flex items-center gap-2 group"
                  >
                    <link.icon className="w-3.5 h-3.5 text-gray-500 group-hover:text-[#A9C9B2] transition-colors" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>

            <div className="mt-6 flex items-center gap-3">
              <div className="bg-[#202520] border border-[#354238] px-3 py-1.5 rounded-lg text-xs font-medium text-[#D5F1DD] flex items-center gap-1.5">
                <Lock className="w-3 h-3" />
                SSL
              </div>
              <div className="bg-[#202520] border border-[#354238] px-3 py-1.5 rounded-lg text-xs font-medium text-[#D5F1DD] flex items-center gap-1.5">
                <Shield className="w-3 h-3" />
                LGPD
              </div>
            </div>
          </div>
        </div>
        </div>
      </footer>

      <Dialog open={accessWarning !== null} onOpenChange={(open) => !open && setAccessWarning(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{warningContent.title}</DialogTitle>
            <DialogDescription>{warningContent.description}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>Entendi</DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}