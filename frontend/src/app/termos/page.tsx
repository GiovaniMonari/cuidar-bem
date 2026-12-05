'use client';

import Link from 'next/link';
import { Footer } from '@/components/Footer';
import { FileText, Shield, AlertTriangle, CheckCircle2, CreditCard, Clock3, Mail } from 'lucide-react';

const sections = [
  {
    title: '1. Descrição do serviço',
    content: <p>A CuidarBem é uma plataforma digital que conecta pessoas e famílias que procuram cuidados domiciliares a cuidadores e profissionais autônomos. A plataforma oferece recursos para busca, consulta de perfis, comunicação, agendamento e intermediação de pagamentos, conforme as funcionalidades disponíveis.</p>,
  },
  {
    title: '2. Cadastro e conta',
    content: <ul><li>É necessário ter 18 anos ou mais para criar uma conta.</li><li>Forneça informações verdadeiras e mantenha seus dados atualizados.</li><li>Você é responsável por manter a confidencialidade de sua senha e pelas atividades realizadas em sua conta.</li><li>Cada pessoa deve utilizar sua própria conta e manter correto o tipo de perfil cadastrado.</li></ul>,
  },
  {
    title: '3. Responsabilidades do cuidador',
    content: <ul><li>Manter suas informações e qualificações profissionais atualizadas.</li><li>Prestar os serviços acordados com diligência, ética e profissionalismo.</li><li>Respeitar a privacidade, a dignidade e a autonomia das pessoas atendidas.</li><li>Comunicar às pessoas envolvidas qualquer incidente ou situação de risco relacionada ao atendimento.</li></ul>,
  },
  {
    title: '4. Responsabilidades do cliente',
    content: <ul><li>Fornecer informações corretas sobre as necessidades da pessoa que receberá o cuidado.</li><li>Alinhar previamente endereço, horários, atividades e demais condições do atendimento.</li><li>Conferir as informações do profissional e esclarecer dúvidas antes de solicitar um serviço.</li><li>Realizar os pagamentos devidos conforme as condições apresentadas no fluxo de contratação.</li><li>Tratar o profissional com respeito e dignidade.</li></ul>,
  },
];

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-[#111312] text-[#F2EFE8]">
      <header className="border-b border-[#2E312E] bg-[#171A18]">
        <div className="mx-auto max-w-4xl px-5 py-12 sm:px-6">
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#1C3527] text-[#D5F1DD]"><FileText size={24}/></div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[.18em] text-[#A8C9B1]">Documento legal</p>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Termos de Uso</h1>
          <p className="mt-3 text-sm text-[#D3D0C9]">Última atualização: 04/12/2026</p>
        </div>
      </header>

      <main className="mx-auto max-w-4xl space-y-6 px-5 py-10 sm:px-6">
        <article className="rounded-2xl border border-[#2E312E] bg-[#1C1E1C] p-6 leading-7 text-[#D3D0C9] sm:p-9">
          <p>Bem-vindo à <strong className="text-[#F2EFE8]">CuidarBem</strong>. Ao acessar e utilizar a plataforma, você declara que leu estes Termos de Uso. Recomendamos a leitura integral antes de utilizar os serviços.</p>
        </article>

        {sections.map((section) => (
          <section key={section.title} className="rounded-2xl border border-[#2E312E] bg-[#1C1E1C] p-6 sm:p-8">
            <h2 className="mb-4 text-xl font-semibold text-[#F2EFE8]">{section.title}</h2>
            <div className="terms-copy space-y-3 text-[15px] leading-7 text-[#D3D0C9]">{section.content}</div>
          </section>
        ))}

        <section className="rounded-2xl border border-[#2E312E] bg-[#1C1E1C] p-6 sm:p-8">
          <div className="mb-4 flex items-center gap-3"><CreditCard className="text-[#D5F1DD]" size={22}/><h2 className="text-xl font-semibold">5. Pagamentos e taxa da plataforma</h2></div>
          <div className="space-y-4 text-[15px] leading-7 text-[#D3D0C9]">
            <p>Os pagamentos disponibilizados na plataforma são processados por meio da integração com o Mercado Pago. As formas de pagamento disponíveis, o valor total e as condições aplicáveis serão apresentados durante o checkout.</p>
            <p>Quando aplicável ao serviço contratado, o pagamento poderá permanecer retido até a conclusão do atendimento, conforme o fluxo e as condições efetivamente disponibilizados pela plataforma e pelo processador de pagamento.</p>
            <div className="rounded-xl border border-[#315A42] bg-[#1C3527] p-4 text-[#D5F1DD]"><strong>Taxa da plataforma: 10%.</strong> A taxa corresponde a 10% do valor do serviço e é deduzida do valor destinado ao cuidador, conforme as condições apresentadas na contratação.</div>
          </div>
        </section>

        <section className="rounded-2xl border border-[#6B706B] bg-[#1C1E1C] p-6 sm:p-8">
          <div className="mb-4 flex items-center gap-3"><Clock3 className="text-[#FFE5B0]" size={22}/><h2 className="text-xl font-semibold">6. Cancelamentos, reembolsos e contestações</h2></div>
          <div className="space-y-4 text-[15px] leading-7 text-[#D3D0C9]">
            <div className="flex items-center gap-2 text-[#FFE5B0]"><AlertTriangle size={18}/><strong>Política em análise</strong></div>
            <p>As regras específicas de cancelamento e reembolso estão em análise e serão detalhadas nesta seção antes da disponibilização definitiva da contratação. Não há, neste momento, promessa de prazo ou percentual de reembolso estabelecido por esta seção.</p>
            <p>O procedimento para análise de contestações e divergências relacionadas a atendimentos ou pagamentos também está em desenvolvimento. Enquanto esse procedimento não estiver disponível, entre em contato pelo canal de suporte para registrar sua solicitação.</p>
            <p>As condições aplicáveis deverão ser apresentadas de forma clara antes da confirmação de qualquer contratação paga.</p>
          </div>
        </section>

        <section className="rounded-2xl border border-[#2E312E] bg-[#1C1E1C] p-6 sm:p-8">
          <div className="mb-4 flex items-center gap-3"><Shield className="text-[#D5F1DD]" size={22}/><h2 className="text-xl font-semibold">7. Papel da plataforma e responsabilidades</h2></div>
          <div className="space-y-3 text-[15px] leading-7 text-[#D3D0C9]">
            <p>A CuidarBem disponibiliza recursos digitais para aproximar clientes e profissionais independentes. As condições específicas da prestação do serviço devem ser alinhadas entre as partes antes do atendimento.</p>
            <p>Nada nestes Termos exclui ou limita direitos ou responsabilidades que não possam ser afastados pela legislação aplicável. A plataforma tratará solicitações e ocorrências conforme suas responsabilidades legais e os recursos efetivamente disponíveis.</p>
          </div>
        </section>

        <section className="rounded-2xl border border-[#2E312E] bg-[#1C1E1C] p-6 sm:p-8">
          <h2 className="mb-3 text-xl font-semibold">8. Alterações destes Termos</h2>
          <p className="text-[15px] leading-7 text-[#D3D0C9]">Estes Termos poderão ser atualizados para refletir mudanças na plataforma, nos serviços ou nas exigências legais. A versão vigente ficará disponível nesta página. Quando necessário, alterações relevantes serão comunicadas pelos canais disponíveis na plataforma.</p>
        </section>

        <section className="rounded-2xl border border-[#2E312E] bg-[#1C1E1C] p-6 sm:p-8">
          <div className="mb-3 flex items-center gap-2"><Mail className="text-[#D5F1DD]" size={19}/><h2 className="text-lg font-semibold">Dúvidas e suporte</h2></div>
          <p className="text-sm leading-6 text-[#D3D0C9]">E-mail: <a className="font-medium text-[#F2EFE8] underline underline-offset-4" href="mailto:contato@cuidarbem.services">contato@cuidarbem.services</a></p>
          <p className="mt-2 text-sm text-[#D3D0C9]">Atendimento: das 08h às 18h.</p>
          <p className="mt-4 text-sm text-[#AAA79F]">Consulte também a <Link className="underline underline-offset-4" href="/privacidade">Política de Privacidade</Link> e a página de <Link className="underline underline-offset-4" href="/seguranca">Segurança</Link>.</p>
        </section>
      </main>
      <Footer/>
      <style jsx global>{`
        .terms-copy ul { list-style: disc; padding-left: 1.35rem; }
        .terms-copy li { padding-left: .25rem; margin: .4rem 0; }
        .terms-copy li::marker { color: #A8C9B1; }
      `}</style>
    </div>
  );
}
