'use client';

import Link from 'next/link';
import { SPECIALTIES } from '@/types';
import { StarRating } from './StarRating';
import { UserAvatar } from './UserAvatar';
import { MapPin, Clock, Award, ArrowRight, Heart, BadgeCheck } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Props {
  caregiver: any;
  isFavorited: boolean;
  onToggleFavorite: (caregiverId: string) => void;
}

export function CaregiverCard({ caregiver, isFavorited, onToggleFavorite }: Props) {
  if (!caregiver || !caregiver._id) return null;

  const user = caregiver?.userId || caregiver?.user || caregiver;
  const rating = Number(caregiver?.rating) || 0;
  const reviewCount = Number(caregiver?.reviewCount) || 0;
  const bio = caregiver?.bio || 'Profissional dedicado(a) ao cuidado com atenção e respeito.';
  const experienceYears = Number(caregiver?.experienceYears) || 0;
  const hourlyRate = Number(caregiver?.hourlyRate) || 0;
  const certificationsCount = Array.isArray(caregiver?.certifications)
    ? caregiver.certifications.length
    : 0;
  const caregiverId = caregiver._id || caregiver.id;
  const isVerified = caregiver?.professionalVerification?.status === 'approved';
  const location = [caregiver.city, caregiver.state].filter(Boolean).join(', ');

  const handleFavoriteClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    onToggleFavorite(caregiverId);
  };

  return (
    <Link href={`/cuidadores/${caregiverId}`} className="block h-full group">
      <article className="card-hover h-full flex flex-col p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-start gap-4 min-w-0">
            <div className="relative shrink-0">
              <UserAvatar
                name={user?.name}
                avatar={user?.avatar}
                size={64}
                className="rounded-2xl"
              />
              {isVerified && (
                <span className="absolute -bottom-1 -right-1 w-6 h-6 bg-card rounded-full flex items-center justify-center shadow-sm ring-1 ring-border/60">
                  <BadgeCheck className="w-4 h-4 text-primary-600" />
                </span>
              )}
            </div>
            <div className="min-w-0 pt-0.5">
              <h3 className="font-display font-semibold text-[1.2rem] leading-tight text-foreground truncate group-hover:text-primary-700 transition-colors">
                {user?.name || 'Cuidador(a)'}
              </h3>
              <div className="flex items-center gap-1.5 text-sm text-muted-foreground mt-1.5">
                <MapPin className="w-3.5 h-3.5 shrink-0 text-primary-500" />
                <span className="truncate">{location || 'Localização a combinar'}</span>
              </div>
              <div className="flex items-center gap-2 mt-2">
                <StarRating rating={rating} size={14} />
                <span className="text-sm font-semibold text-foreground tabular-nums">{rating.toFixed(1)}</span>
                <span className="text-xs text-muted-foreground">({reviewCount} {reviewCount === 1 ? 'avaliação' : 'avaliações'})</span>
              </div>
            </div>
          </div>

          <button
            onClick={handleFavoriteClick}
            className={cn(
              "shrink-0 inline-flex items-center justify-center w-10 h-10 rounded-xl border transition-all",
              isFavorited
                ? "bg-rose-50 border-rose-100 text-rose-500"
                : "bg-card border-sand-200 text-muted-foreground hover:text-rose-500 hover:border-rose-100 hover:bg-rose-50"
            )}
            aria-label={isFavorited ? 'Remover dos favoritos' : 'Salvar nos favoritos'}
            title={isFavorited ? 'Remover dos favoritos' : 'Salvar nos favoritos'}
          >
            <Heart className={cn("w-[18px] h-[18px]", isFavorited && "fill-current")} />
          </button>
        </div>

        <p className="text-[15px] text-muted-foreground leading-relaxed line-clamp-2 mb-4 flex-1">
          {bio}
        </p>

        <div className="flex flex-wrap gap-1.5 mb-5">
          {(caregiver.specialties || []).slice(0, 3).map((spec: string) => (
            <span
              key={spec}
              className="inline-flex items-center text-xs bg-primary-50 text-primary-700 px-2.5 py-1.5 rounded-lg font-medium border border-primary-100/60"
            >
              {SPECIALTIES[spec] || spec}
            </span>
          ))}
          {(caregiver.specialties?.length || 0) > 3 && (
            <span className="inline-flex items-center text-xs bg-sand-100 text-muted-foreground px-2.5 py-1.5 rounded-lg font-medium">
              +{(caregiver.specialties.length || 0) - 3}
            </span>
          )}
        </div>

        <div className="flex items-center justify-between gap-4 pt-4 border-t border-sand-200">
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-primary-500" />
              {experienceYears} {experienceYears === 1 ? 'ano' : 'anos'}
            </span>
            {certificationsCount > 0 && (
              <span className="inline-flex items-center gap-1.5">
                <Award className="w-4 h-4 text-primary-500" />
                {certificationsCount} cert.
              </span>
            )}
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-[11px] uppercase tracking-wide text-muted-foreground font-semibold">a partir de</p>
              <p className="text-primary-700 font-bold text-lg leading-tight tabular-nums">
                R$ {hourlyRate}<span className="text-sm font-semibold text-muted-foreground">/h</span>
              </p>
            </div>
            <span className="w-9 h-9 rounded-xl bg-sand-100 text-primary-700 flex items-center justify-center group-hover:bg-primary-600 group-hover:text-white transition-colors">
              <ArrowRight className="w-4 h-4" />
            </span>
          </div>
        </div>
      </article>
    </Link>
  );
}
