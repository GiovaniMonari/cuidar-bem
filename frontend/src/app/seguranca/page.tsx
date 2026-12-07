'use client';

import Link from 'next/link';
import { Footer } from '@/components/Footer';
import { Shield, Lock, CreditCard, FileCheck2, Mail, AlertTriangle, ArrowRight, Info, Clock3 } from 'lucide-react';

const CONTACT = 'contato@cuidarbem.services';

const items = [
  { icon: Lock, title: 'Acesso à conta', text: 'O acesso às áreas autenticadas utiliza autenticação por token. Proteja sua senha e encerre a sessão ao usar dispositivos compartilhados.' },
  { icon: CreditCard, title: 'Pagamentos', text: 'Os pagamentos da plataforma utilizam a integração com o Mercado Pago. Confira o valor, as condições e o status apresentados no checkout antes de concluir.' },
  { icon: FileCheck2, title: 'Verificação profissional', text: 'Os recursos de análise e apresentação de verificações profissionais estão em desenvolvimento. Não considere documentos enviados como aprovação ou validação concluída.' },
];

export default function SecurityPage() {
  return (
    <div className="cb-security-page min-h-screen bg-[#111312] text-[#F2EFE8]">
      <header className="border-b border-[#2E312E] bg-[#171A18]">
        <div className="mx-auto max-w-5xl px-5 py-14 sm:px-6">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#1C3527] text-[#D5F1DD]"><Shield size={24}/></div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[.18em] text-[#A8C9B1]">Transparência e cuidado</p>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Segurança e proteção</h1>
          <p className="mt-3 max-w-2xl text-base leading-7 text-[#D3D0C9]">Conheça os recursos disponíveis e saiba como entrar em contato para comunicar uma preocupação.</p>
        </div>
      </header>
      <main className="mx-auto max-w-5xl space-y-10 px-5 py-10 sm:px-6">
        <section className="grid gap-4 md:grid-cols-3">
          {items.map(({icon: Icon,title,text}) => (
            <article key={title} className="rounded-2xl border border-[#2E312E] bg-[#1C1E1C] p-6">
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-[#292D2A] text-[#D5F1DD]"><Icon size={21}/></div>
              <h2 className="mb-2 text-lg font-semibold">{title}</h2>
              <p className="text-sm leading-6 text-[#D3D0C9]">{text}</p>
            </article>
          ))}
        </section>
        <section className="rounded-2xl border border-[#6B706B] bg-[#1C1E1C] p-5 sm:p-7">
          <div className="flex items-start gap-3">
            <Info className="mt-1 shrink-0 text-[#D5F1DD]" size={20}/>
            <div><h2 className="text-lg font-semibold">Verificações em desenvolvimento</h2><p className="mt-2 text-sm leading-6 text-[#D3D0C9]">A experiência de verificação de profissionais está em desenvolvimento. Até que os processos estejam disponíveis e concluídos, a plataforma não declara que antecedentes criminais foram consultados nem que uma verificação foi aprovada apenas pelo envio de documentos.</p></div>
          </div>
        </section>
        <section className="grid gap-4 md:grid-cols-2">
          <article className="rounded-2xl border border-[#2E312E] bg-[#1C1E1C] p-6">
            <div className="mb-3 flex items-center gap-2 text-[#D5F1DD]"><Mail size={19}/><h2 className="font-semibold text-[#F2EFE8]">Solicitações sobre dados pessoais</h2></div>
            <p className="mb-5 text-sm leading-6 text-[#D3D0C9]">Para solicitar acesso, correção ou outras providências relacionadas aos seus dados pessoais, escreva para nosso canal de contato. Não inclua senhas ou dados financeiros completos.</p>
            <a className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-[#F2EFE8] px-5 py-3 text-sm font-semibold text-[#121311] hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D5F1DD]" href={`mailto:${CONTACT}?subject=Solicita%C3%A7%C3%A3o%20LGPD%20-%20CuidarBem`}>Solicitar atendimento LGPD <ArrowRight size={16}/></a>
          </article>
          <article className="rounded-2xl border border-[#2E312E] bg-[#1C1E1C] p-6">
            <div className="mb-3 flex items-center gap-2 text-[#FFD9A8]"><AlertTriangle size={19}/><h2 className="font-semibold text-[#F2EFE8]">Reportar problema de segurança</h2></div>
            <p className="mb-5 text-sm leading-6 text-[#D3D0C9]">Encontrou uma vulnerabilidade, comportamento suspeito ou possível exposição de dados? Envie uma descrição pelo canal de contato para avaliação.</p>
            <a className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-[#6B706B] px-5 py-3 text-sm font-semibold text-[#F2EFE8] hover:bg-[#292D2A] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D5F1DD]" href={`mailto:${CONTACT}?subject=Relato%20de%20seguran%C3%A7a%20-%20CuidarBem`}>Reportar problema <ArrowRight size={16}/></a>
          </article>
        </section>
        <section className="flex items-start gap-3 rounded-2xl border border-[#2E312E] bg-[#1C1E1C] p-5">
          <Clock3 className="mt-1 text-[#D5F1DD]" size={20}/>
          <div><h2 className="font-semibold">Horário de atendimento</h2><p className="mt-1 text-sm text-[#D3D0C9]">Das 08h às 18h, pelo e-mail <a className="underline underline-offset-4" href={`mailto:${CONTACT}`}>{CONTACT}</a>.</p></div>
        </section>
        <p className="text-sm text-[#AAA79F]">Consulte também a <Link className="underline underline-offset-4 hover:text-[#F2EFE8]" href="/privacidade">Política de Privacidade</Link> e os <Link className="underline underline-offset-4 hover:text-[#F2EFE8]" href="/termos">Termos de Uso</Link>.</p>
      </main>
      <Footer/>
    </div>
  );
}
