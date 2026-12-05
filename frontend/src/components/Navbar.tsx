'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { UserAvatar } from '@/components/UserAvatar';
import { Heart, Menu, X, Calendar, LogOut, Search, MessageCircle, Users, UserRound, ArrowRight } from 'lucide-react';

export function Navbar() {
  const { user, logout, isAuthenticated } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const isHome = pathname === '/';
  const isAdmin = user?.role === 'admin';
  const isCaregiver = user?.role === 'caregiver';
  const closeMenu = () => setMobileOpen(false);
  const linkClass = 'flex min-h-12 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white';

  if (isHome) {
    return (
      <nav className="home-nav" aria-label="Navegação principal">
        <div className="home-nav-inner">
          <Link href="/" className="home-wordmark" aria-label="CuidarBem - página inicial"><img src="/icons/cuidarbem-mark.svg" alt="" /><span>cuidar<span className="home-wordmark-accent">bem</span></span></Link>
          <div className="home-nav-pill">
            <Link href="/cuidadores">Encontrar cuidador</Link>
            <Link href="/registro?role=caregiver">Quero cuidar</Link>
          </div>
          <div className="home-nav-actions">
            {isAuthenticated ? <Link href="/perfil" className="home-login">Minha conta <ArrowRight size={15} /></Link> : <Link href="/login" className="home-login">Entrar <ArrowRight size={15} /></Link>}
            <Link href="/cuidadores" className="home-start">Começar</Link>
          </div>
          <button type="button" className="home-mobile-toggle" onClick={() => setMobileOpen((open) => !open)} aria-label={mobileOpen ? 'Fechar menu' : 'Abrir menu'} aria-expanded={mobileOpen}>
            {mobileOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
        {mobileOpen && <div className="home-mobile-menu">
          <Link href="/cuidadores" onClick={closeMenu}>Encontrar cuidador</Link>
          <Link href="/registro?role=caregiver" onClick={closeMenu}>Quero cuidar</Link>
          <Link href="/login" onClick={closeMenu}>Entrar</Link>
          <Link href="/cuidadores" onClick={closeMenu}>Começar</Link>
        </div>}
      </nav>
    );
  }

  const mobileLinkClass = `${linkClass} text-[var(--cb-text)] hover:bg-[#252825]`;
  return (
    <nav className="sticky top-0 z-50 border-b border-[#2e312e] bg-[#111312]/95 backdrop-blur-lg">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" onClick={closeMenu} aria-label="CuidarBem - página inicial" className="flex min-w-0 items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white">
          <img src="/icons/cuidarbem-mark.svg" alt="" className="h-10 w-10 shrink-0 object-contain sm:h-11 sm:w-11" />
          <span className="truncate text-lg font-semibold tracking-[-.04em] text-[#f2efe8] sm:text-xl">cuidar<span className="text-[#9bc5a5]">bem</span></span>
        </Link>
        <div className="hidden items-center gap-5 lg:flex">
          {!isCaregiver && !isAdmin && <Link href="/cuidadores" className="flex items-center gap-2 text-sm font-medium text-[#d3d0c9] hover:text-white"><Search className="h-4 w-4" /> Buscar cuidadores</Link>}
          {isAuthenticated && !isCaregiver && !isAdmin && <Link href="/favoritos" className="flex items-center gap-2 text-sm font-medium text-[#d3d0c9] hover:text-white"><Heart className="h-4 w-4" /> Favoritos</Link>}
          {isAuthenticated && <>
            {!isAdmin && <Link href="/chat" className="flex items-center gap-2 text-sm font-medium text-[#d3d0c9] hover:text-white"><MessageCircle className="h-4 w-4" /> Chat</Link>}
            <Link href={isAdmin ? '/admin' : '/agenda'} className="flex items-center gap-2 text-sm font-medium text-[#d3d0c9] hover:text-white"><Calendar className="h-4 w-4" /> {isAdmin ? 'Painel admin' : 'Agenda'}</Link>
            {!isCaregiver && !isAdmin && <Link href="/dependentes" className="flex items-center gap-2 text-sm font-medium text-[#d3d0c9] hover:text-white"><Users className="h-4 w-4" /> Dependentes</Link>}
            <div className="flex items-center gap-3 border-l border-[#2e312e] pl-4">
              <Link href="/perfil" className="flex items-center gap-2 text-sm font-medium text-[#f2efe8]"><UserAvatar name={user?.name} avatar={user?.avatar} size={32} /><span className="max-w-28 truncate">{user?.name?.split(' ')[0]}</span></Link>
              <button type="button" onClick={logout} className="rounded-lg p-2 text-[#d3d0c9] hover:bg-[#252825]" title="Sair" aria-label="Sair da conta"><LogOut className="h-4 w-4" /></button>
            </div>
          </>}
          {!isAuthenticated && <div className="flex items-center gap-3"><Link href="/login" className="text-sm font-semibold text-[#d3d0c9] hover:text-white">Entrar</Link><Link href="/registro" className="rounded-xl bg-[#f2efe8] px-4 py-2 text-sm font-semibold text-[#121311]">Cadastrar</Link></div>}
        </div>
        <div className="hidden items-center gap-3 md:flex lg:hidden">{isAuthenticated ? <Link href="/perfil" aria-label="Meu perfil"><UserAvatar name={user?.name} avatar={user?.avatar} size={34} /></Link> : <Link href="/login" className="text-sm font-semibold text-[#f2efe8]">Entrar</Link>}</div>
        <button type="button" className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-[#f2efe8] hover:bg-[#252825] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white lg:hidden" onClick={() => setMobileOpen((open) => !open)} aria-label={mobileOpen ? 'Fechar menu' : 'Abrir menu'} aria-expanded={mobileOpen} aria-controls="mobile-navigation">{mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}</button>
      </div>
      {mobileOpen && <div id="mobile-navigation" className="border-t border-[#2e312e] bg-[#171a18] px-4 pb-4 pt-3 shadow-lg lg:hidden"><div className="mx-auto flex max-w-7xl flex-col gap-1">
        {!isCaregiver && !isAdmin && <Link href="/cuidadores" className={mobileLinkClass} onClick={closeMenu}><Search className="h-5 w-5" /> Buscar cuidadores</Link>}
        {isAuthenticated && !isCaregiver && !isAdmin && <Link href="/favoritos" className={mobileLinkClass} onClick={closeMenu}><Heart className="h-5 w-5" /> Cuidadores favoritos</Link>}
        {isAuthenticated && <><Link href={isAdmin ? '/admin' : '/agenda'} className={mobileLinkClass} onClick={closeMenu}><Calendar className="h-5 w-5" /> {isAdmin ? 'Painel administrativo' : 'Minha agenda'}</Link>{!isCaregiver && !isAdmin && <Link href="/dependentes" className={mobileLinkClass} onClick={closeMenu}><Users className="h-5 w-5" /> Dependentes</Link>}{!isAdmin && <Link href="/chat" className={mobileLinkClass} onClick={closeMenu}><MessageCircle className="h-5 w-5" /> Mensagens</Link>}<Link href="/perfil" className={mobileLinkClass} onClick={closeMenu}><UserRound className="h-5 w-5" /> Meu perfil</Link><button type="button" onClick={() => { logout(); closeMenu(); }} className={mobileLinkClass}><LogOut className="h-5 w-5" /> Sair da conta</button></>}
        {!isAuthenticated && <><Link href="/login" className={mobileLinkClass} onClick={closeMenu}>Entrar</Link><Link href="/registro" className={mobileLinkClass} onClick={closeMenu}>Criar minha conta</Link></>}
      </div></div>}
    </nav>
  );
}
