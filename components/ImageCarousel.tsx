import React from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight, ZoomIn } from 'lucide-react';

interface ImageCarouselProps {
  images: string[];
  /** Called when the active slide is activated (e.g. to open a lightbox). */
  onImageClick?: (img: string) => void;
  /** Builds the alt text / aria-label for slide `idx`. */
  alt?: (idx: number) => string;
  /** Dwell time per slide in ms before auto-advancing. */
  interval?: number;
  /** How the image fills the frame. Use 'contain' for charts/diagrams. */
  fit?: 'cover' | 'contain';
  /** Per-slide title/caption, shown so viewers know what each slide is. */
  captionFor?: (idx: number) => { title?: string; caption?: string } | undefined;
  /** Where the slide title sits relative to the image. Caption always sits below. */
  titlePosition?: 'above' | 'below';
}

// Gentle crossfade: the outgoing and incoming slides overlap and fade through
// each other, with a whisper of scale so the change feels soft rather than hard.
const fadeVariants = {
  enter: { opacity: 0, scale: 1.015 },
  center: { opacity: 1, scale: 1 },
  exit: { opacity: 0, scale: 1.015 },
};

export const ImageCarousel: React.FC<ImageCarouselProps> = ({
  images,
  onImageClick,
  alt = (i) => `Slide ${i + 1}`,
  interval = 2800,
  fit = 'cover',
  captionFor,
  titlePosition = 'below',
}) => {
  const reduce = useReducedMotion();
  const [index, setIndex] = React.useState(0);
  const [paused, setPaused] = React.useState(false);

  const count = images.length;
  const active = ((index % count) + count) % count; // safe modulo for negatives

  const paginate = React.useCallback((dir: number) => {
    setIndex((i) => i + dir);
  }, []);

  const goTo = React.useCallback((target: number) => {
    setIndex(target);
  }, []);

  // Auto-advance, paused on hover/focus and disabled when the user prefers
  // reduced motion. The timer restarts whenever the active slide changes so a
  // manual navigation gives a full dwell before the next auto-advance.
  React.useEffect(() => {
    if (paused || reduce || count <= 1) return;
    const id = window.setInterval(() => paginate(1), interval);
    return () => window.clearInterval(id);
  }, [paused, reduce, count, interval, paginate, index]);

  if (count === 0) return null;

  const currentImg = images[active];
  const caption = captionFor?.(active);
  const imgFit = fit === 'contain' ? 'object-contain' : 'object-cover';

  const hasAnyTitle = !!captionFor && images.some((_, i) => captionFor(i)?.title);
  const hasAnyCaption = !!captionFor && images.some((_, i) => captionFor(i)?.caption);
  const showTitleAbove = titlePosition === 'above' && hasAnyTitle;
  // Below the image we show the caption always, plus the title when it isn't pinned above.
  const showBelow = (titlePosition === 'below' && hasAnyTitle) || hasAnyCaption;

  return (
    <div
      className="relative group/carousel"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      role="group"
      aria-roledescription="carousel"
      aria-label="Image gallery"
    >
      {/* Title pinned above the carousel, centered. */}
      {showTitleAbove && (
        <div className="mb-3 min-h-[1.75rem] text-center">
          <AnimatePresence mode="wait" initial={false}>
            <motion.h4
              key={active}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: reduce ? 0 : 0.25 }}
              className="text-sm font-semibold text-slate-900 dark:text-white leading-snug"
            >
              {caption?.title}
            </motion.h4>
          </AnimatePresence>
        </div>
      )}

      <div className="relative aspect-video rounded-2xl overflow-hidden border border-slate-200 dark:border-white/5 shadow-lg bg-slate-100/50 dark:bg-white/[0.02]">
        <AnimatePresence initial={false} mode="sync">
          <motion.button
            key={active}
            type="button"
            variants={fadeVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{
              opacity: { duration: reduce ? 0 : 0.8, ease: 'easeInOut' },
              scale: { duration: reduce ? 0 : 0.8, ease: 'easeInOut' },
            }}
            onClick={() => onImageClick?.(currentImg)}
            aria-label={`View larger: ${alt(active)}`}
            className={`absolute inset-0 w-full h-full cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-500 ${fit === 'contain' ? 'p-3' : ''}`}
          >
            <img src={currentImg} alt={alt(active)} className={`w-full h-full ${imgFit} ${fit === 'contain' ? 'rounded-xl' : ''}`} />
            <span className="absolute inset-0 bg-black/40 opacity-0 group-hover/carousel:opacity-100 transition-opacity flex items-center justify-center">
              <ZoomIn size={20} className="text-white" />
            </span>
          </motion.button>
        </AnimatePresence>

        {/* Gradient scrim so controls stay legible over any image. */}
        <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/40 to-transparent pointer-events-none" />

        {count > 1 && (
          <>
            <button
              type="button"
              onClick={() => paginate(-1)}
              aria-label="Previous image"
              className="absolute left-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-black/45 hover:bg-black/65 text-white flex items-center justify-center transition-colors opacity-0 group-hover/carousel:opacity-100 focus:opacity-100 hover-reveal focus:outline-none focus-visible:ring-2 focus-visible:ring-white cursor-pointer"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              onClick={() => paginate(1)}
              aria-label="Next image"
              className="absolute right-3 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-black/45 hover:bg-black/65 text-white flex items-center justify-center transition-colors opacity-0 group-hover/carousel:opacity-100 focus:opacity-100 hover-reveal focus:outline-none focus-visible:ring-2 focus-visible:ring-white cursor-pointer"
            >
              <ChevronRight size={18} />
            </button>

            {/* Dot indicators */}
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-2">
              {images.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => goTo(i)}
                  aria-label={`Go to image ${i + 1}`}
                  aria-current={i === active}
                  className={`tap-target tap-target-y h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                    i === active ? 'w-6 bg-white' : 'w-1.5 bg-white/50 hover:bg-white/80'
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* Per-slide caption (and title when not pinned above), synced to the active slide. */}
      {showBelow && (
        <div className="mt-3 min-h-[2.5rem]">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={active}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: reduce ? 0 : 0.25 }}
            >
              {titlePosition === 'below' && caption?.title && (
                <h4 className="text-sm font-semibold text-slate-900 dark:text-white leading-snug">{caption.title}</h4>
              )}
              {caption?.caption && (
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mt-0.5">{caption.caption}</p>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      )}
    </div>
  );
};
