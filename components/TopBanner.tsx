
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useApp } from '../context/AppContext';
import { ChevronLeft, ChevronRight, ImageOff, Loader2 } from 'lucide-react';

const TopBanner: React.FC = () => {
  const { banners } = useApp();
  const activeBanners = banners.filter(b => b.active);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [imageErrors, setImageErrors] = useState<Record<string, boolean>>({});
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);

  // Minimum swipe distance (in px)
  const minSwipeDistance = 50;

  const nextSlide = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % activeBanners.length);
  }, [activeBanners.length]);

  const prevSlide = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + activeBanners.length) % activeBanners.length);
  }, [activeBanners.length]);

  // Auto-play logic
  useEffect(() => {
    if (activeBanners.length <= 1 || isHovered) return;

    const interval = setInterval(() => {
      nextSlide();
    }, 4000); // 4 seconds per slide

    return () => clearInterval(interval);
  }, [activeBanners.length, isHovered, nextSlide]);

  // Touch handlers for swipe
  const onTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const onTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const onTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > minSwipeDistance;
    const isRightSwipe = distance < -minSwipeDistance;

    if (isLeftSwipe) {
      nextSlide();
    }
    if (isRightSwipe) {
      prevSlide();
    }
  };

  const handleImageError = (id: string) => {
    setImageErrors(prev => ({ ...prev, [id]: true }));
  };

  if (activeBanners.length === 0) return null;

  return (
    <div 
      className="w-full bg-gray-100 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 relative group overflow-hidden"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
    >
      {/* 
         Responsive Container 
         - Mobile: 16/9 aspect ratio, min-height 200px
         - Tablet: 16/5 aspect ratio
         - Desktop: 21/6 aspect ratio, max-height 350px
      */}
      <div className="relative w-full aspect-[16/9] sm:aspect-[16/6] md:aspect-[21/6] max-h-[400px] min-h-[200px]">
        
        {activeBanners.map((banner, index) => {
          const isActive = index === currentIndex;
          const hasError = imageErrors[banner.id];

          return (
            <div 
              key={banner.id}
              className={`absolute inset-0 transition-all duration-700 ease-in-out ${
                isActive ? 'opacity-100 visible z-10' : 'opacity-0 invisible z-0'
              }`}
            >
              {hasError ? (
                <div className="w-full h-full flex flex-col items-center justify-center bg-gray-200 dark:bg-gray-800 text-gray-400">
                  <ImageOff size={48} className="mb-2" />
                  <span className="text-sm font-medium">Image unavailable</span>
                </div>
              ) : (
                <>
                   <img 
                    src={banner.imageUrl} 
                    alt={`Promotional Banner ${index + 1}`} 
                    className="w-full h-full object-cover object-center"
                    onError={() => handleImageError(banner.id)}
                    loading={index === 0 ? "eager" : "lazy"}
                  />
                  {/* Optional Overlay Gradient for text visibility if you add text later */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent opacity-50 pointer-events-none"></div>
                </>
              )}
            </div>
          );
        })}

        {/* Navigation Arrows - Visible on Hover or Touch */}
        {activeBanners.length > 1 && (
          <>
            <button 
              onClick={(e) => { e.stopPropagation(); prevSlide(); }}
              className="absolute left-2 md:left-4 top-1/2 -translate-y-1/2 z-20 bg-black/30 hover:bg-black/60 text-white p-2 rounded-full backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300 focus:opacity-100"
              aria-label="Previous slide"
            >
              <ChevronLeft size={24} />
            </button>

            <button 
              onClick={(e) => { e.stopPropagation(); nextSlide(); }}
              className="absolute right-2 md:right-4 top-1/2 -translate-y-1/2 z-20 bg-black/30 hover:bg-black/60 text-white p-2 rounded-full backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300 focus:opacity-100"
              aria-label="Next slide"
            >
              <ChevronRight size={24} />
            </button>
          </>
        )}

        {/* Dot Indicators */}
        {activeBanners.length > 1 && (
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex space-x-2">
            {activeBanners.map((_, index) => (
              <button
                key={index}
                onClick={(e) => { e.stopPropagation(); setCurrentIndex(index); }}
                className={`h-2 rounded-full transition-all duration-300 shadow-sm ${
                  index === currentIndex 
                    ? 'bg-white w-8' 
                    : 'bg-white/50 hover:bg-white/80 w-2'
                }`}
                aria-label={`Go to slide ${index + 1}`}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default TopBanner;
