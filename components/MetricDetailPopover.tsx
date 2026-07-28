import React from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { RichText } from '../lib/richText';
import { DUR, EASE } from '../lib/motion';

interface Position {
  left: number;
  top?: number;
  bottom?: number;
  width: number;
  maxHeight: number;
  above: boolean;
  /** Horizontal origin, as a percentage across the popover, of the trigger's centre. */
  originX: number;
}

// A description popover rendered in a portal and anchored to its trigger card.
// Because it lives on document.body it isn't clipped by the carousel's
// overflow, and being position:fixed it never affects surrounding layout.
export const MetricDetailPopover: React.FC<{
  open: boolean;
  anchorRef: React.RefObject<HTMLElement>;
  label: string;
  description: string;
  onClose: () => void;
}> = ({ open, anchorRef, label, description, onClose }) => {
  const popRef = React.useRef<HTMLDivElement>(null);
  const [pos, setPos] = React.useState<Position | null>(null);

  const compute = React.useCallback(() => {
    const el = anchorRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const margin = 12;
    const width = Math.min(320, window.innerWidth - margin * 2);
    let left = rect.left + rect.width / 2 - width / 2;
    left = Math.max(margin, Math.min(left, window.innerWidth - width - margin));

    const spaceBelow = window.innerHeight - rect.bottom;
    const spaceAbove = rect.top;
    const above = spaceBelow < 220 && spaceAbove > spaceBelow;

    // Where the trigger's centre falls across the popover's own width. When the
    // popover has been nudged away from an edge these no longer coincide, and
    // scaling from the popover's centre would make it appear to grow out of
    // empty space instead of out of the card the user just pressed.
    const originX = ((rect.left + rect.width / 2 - left) / width) * 100;
    const clampedOriginX = Math.max(0, Math.min(100, originX));

    if (above) {
      setPos({ left, bottom: window.innerHeight - rect.top + 8, width, maxHeight: spaceAbove - 16, above, originX: clampedOriginX });
    } else {
      setPos({ left, top: rect.bottom + 8, width, maxHeight: spaceBelow - 16, above, originX: clampedOriginX });
    }
  }, [anchorRef]);

  // Recompute before paint and keep the popover pinned to the card while the
  // page or carousel scrolls (scroll captured so descendant scrolls count too).
  React.useLayoutEffect(() => {
    if (!open) return;
    compute();
    window.addEventListener('scroll', compute, true);
    window.addEventListener('resize', compute);
    return () => {
      window.removeEventListener('scroll', compute, true);
      window.removeEventListener('resize', compute);
    };
  }, [open, compute]);

  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const onDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (popRef.current?.contains(target) || anchorRef.current?.contains(target)) return;
      onClose();
    };
    window.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onDown);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onDown);
    };
  }, [open, onClose, anchorRef]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {open && pos && (
        <motion.div
          ref={popRef}
          initial={{ opacity: 0, scale: 0.96, y: pos.above ? 4 : -4 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.97, transition: { duration: DUR.instant, ease: EASE.out } }}
          transition={{ duration: DUR.fast, ease: EASE.out }}
          role="dialog"
          aria-label={`${label} details`}
          style={{
            position: 'fixed',
            left: pos.left,
            top: pos.top,
            bottom: pos.bottom,
            width: pos.width,
            maxHeight: pos.maxHeight,
            zIndex: 80,
            // Scale out of the trigger, not out of the popover's own centre —
            // that is what makes the spatial link between card and detail read.
            transformOrigin: `${pos.originX}% ${pos.above ? '100%' : '0%'}`,
          }}
          className="rounded-2xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl border border-slate-200 dark:border-white/10 shadow-2xl p-4 flex flex-col text-left overflow-hidden"
        >
          <div className="flex items-start justify-between gap-2 mb-1.5">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 leading-snug">{label}</span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close details"
              className="shrink-0 -mt-1 -mr-1 p-1 rounded-full text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-white/10 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              <X size={14} />
            </button>
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line overflow-y-auto pr-1">
            <RichText text={description} />
          </p>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
};
