import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

// Horizontal, manually-driven scroll-snap carousel: 2 items per view on small
// screens, 3 from sm up. Arrows advance exactly one column and fade out at the
// ends. Shared by the metric tiles and the UI/UX screen gallery so both slide
// identically.
export const SnapCarousel: React.FC<{
  items: React.ReactNode[];
  ariaLabel?: string;
}> = ({ items, ariaLabel }) => {
  const trackRef = React.useRef<HTMLDivElement>(null);
  const [canPrev, setCanPrev] = React.useState(false);
  const [canNext, setCanNext] = React.useState(false);

  const updateButtons = React.useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 4);
    setCanNext(el.scrollLeft < el.scrollWidth - el.clientWidth - 4);
  }, []);

  React.useEffect(() => {
    updateButtons();
    const el = trackRef.current;
    if (!el) return;
    el.addEventListener('scroll', updateButtons, { passive: true });
    window.addEventListener('resize', updateButtons);
    return () => {
      el.removeEventListener('scroll', updateButtons);
      window.removeEventListener('resize', updateButtons);
    };
  }, [updateButtons, items.length]);

  const scrollByColumn = (dir: number) => {
    const el = trackRef.current;
    if (!el) return;
    const first = el.firstElementChild as HTMLElement | null;
    const gap = 16; // matches gap-4
    const step = first ? first.offsetWidth + gap : el.clientWidth / 3;
    el.scrollBy({ left: dir * step, behavior: 'smooth' });
  };

  if (items.length === 0) return null;

  const arrowClasses =
    'absolute top-1/2 -translate-y-1/2 z-10 w-11 h-11 rounded-full bg-white/95 dark:bg-slate-800/95 border border-slate-200 dark:border-white/10 text-slate-700 dark:text-white shadow-lg flex items-center justify-center transition-opacity hover:bg-white dark:hover:bg-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 cursor-pointer';

  return (
    <div className="relative" role="group" aria-roledescription="carousel" aria-label={ariaLabel}>
      <div
        ref={trackRef}
        className="flex items-stretch gap-4 overflow-x-auto snap-x snap-mandatory scroll-smooth pt-3 pb-3 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
      >
        {items.map((item, idx) => (
          <div
            key={idx}
            className="snap-start shrink-0 grow-0 basis-[calc((100%-1rem)/2)] sm:basis-[calc((100%-2rem)/3)]"
          >
            {item}
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={() => scrollByColumn(-1)}
        aria-label="Scroll to previous items"
        className={`${arrowClasses} left-0 -translate-x-1/2 ${canPrev ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
      >
        <ChevronLeft size={18} />
      </button>
      <button
        type="button"
        onClick={() => scrollByColumn(1)}
        aria-label="Scroll to next items"
        className={`${arrowClasses} right-0 translate-x-1/2 ${canNext ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
      >
        <ChevronRight size={18} />
      </button>
    </div>
  );
};
