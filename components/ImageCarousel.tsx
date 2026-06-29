"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, ImageIcon } from "lucide-react";

interface ImageCarouselProps {
  images: string[];
  productTitle: string;
}

export default function ImageCarousel({ images, productTitle }: ImageCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);

  if (images.length === 0) {
    return (
      <div className="w-full h-full bg-slate-100 dark:bg-slate-900 flex items-center justify-center rounded-xl">
        <ImageIcon className="text-secondary-text/30 w-12 h-12" />
      </div>
    );
  }

  const nextImage = () => {
    setCurrentIndex((prev) => (prev + 1) % images.length);
  };

  const prevImage = () => {
    setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  return (
    <div className="flex flex-col gap-4 w-full h-full select-none">
      {/* Contenedor principal de la imagen */}
      <div className="relative aspect-[4/3] md:aspect-square w-full rounded-xl overflow-hidden bg-background border border-border-accent/60 flex items-center justify-center group shadow-xs">
        <img
          src={images[currentIndex]}
          alt={`${productTitle} - Imagen ${currentIndex + 1}`}
          className="w-full h-full object-cover transition-all duration-500 ease-out"
        />

        {/* Flechas de navegación */}
        {images.length > 1 && (
          <>
            <button
              onClick={prevImage}
              className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg bg-background/85 backdrop-blur-xs border border-border-accent/50 text-primary-text flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 hover:bg-background cursor-pointer active:scale-95"
              aria-label="Imagen anterior"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={nextImage}
              className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg bg-background/85 backdrop-blur-xs border border-border-accent/50 text-primary-text flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 hover:bg-background cursor-pointer active:scale-95"
              aria-label="Siguiente imagen"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </>
        )}

        {/* Indicador numérico flotante en la esquina */}
        {images.length > 1 && (
          <div className="absolute bottom-3 right-3 px-2.5 py-1 rounded-md bg-slate-950/70 text-[9px] font-extrabold text-white tracking-widest leading-none">
            {currentIndex + 1} / {images.length}
          </div>
        )}
      </div>

      {/* Miniaturas (Thumbnails) para seleccionar directamente */}
      {images.length > 1 && (
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-thin">
          {images.map((img, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentIndex(idx)}
              className={`w-14 h-14 rounded-lg overflow-hidden border-2 shrink-0 transition-all duration-300 cursor-pointer active:scale-95 ${
                currentIndex === idx
                  ? "border-[var(--accent)] shadow-sm scale-102"
                  : "border-border-accent/60 opacity-60 hover:opacity-100"
              }`}
            >
              <img
                src={img}
                alt={`${productTitle} - Miniatura ${idx + 1}`}
                className="w-full h-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
