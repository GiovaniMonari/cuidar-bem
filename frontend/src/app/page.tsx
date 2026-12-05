'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Search, ShieldCheck, MessageCircle, ClipboardCheck, HeartHandshake, Clock3, UserRound, Star } from 'lucide-react';
import { Footer } from '@/components/Footer';

const careTypes = [
  { label: 'Idosos', value: 'cuidado_idosos' },
  { label: 'Pessoas com deficiência', value: 'cuidado_deficiencia' },
  { label: 'Enfermagem', value: 'enfermagem' },
  { label: 'Acompanhamento', value: 'companhia' },
];

export default function HomePage() {
  const [careType, setCareType] = useState(careTypes[0].value);
  const [location, setLocation] = useState('');
  const searchHref = useMemo(() => {
    const params = new URLSearchParams();
    if (careType) params.set('specialty', careType);
    if (location.trim()) params.set('city', location.trim());
    return `/cuidadores?${params.toString()}`;
  }, [careType, location]);

  return (
    <div className="home-redesign">
      <section className="home-hero">
        <div className="home-hero-image" role="img" aria-label="Cuidadora entra no quarto e uma senhora sorri para ela, sentada na cama" />
        <div className="home-hero-content">
          <div className="home-hero-copy">
            <p className="eyebrow">CUIDADO COM MAIS CLAREZA</p>
            <h1>Cuidado resolvido para quem você ama</h1>
            <p className="home-subtitle">Encontre cuidadores, compare perfis e converse antes de contratar.</p>
            <Link href="/cuidadores" className="home-primary-button">Encontrar cuidador <ArrowRight size={18} /></Link>
          </div>
        </div>
      </section>

      <section className="home-assurance">
        <div className="site-container assurance-inner">
          <div>
            <p className="eyebrow">ESCOLHA COM INFORMAÇÃO</p>
            <h2>Converse antes de decidir</h2>
          </div>
          <p>Consulte as informações disponíveis em cada perfil e esclareça suas dúvidas antes de combinar um atendimento.</p>
        </div>
      </section>

      <main>
        <section className="home-section site-container" aria-labelledby="quick-search-title">
          <div className="section-heading">
            <p className="eyebrow">ENCONTRE O CUIDADO CERTO</p>
            <h2 id="quick-search-title">Por onde começamos?</h2>
            <p>Escolha o tipo de cuidado e informe a região onde precisa de atendimento.</p>
          </div>
          <div className="quick-search-card">
            <div className="chip-list" role="group" aria-label="Tipo de cuidado">
              {careTypes.map((item) => (
                <button key={item.value} type="button" className={`choice-chip ${careType === item.value ? 'is-selected' : ''}`} aria-pressed={careType === item.value} onClick={() => setCareType(item.value)}>{item.label}</button>
              ))}
            </div>
            <div className="quick-search-controls">
              <label className="field-label" htmlFor="care-location">CEP ou bairro</label>
              <input id="care-location" value={location} onChange={(event) => setLocation(event.target.value)} placeholder="Digite um CEP, bairro ou cidade" />
              <Link className="home-search-button" href={searchHref}><Search size={18} /> Buscar cuidadores</Link>
            </div>
            <p className="search-hint">Você poderá refinar a busca com outros filtros na página de resultados.</p>
          </div>
        </section>

        <section className="home-section home-safety">
          <div className="site-container">
            <div className="section-heading">
              <p className="eyebrow">INFORMAÇÃO TRANSPARENTE</p>
              <h2>Segurança visível</h2>
              <p>Veja o que está disponível na plataforma antes de avançar.</p>
            </div>
            <div className="feature-grid">
              <article className="feature-card">
                <div className="feature-icon"><ClipboardCheck size={22} /></div>
                <h3>Verificações no perfil</h3>
                <p>Consulte os dados de verificação que estiverem disponíveis no perfil de cada profissional.</p>
              </article>
              <article className="feature-card">
                <div className="feature-icon"><HeartHandshake size={22} /></div>
                <h3>Combine com clareza</h3>
                <p>Confira as condições do atendimento e alinhe os detalhes diretamente antes de agendar.</p>
              </article>
              <article className="feature-card">
                <div className="feature-icon"><MessageCircle size={22} /></div>
                <h3>Suporte</h3>
                <p>Entre em contato com a equipe pelo e-mail <a className="underline underline-offset-4" href="mailto:contato@cuidarbem.services">contato@cuidarbem.services</a>.</p>
              </article>
            </div>
          </div>
        </section>

        <section className="home-section site-container" id="como-funciona">
          <div className="section-heading">
            <p className="eyebrow">SIMPLES E DIRETO</p>
            <h2>Como funciona</h2>
          </div>
          <div className="steps-grid">
            <article className="step-card"><span>01</span><Search size={22} /><h3>Busque</h3><p>Encontre profissionais por tipo de cuidado e região.</p></article>
            <article className="step-card"><span>02</span><UserRound size={22} /><h3>Compare</h3><p>Analise experiência, informações e avaliações disponíveis.</p></article>
            <article className="step-card"><span>03</span><Clock3 size={22} /><h3>Agende</h3><p>Alinhe os detalhes e siga com a solicitação de atendimento.</p></article>
          </div>
          <div className="home-final-cta">
            <div><h2>O próximo passo começa com uma boa escolha.</h2><p>Explore os perfis e encontre quem pode atender às necessidades da sua família.</p></div>
            <Link href="/cuidadores" className="home-primary-button">Encontrar cuidador <ArrowRight size={18} /></Link>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
