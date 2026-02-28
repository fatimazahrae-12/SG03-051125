import React, { useEffect, useState } from 'react';
import PrimaryButton from './PrimaryButton.jsx';

const defaultImages = [
  'https://images.unsplash.com/photo-1529333166437-7750a6dd5a70?w=1200&q=80&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1515378791036-0648a3ef77b2?w=1200&q=80&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=1200&q=80&auto=format&fit=crop',
];

function HeroSlider({
  description,
  ctaText,
  onCta,
  images = defaultImages,
  showButton = true,
  slides = [],
  className = "",
  buttonIcon = "ri-add-line",
  ctaButtons = [],
  children,
}) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setIndex((i) => (i + 1) % images.length), 4500);
    return () => clearInterval(t);
  }, [images.length]);

  // Use the first slide as the main content if slides are provided
  const currentSlide = slides.length > 0 ? slides[0] : { subtitle: description || "" };

  return (
    <div className={`hero-slider rounded-2xl overflow-hidden ${className || 'h-80'}`}>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch h-full">
        <div className="lg:col-span-9 p-6 h-full">
          <div className="bg-gradient-to-r from-purple-main to-purple-dark text-white rounded-2xl p-6 shadow-md h-full flex flex-col justify-between">
            <div className="flex items-center justify-between gap-4">
              <div className="min-w-0">
                <h2 className="text-3xl md:text-4xl font-bold truncate">Gestion des cammandes </h2>
                <p className="mt-3 text-base md:text-lg opacity-90">{currentSlide.subtitle}</p>
              </div>
              <div className="flex flex-col sm:flex-row gap-3 flex-shrink-0">
                {ctaButtons.length > 0 ? (
                  ctaButtons.map((btn, index) => (
                    <button
                      key={index}
                      onClick={btn.onClick}
                      className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-xl font-bold text-base whitespace-nowrap transition-all flex items-center space-x-2 shadow-lg min-w-max"
                    >
                      <i className={btn.icon}></i>
                      <span>{btn.text}</span>
                    </button>
                  ))
                ) : (
                  showButton &&
                  ctaText && (
                    <button
                      onClick={onCta}
                      className="bg-green-600 hover:bg-green-700 text-white px-8 py-4 rounded-2xl font-bold text-lg whitespace-nowrap transition-all flex items-center space-x-3 shadow-xl min-w-max ml-0 sm:ml-6"
                    >
                      <i className={buttonIcon}></i>
                      <span>{ctaText}</span>
                    </button>
                  )
                )}
              </div>
            </div>

            {children && (
              <div className="mt-4 bg-white/5 rounded-xl p-3 md:p-4 max-h-56 md:max-h-64 overflow-y-auto backdrop-blur-sm">
                {children}
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-3 p-4 h-full flex items-center justify-center">
          <div className="relative w-full h-44 md:h-44 lg:h-full rounded-lg overflow-hidden border border-primary/10 shadow-sm">
            {images.map((src, i) => (
              <img
                key={i}
                src={src}
                alt={`slide-${i}`}
                style={{ objectFit: 'cover' }}
                className={`absolute inset-0 w-full h-full transition-all duration-700 ease-in-out ${
                  i === index ? 'translate-x-0 opacity-100 scale-100' : 'translate-x-6 opacity-0 scale-105'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default HeroSlider;