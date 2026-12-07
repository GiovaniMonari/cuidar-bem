'use client';

import { Star } from 'lucide-react';

interface Props {
  rating: number;
  size?: number;
  interactive?: boolean;
  onChange?: (rating: number) => void;
  showValue?: boolean;
}

export function StarRating({ rating, size = 16, interactive = false, onChange, showValue = false }: Props) {
  return (
    <div className="flex items-center gap-1">
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => {
          const filled = star <= Math.round(rating);
          return (
            <button
              key={star}
              type="button"
              disabled={!interactive}
              onClick={() => interactive && onChange?.(star)}
              className={interactive ? 'cursor-pointer hover:scale-110 transition-transform p-0.5' : 'cursor-default'}
              aria-label={interactive ? `Avaliar com ${star} estrela${star > 1 ? 's' : ''}` : undefined}
            >
              <Star
                size={size}
                className={filled ? 'text-amber-400 fill-amber-400' : 'text-sand-300 fill-sand-200'}
                strokeWidth={1.8}
              />
            </button>
          );
        })}
      </div>
      {showValue && <span className="text-sm font-semibold text-foreground tabular-nums">{rating.toFixed(1)}</span>}
    </div>
  );
}
