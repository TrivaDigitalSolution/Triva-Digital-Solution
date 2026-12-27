import { useState } from 'react';
import { Image as ImageIcon } from 'lucide-react';

interface ResilientImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  loading?: 'eager' | 'lazy';
  fetchPriority?: 'high' | 'low' | 'auto';
}

export function ResilientImage({ src, alt, className = '', fallbackTitle, loading = 'lazy', fetchPriority = 'auto' }: ResilientImageProps) {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#F1F5F9] via-[#E2E8F0] to-[#CBD5E1] text-[#334155] p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <ImageIcon className="h-7 w-7 stroke-[1.5] text-[#64748B]" aria-hidden="true" />
        {fallbackTitle ? (
          <span className="font-display text-base font-semibold tracking-tight text-[#0F172A]">
            {fallbackTitle}
          </span>
        ) : null}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      loading={loading}
      decoding="async"
      fetchPriority={fetchPriority}
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
