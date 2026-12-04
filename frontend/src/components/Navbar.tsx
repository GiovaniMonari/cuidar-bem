'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { UserAvatar } from '@/components/UserAvatar';
import {
  Heart, Menu, X, Calendar, LogOut, Search, MessageCircle, Users, UserRound,
} from 'lucide-react';

export function Navbar() {
  const { user, logout, isAuthenticated } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const isAdmin = user?.role === 'admin';
  const isCaregiver = user?.role === 'caregiver';
  const closeMenu = () => setMobileOpen(false);

  const mobileLinkClass =
    'flex min-h-12 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-gray-700 transition-colors hover:bg-primary-50 hover:text-primary-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500';

  return (
    <nav className="sticky top-0 z-50 border-b border-gray-100 bg-white/95 backdrop-blur-lg supports-[backdrop-filter]:bg-white/85">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" onClick={closeMenu} aria-label="CuidarBem - página inicial" className="flex min-w-0 items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500">
          <img src="/logo_cuidadores_transparente.png" alt="" className="h-10 w-10 shrink-0 object-contain sm:h-11 sm:w-11" />
          <span className="truncate bg-gradient-to-r from-primary-600 to-primary-800 bg-clip-text text-lg font-bold text-transparent sm:text-xl">CuidarBem</span>
        </Link>

        <div className="hidden items-center gap-5 lg:flex">
          {!isCaregiver && !isAdmin && <Link href="/cuidadores" className="flex items-center gap-2 text-sm font-medium text-gray-600 transition-colors hover:text-primary-600"><Search className="h-4 w-4" /> Buscar cuidadores</Link>}
          {isAuthenticated && !isCaregiver && !isAdmin && <Link href="/favoritos" className="flex items-center gap-2 text-sm font-medium text-gray-600 transition-colors hover:text-primary-600"><Heart className="h-4 w-4" /> Favoritos</Link>}
          {isAuthenticated && <>
            {!isAdmin && <Link href="/chat" className="flex items-center gap-2 text-sm font-medium text-gray-600 transition-colors hover:text-primary-600"><MessageCircle className="h-4 w-4" /> Chat</Link>}
            <Link href={isAdmin ? '/admin' : '/agenda'} className="flex items-center gap-2 text-sm font-medium text-gray-600 transition-colors hover:text-primary-600"><Calendar className="h-4 w-4" /> {isAdmin ? 'Painel admin' : 'Agenda'}</Link>
            {!isCaregiver && !isAdmin && <Link href="/dependentes" className="flex items-center gap-2 text-sm font-medium text-gray-600 transition-colors hover:text-primary-600"><Users className="h-4 w-4" /> Dependentes</Link>}
            <div className="flex items-center gap-3 border-l border-gray-200 pl-4">
              <Link href="/perfil" className="flex items-center gap-2 text-sm font-medium text-gray-700 transition-colors hover:text-primary-600">
                <UserAvatar name={user?.name} avatar={user?.avatar} size={32} />
                <span className="max-w-28 truncate">{user?.name?.split(' ')[0]}</span>
              </Link>
              <button type="button" onClick={logout} className="rounded-lg p-2 text-gray-400 transition-colors hover:bg-red-50 hover:text-red-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500" title="Sair" aria-label="Sair da conta"><LogOut className="h-4 w-4" /></button>
            </div>
          </>}
          {!isAuthenticated && <div className="flex items-center gap-3"><Link href="/login" className="text-sm font-semibold text-gray-600 transition-colors hover:text-primary-600">Entrar</Link><Link href="/registro" className="btn-primary !px-4 !py-2 text-sm">Cadastrar</Link></div>}
        </div>

        <div className="hidden items-center gap-3 md:flex lg:hidden">
          {isAuthenticated ? <Link href="/perfil" aria-label="Meu perfil"><UserAvatar name={user?.name} avatar={user?.avatar} size={34} /></Link> : <Link href="/login" className="text-sm font-semibold text-primary-700">Entrar</Link>}
        </div>

        <button type="button" className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-gray-700 transition-colors hover:bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 lg:hidden" onClick={() => setMobileOpen((open) => !open)} aria-label={mobileOpen ? 'Fechar menu' : 'Abrir menu'} aria-expanded={mobileOpen} aria-controls="mobile-navigation">
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && <div id="mobile-navigation" className="border-t border-gray-100 bg-white px-4 pb-4 pt-3 shadow-lg lg:hidden">
        <div className="mx-auto flex max-w-7xl flex-col gap-1">
          {!isCaregiver && !isAdmin && <Link href="/cuidadores" className={mobileLinkClass} onClick={closeMenu}><Search className="h-5 w-5 text-primary-600" /> Buscar cuidadores</Link>}
          {isAuthenticated && !isCaregiver && !isAdmin && <Link href="/favoritos" className={mobileLinkClass} onClick={closeMenu}><Heart className="h-5 w-5 text-primary-600" /> Cuidadores favoritos</Link>}
          {isAuthenticated && <>
            <Link href={isAdmin ? '/admin' : '/agenda'} className={mobileLinkClass} onClick={closeMenu}><Calendar className="h-5 w-5 text-primary-600" /> {isAdmin ? 'Painel administrativo' : 'Minha agenda'}</Link>
            {!isCaregiver && !isAdmin && <Link href="/dependentes" className={mobileLinkClass} onClick={closeMenu}><Users className="h-5 w-5 text-primary-600" /> Dependentes</Link>}
            {!isAdmin && <Link href="/chat" className={mobileLinkClass} onClick={closeMenu}><MessageCircle className="h-5 w-5 text-primary-600" /> Mensagens</Link>}
            <Link href="/perfil" className={mobileLinkClass} onClick={closeMenu}><UserRound className="h-5 w-5 text-primary-600" /> Meu perfil</Link>
            <button type="button" onClick={() => { logout(); closeMenu(); }} className="flex min-h-12 items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-red-600 transition-colors hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"><LogOut className="h-5 w-5" /> Sair da conta</button>
          </>}
          {!isAuthenticated && <>
            <Link href="/login" className={mobileLinkClass} onClick={closeMenu}>Entrar</Link>
            <Link href="/registro" className="flex min-h-12 items-center justify-center rounded-xl bg-primary-600 px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-primary-700" onClick={closeMenu}>Criar minha conta</Link>
          </>}
        </div>
      </div>}
    </nav>
  );
}
