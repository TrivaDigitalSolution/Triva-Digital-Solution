import { useEffect } from 'react';
import { ExternalLink, Play, X } from 'lucide-react';
import type { VideoItem } from '../types';
import { ResilientImage } from './ResilientImage';

interface VideoModalProps {
  video: VideoItem | null;
  onClose: () => void;
}

export function VideoModal({ video, onClose }: VideoModalProps) {
  useEffect(() => {
    if (!video) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [video, onClose]);

  if (!video) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F1A17]/80 p-4 backdrop-blur-xs sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={video.title}
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative aspect-video w-full bg-[#0F1A17]">
          {video.youtubeId ? (
            <iframe
              src={`https://www.youtube.com/embed/${video.youtubeId}?autoplay=0&rel=0`}
              title={video.title}
              className="h-full w-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : (
            <>
              <ResilientImage
                src={video.thumbnailUrl}
                alt={video.title}
                fallbackTitle={video.title}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-t from-black/75 via-black/35 to-transparent p-6 text-center text-white">
                <a
                  href={video.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#0F6B54] text-white transition-transform hover:scale-105 hover:bg-[#0B5442]"
                  aria-label="Putar di YouTube"
                >
                  <Play className="h-6 w-6 translate-x-0.5 fill-current" aria-hidden="true" />
                </a>
                <span className="mt-3 text-xs font-medium text-slate-200">
                  Klik untuk membuka video langsung di YouTube
                </span>
              </div>
            </>
          )}

          <button
            type="button"
            onClick={onClose}
            className="absolute right-3 top-3 inline-flex h-10 w-10 items-center justify-center rounded-full bg-black/60 text-white transition-colors hover:bg-black/85"
            aria-label="Tutup jendela video"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex flex-col gap-4 p-6 sm:p-7">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B]">
            {video.viewsLabel ? <span>{video.viewsLabel}</span> : null}
            {video.viewsLabel && video.duration ? <span aria-hidden="true">·</span> : null}
            {video.duration ? <span className="font-mono tabular-nums">{video.duration}</span> : null}
            {video.publishedLabel ? (
              <>
                <span aria-hidden="true">·</span>
                <span>{video.publishedLabel}</span>
              </>
            ) : null}
          </div>

          <h3 className="font-display text-xl font-bold tracking-tight text-[#0F1A17] sm:text-2xl">
            {video.title}
          </h3>

          {video.summary ? (
            <p className="max-w-[68ch] text-sm leading-relaxed text-[#475569]">{video.summary}</p>
          ) : null}

          <div className="mt-2 flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E6E1] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-[#E2E6E1] px-4 py-2 text-sm font-medium text-[#334155] transition-colors hover:bg-[#F8FAFC] whitespace-nowrap shrink-0"
            >
              Tutup
            </button>
            <a
              href={video.youtubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg bg-[#0F6B54] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#0B5442] whitespace-nowrap shrink-0"
            >
              <span>Tonton di YouTube</span>
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
