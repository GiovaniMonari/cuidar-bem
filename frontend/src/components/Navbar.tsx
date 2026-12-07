'use client';

import Link from 'next/link';
import { useState } from 'react';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { UserAvatar } from '@/components/UserAvatar';
import {
  Heart,
  Menu,
  X,
  Calendar,
  LogOut,
  Search,
  MessageCircle,
  Users,
  ChevronRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export function Navbar() {
  const { user, logout, isAuthenticated } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  const isAdmin = user?.role === 'admin';
  const isCaregiver = user?.role === 'caregiver';

  const navLink = (href: string, label: string, Icon: any, show = true) => {
    if (!show) return null;
    const active = pathname === href || (href !== '/' && pathname?.startsWith(href));
    return (
      <Link
        href={href}
        onClick={() => setMobileOpen(false)}
        className={cn(
          'flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
          active
            ? 'text-primary-700 bg-primary-50'
            : 'text-muted-foreground hover:text-foreground hover:bg-sand-100'
        )}
      >
        <Icon className="w-4 h-4" />
        {label}
      </Link>
    );
  };

  return (
    <nav className="sticky top-0 z-50 bg-[#fbfaf7]/90 backdrop-blur-md border-b border-sand-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-[72px] items-center gap-4">
          <Link href="/" className="flex items-center gap-2.5 group shrink-0">
            <img
              src="/logo_cuidadores_transparente.png"
              alt="CuidarBem"
              className="w-11 h-11 object-contain"
            />
            <div className="leading-none">
              <span className="block text-[1.35rem] font-display font-semibold tracking-tight text-primary-800">
                Cuidar<span className="text-primary-600">Bem</span>
              </span>
              <span className="hidden sm:block text-[10px] font-semibold tracking-[0.18em] uppercase text-muted-foreground mt-1">
                Cuidado de confiança
              </span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-1">
            {!isCaregiver && !isAdmin && navLink('/cuidadores', 'Encontrar cuidadores', Search)}
            {isAuthenticated && !isCaregiver && !isAdmin && navLink('/favoritos', 'Favoritos', Heart)}
            {isAuthenticated && !isAdmin && navLink('/chat', 'Mensagens', MessageCircle)}
            {isAuthenticated && navLink(isAdmin ? '/admin' : '/agenda', isAdmin ? 'Painel' : 'Agenda', Calendar)}
            {isAuthenticated && !isCaregiver && !isAdmin && navLink('/dependentes', 'Dependentes', Users)}
          </div>

          <div className="hidden md:flex items-center gap-3">
            {isAuthenticated ? (
              <div className="flex items-center gap-2 pl-3 ml-1 border-l border-sand-200">
                <Link
                  href="/perfil"
                  className="flex items-center gap-2.5 pl-1 pr-2 py-1.5 rounded-xl hover:bg-sand-100 transition-colors"
                >
                  <UserAvatar name={user?.name} avatar={user?.avatar} size={34} />
                  <span className="text-sm font-semibold text-foreground max-w-[120px] truncate">
                    {user?.name?.split(' ')[0]}
                  </span>
                </Link>
                <button
                  onClick={logout}
                  className="p-2.5 text-muted-foreground hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                  title="Sair da conta"
                  aria-label="Sair da conta"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href="/login"
                  className="px-4 py-2.5 text-sm font-semibold text-foreground hover:text-primary-700 transition-colors"
                >
                  Entrar
                </Link>
                <Link
                  href="/registro"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary-600 text-white text-sm font-semibold hover:bg-primary-700 transition-colors shadow-[0_1px_2px_rgba(30,68,61,0.12)]"
                >
                  Criar conta
                  <ChevronRight className="w-4 h-4" />
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Button */}
          <button
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl text-foreground hover:bg-sand-100 transition-colors"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label={mobileOpen ? 'Fechar menu' : 'Abrir menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-sand-200 bg-[#fbfaf7] px-4 py-4 space-y-1 animate-fade-in">
          {!isCaregiver && !isAdmin && navLink('/cuidadores', 'Encontrar cuidadores', Search)}
          {isAuthenticated && !isCaregiver && !isAdmin && navLink('/favoritos', 'Favoritos', Heart)}
          {isAuthenticated && navLink(isAdmin ? '/admin' : '/agenda', isAdmin ? 'Painel' : 'Agenda', Calendar)}
          {isAuthenticated && !isCaregiver && !isAdmin && navLink('/dependentes', 'Dependentes', Users)}
          {isAuthenticated && !isAdmin && navLink('/chat', 'Mensagens', MessageCircle)}
          {isAuthenticated && navLink('/perfil', 'Meu perfil', Users)}

          <div className="pt-3 mt-3 border-t border-sand-200">
            {isAuthenticated ? (
              <button
                onClick={() => {
                  logout();
                  setMobileOpen(false);
                }}
                className="flex w-full items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                Sair da conta
              </button>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex items-center justify-center px-4 py-2.5 rounded-xl border border-border bg-card text-sm font-semibold text-foreground"
                >
                  Entrar
                </Link>
                <Link
                  href="/registro"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex items-center justify-center px-4 py-2.5 rounded-xl bg-primary-600 text-white text-sm font-semibold"
                >
                  Criar conta
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
