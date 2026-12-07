'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { api } from '@/services/api';
import { CaregiverCard } from '@/components/CaregiverCard';
import { Footer } from '@/components/Footer';
import { Heart, Loader2, Search, ArrowRight } from 'lucide-react';
import { useFavorites } from '../hooks/useFavorites';
import { Button } from '@/components/ui/button';

export default function FavoritosPage() {
  const [caregivers, setCaregivers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { removeFavorite, refresh } = useFavorites();

  const fetchFavorites = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await api.getFavoriteCaregivers();
      const validCaregivers = data.filter((item: any) => item && item._id);
      setCaregivers(validCaregivers);
    } catch (err) {
      console.error('Erro ao buscar favoritos:', err);
      setError('Não foi possível carregar seus favoritos.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchFavorites();
  }, [fetchFavorites]);

  const handleRemoveFavorite = async (caregiverId: string) => {
    await removeFavorite(caregiverId);
    setCaregivers((prev) => prev.filter((c) => c._id !== caregiverId));
  };

  const handleRefresh = () => {
    refresh();
    fetchFavorites();
  };

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-72px)] flex flex-col items-center justify-center bg-background gap-4">
        <div className="w-12 h-12 rounded-2xl bg-primary-50 text-primary-600 flex items-center justify-center">
          <Loader2 className="w-6 h-6 animate-spin" />
        </div>
        <p className="text-muted-foreground font-medium">Carregando seus favoritos...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <div className="bg-sand-50/60 border-b border-sand-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-14">
          <span className="section-eyebrow bg-white text-primary-700 border border-primary-100 mb-5">
            <Heart className="w-3.5 h-3.5" /> Sua lista
          </span>
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6">
            <div>
              <h1 className="font-display text-4xl sm:text-5xl font-semibold text-foreground tracking-tight">
                Cuidadores favoritos
              </h1>
              <p className="mt-3 text-lg text-muted-foreground max-w-2xl leading-relaxed">
                Profissionais que você salvou para encontrar com facilidade quando precisar.
              </p>
            </div>
            {caregivers.length > 0 && (
              <p className="text-sm font-medium text-muted-foreground bg-white border border-sand-200 px-4 py-2 rounded-xl self-start">
                {caregivers.length} {caregivers.length === 1 ? 'profissional salvo' : 'profissionais salvos'}
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="flex-1">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
          {error ? (
            <div className="bg-white rounded-2xl border border-sand-200 p-10 text-center max-w-lg mx-auto">
              <p className="text-foreground font-semibold mb-2">Algo não saiu como esperado</p>
              <p className="text-muted-foreground mb-6">{error}</p>
              <Button onClick={fetchFavorites} className="rounded-xl">Tentar novamente</Button>
            </div>
          ) : caregivers.length === 0 ? (
            <div className="bg-white rounded-3xl border border-sand-200 p-10 sm:p-14 text-center max-w-2xl mx-auto">
              <div className="w-16 h-16 rounded-2xl bg-primary-50 text-primary-600 flex items-center justify-center mx-auto mb-6">
                <Heart className="w-7 h-7" />
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-foreground tracking-tight">
                Você ainda não salvou nenhum cuidador
              </h2>
              <p className="text-muted-foreground mt-3 leading-relaxed max-w-md mx-auto">
                Ao encontrar um profissional que transmita confiança, toque no coração para guardá-lo aqui.
              </p>
              <Link
                href="/cuidadores"
                className="inline-flex items-center gap-2 mt-8 px-6 py-3 rounded-xl bg-primary-600 text-white font-semibold hover:bg-primary-700 transition-colors"
              >
                <Search className="w-4 h-4" />
                Encontrar cuidadores
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {caregivers.map((caregiver) => (
                <CaregiverCard
                  key={caregiver._id}
                  caregiver={caregiver}
                  isFavorited={true}
                  onToggleFavorite={handleRemoveFavorite}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      <Footer />
    </div>
  );
}
