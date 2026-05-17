'use client';

import { useState, useRef } from 'react';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import { ChevronLeft, ChevronRight, Play, X, ZoomIn, Volume2, VolumeX } from 'lucide-react';
import type { ProductMedia } from '@/lib/data/catalog';

interface ProductGalleryProps {
  product: {
    name: string;
    bgColor: string;
    number?: string;
    media?: ProductMedia[];
  };
}

// Fallback placeholder when no real media is provided
function PlaceholderSlide({ bgColor, number }: { bgColor: string; number?: string }) {
  return (
    <div className="absolute inset-0 flex items-center justify-center" style={{ backgroundColor: bgColor + '18' }}>
      {number ? (
        <span className="font-display leading-none select-none" style={{ fontSize: '14rem', color: bgColor + '20' }}>
          {number}
        </span>
      ) : (
        <div className="w-32 h-32 rounded-3xl" style={{ backgroundColor: bgColor + '30' }} />
      )}
    </div>
  );
}

export function ProductGallery({ product }: ProductGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [muted, setMuted] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const media = product.media ?? [];
  const hasMedia = media.length > 0;
  const activeItem = hasMedia ? media[activeIndex] : null;

  const prev = () => setActiveIndex(i => (i - 1 + media.length) % media.length);
  const next = () => setActiveIndex(i => (i + 1) % media.length);

  return (
    <>
      <div className="space-y-3">
        {/* ── Main Viewer ── */}
        <div
          className="relative aspect-square rounded-3xl overflow-hidden border border-border bg-muted/30 group cursor-zoom-in"
          onClick={() => hasMedia && setLightboxOpen(true)}
        >
          {activeItem?.type === 'image' ? (
            <Image
              src={activeItem.src}
              alt={activeItem.alt ?? product.name}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-105"
              priority
              sizes="(max-width: 768px) 100vw, 50vw"
            />
          ) : activeItem?.type === 'video' ? (
            <video
              ref={videoRef}
              src={activeItem.src}
              poster={activeItem.poster}
              autoPlay
              loop
              muted={muted}
              playsInline
              className="w-full h-full object-cover"
              onClick={e => e.stopPropagation()}
            />
          ) : (
            <PlaceholderSlide bgColor={product.bgColor} number={product.number} />
          )}

          {/* Overlay controls */}
          <div className="absolute top-3 right-3 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
            {activeItem?.type === 'video' ? (
              <button
                onClick={e => { e.stopPropagation(); setMuted(m => !m); }}
                className="w-8 h-8 rounded-full bg-black/50 backdrop-blur-sm flex items-center justify-center text-white hover:bg-black/70 transition-colors"
                aria-label={muted ? 'Unmute' : 'Mute'}
              >
                {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
            ) : (
              <div className="w-8 h-8 rounded-full bg-black/30 backdrop-blur-sm flex items-center justify-center">
                <ZoomIn className="w-4 h-4 text-white" />
              </div>
            )}
          </div>

          {/* Video badge */}
          {activeItem?.type === 'video' && (
            <div className="absolute top-3 left-3 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/50 backdrop-blur-sm text-white text-xs font-medium">
              <Play className="w-3 h-3 fill-white" /> Video
            </div>
          )}

          {/* Arrows */}
          {media.length > 1 && (
            <>
              <button
                onClick={e => { e.stopPropagation(); prev(); }}
                className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-background/80 backdrop-blur-sm border border-border flex items-center justify-center hover:bg-background transition-colors opacity-0 group-hover:opacity-100 z-10"
                aria-label="Previous"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={e => { e.stopPropagation(); next(); }}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-background/80 backdrop-blur-sm border border-border flex items-center justify-center hover:bg-background transition-colors opacity-0 group-hover:opacity-100 z-10"
                aria-label="Next"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </>
          )}

          {/* Dot indicators */}
          {media.length > 1 && (
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
              {media.map((_, i) => (
                <button
                  key={i}
                  onClick={e => { e.stopPropagation(); setActiveIndex(i); }}
                  className={cn('rounded-full transition-all', i === activeIndex ? 'w-5 h-1.5 bg-white' : 'w-1.5 h-1.5 bg-white/50')}
                  aria-label={`Go to slide ${i + 1}`}
                />
              ))}
            </div>
          )}
        </div>

        {/* ── Thumbnails ── */}
        {media.length > 1 && (
          <div className="grid grid-cols-4 gap-2.5">
            {media.map((item, i) => (
              <button
                key={i}
                onClick={() => setActiveIndex(i)}
                className={cn(
                  'aspect-square rounded-xl border overflow-hidden transition-all relative bg-muted',
                  activeIndex === i ? 'border-primary ring-2 ring-primary/30' : 'border-border hover:border-primary/50'
                )}
                aria-label={item.alt ?? `View ${i + 1}`}
              >
                {item.type === 'image' ? (
                  <Image
                    src={item.src}
                    alt={item.alt ?? product.name}
                    fill
                    className="object-cover"
                    sizes="80px"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center" style={{ backgroundColor: product.bgColor + '25' }}>
                    {item.poster ? (
                      <Image src={item.poster} alt="Video thumbnail" fill className="object-cover" sizes="80px" />
                    ) : null}
                    <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                      <Play className="w-6 h-6 fill-white text-white" />
                    </div>
                  </div>
                )}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* ── Lightbox ── */}
      {lightboxOpen && activeItem && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center"
          onClick={() => setLightboxOpen(false)}
        >
          {/* Close */}
          <button
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white hover:bg-white/20 transition-colors z-10"
            onClick={() => setLightboxOpen(false)}
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Prev / Next in lightbox */}
          {media.length > 1 && (
            <>
              <button onClick={e => { e.stopPropagation(); prev(); }}
                className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white hover:bg-white/20 transition-colors z-10">
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button onClick={e => { e.stopPropagation(); next(); }}
                className="absolute right-14 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white hover:bg-white/20 transition-colors z-10">
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}

          <div className="max-w-4xl max-h-[85vh] w-full mx-8" onClick={e => e.stopPropagation()}>
            {activeItem.type === 'image' ? (
              <div className="relative aspect-square rounded-2xl overflow-hidden">
                <Image src={activeItem.src} alt={activeItem.alt ?? product.name} fill className="object-contain" sizes="90vw" />
              </div>
            ) : (
              <video
                src={activeItem.src}
                poster={activeItem.poster}
                controls
                autoPlay
                className="w-full rounded-2xl max-h-[85vh] object-contain"
              />
            )}
            <p className="text-white/60 text-sm text-center mt-3">
              {activeItem.alt ?? product.name} · {activeIndex + 1} / {media.length}
            </p>
          </div>
        </div>
      )}
    </>
  );
}
