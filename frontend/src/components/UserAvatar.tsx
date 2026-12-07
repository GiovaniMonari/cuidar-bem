'use client';

interface Props {
  name?: string;
  avatar?: string;
  size?: number;
  className?: string;
}

export function UserAvatar({ name, avatar, size = 40, className = '' }: Props) {
  const initial = name?.trim()?.charAt(0)?.toUpperCase() || '?';

  if (avatar) {
    return (
      <img
        src={avatar}
        alt={name ? `Foto de ${name}` : 'Avatar'}
        width={size}
        height={size}
        className={`rounded-full object-cover ring-2 ring-white bg-sand-100 ${className}`}
        style={{ width: size, height: size }}
      />
    );
  }

  return (
    <div
      className={`rounded-full bg-primary-100 text-primary-700 font-semibold flex items-center justify-center ring-2 ring-white ${className}`}
      style={{ width: size, height: size, fontSize: Math.max(12, size * 0.38) }}
      aria-label={name ? `Avatar de ${name}` : 'Avatar'}
    >
      {initial}
    </div>
  );
}
