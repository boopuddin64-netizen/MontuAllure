import React, { useEffect, useRef, useState } from 'react';
import { Crosshair, LayoutDashboard, Moon, Sun, X } from 'lucide-react';
import { AdminTabId } from '../types/boutique';

interface AdminCursorOverlayProps {
  active: boolean;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onExit: () => void;
  onOpenConsole: (tab?: AdminTabId, productId?: string) => void;
}

interface HoveredTarget {
  rect: DOMRect;
  section: AdminTabId;
  productId?: string;
  label: string;
  hint: string;
  element: HTMLElement;
}

const VALID_TABS: AdminTabId[] = [
  'audit',
  'products',
  'sections',
  'about',
  'delivery',
  'contact',
  'orders',
];

function resolveTargetElement(node: EventTarget | null): HTMLElement | null {
  if (!(node instanceof Element)) return null;
  if (node.closest('[data-admin-ignore="true"]')) return null;

  // Prefer the most specific product or section ancestor
  const productEl = node.closest<HTMLElement>('[data-admin-product-id]');
  if (productEl) return productEl;

  const sectionEl = node.closest<HTMLElement>('[data-admin-section]');
  if (sectionEl) return sectionEl;

  return null;
}

export const AdminCursorOverlay: React.FC<AdminCursorOverlayProps> = ({
  active,
  theme,
  onToggleTheme,
  onExit,
  onOpenConsole,
}) => {
  const [hovered, setHovered] = useState<HoveredTarget | null>(null);
  const [pointerPos, setPointerPos] = useState<{ x: number; y: number } | null>(null);
  const [targetCount, setTargetCount] = useState<number>(0);
  const activeElementRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!active) {
      setHovered(null);
      setPointerPos(null);
      activeElementRef.current = null;
      document.body.style.cursor = '';
      return;
    }

    document.body.style.cursor = 'crosshair';

    const countNodes = () => {
      const nodes = document.querySelectorAll('[data-admin-section], [data-admin-product-id]');
      setTargetCount(nodes.length);
    };
    countNodes();

    const buildTarget = (el: HTMLElement): HoveredTarget => {
      const rawTab = el.getAttribute('data-admin-section') || 'audit';
      const section: AdminTabId = VALID_TABS.includes(rawTab as AdminTabId)
        ? (rawTab as AdminTabId)
        : 'audit';
      return {
        rect: el.getBoundingClientRect(),
        section,
        productId: el.getAttribute('data-admin-product-id') || undefined,
        label: el.getAttribute('data-admin-label') || 'Editable Section',
        hint: el.getAttribute('data-admin-hint') || 'Click to edit',
        element: el,
      };
    };

    const handlePointerMove = (e: PointerEvent) => {
      setPointerPos({ x: e.clientX, y: e.clientY });
      const targetEl = resolveTargetElement(e.target);
      if (!targetEl) {
        activeElementRef.current = null;
        setHovered(null);
        return;
      }
      activeElementRef.current = targetEl;
      setHovered(buildTarget(targetEl));
    };

    const handleScrollOrResize = () => {
      const el = activeElementRef.current;
      if (!el || !document.body.contains(el)) {
        setHovered(null);
        return;
      }
      setHovered(buildTarget(el));
    };

    const handleClickCapture = (e: MouseEvent) => {
      const targetEl = resolveTargetElement(e.target);
      if (!targetEl) return;

      e.preventDefault();
      e.stopPropagation();

      const info = buildTarget(targetEl);
      onOpenConsole(info.section, info.productId);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onExit();
      }
    };

    document.addEventListener('pointermove', handlePointerMove, true);
    document.addEventListener('click', handleClickCapture, true);
    window.addEventListener('scroll', handleScrollOrResize, { passive: true, capture: true });
    window.addEventListener('resize', handleScrollOrResize, { passive: true });
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.cursor = '';
      document.removeEventListener('pointermove', handlePointerMove, true);
      document.removeEventListener('click', handleClickCapture, true);
      window.removeEventListener('scroll', handleScrollOrResize, true);
      window.removeEventListener('resize', handleScrollOrResize);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [active, onExit, onOpenConsole]);

  if (!active) return null;

  const badgeWidth = 240;
  const clampedX =
    pointerPos !== null
      ? Math.min(Math.max(12, pointerPos.x + 18), window.innerWidth - badgeWidth - 12)
      : 16;
  const clampedY =
    pointerPos !== null
      ? pointerPos.y + 70 > window.innerHeight
        ? Math.max(12, pointerPos.y - 54)
        : pointerPos.y + 18
      : 16;

  return (
    <>
      {/* Precision Highlight Frame over hovered section or product */}
      {hovered && (
        <div
          aria-hidden="true"
          data-admin-ignore="true"
          className="fixed z-[55] pointer-events-none transition-[transform,width,height] duration-75 ease-out"
          style={{
            top: 0,
            left: 0,
            width: Math.max(0, hovered.rect.width),
            height: Math.max(0, hovered.rect.height),
            transform: `translate3d(${hovered.rect.left}px, ${hovered.rect.top}px, 0)`,
            border: '1.5px solid #C6A667',
            backgroundColor: 'rgba(198, 166, 103, 0.08)',
            boxShadow: 'inset 0 0 0 1px rgba(20, 19, 17, 0.18)',
          }}
        >
          {/* Architectural corner brackets */}
          <span className="absolute -top-[2px] -left-[2px] w-3 h-3 border-t-2 border-l-2 border-[#141311]" />
          <span className="absolute -top-[2px] -right-[2px] w-3 h-3 border-t-2 border-r-2 border-[#141311]" />
          <span className="absolute -bottom-[2px] -left-[2px] w-3 h-3 border-b-2 border-l-2 border-[#141311]" />
          <span className="absolute -bottom-[2px] -right-[2px] w-3 h-3 border-b-2 border-r-2 border-[#141311]" />

          {/* Top-left anchored label tag */}
          <div
            className="absolute left-0 flex items-center gap-2 bg-[#141311] text-[#FAF7F2] px-2.5 py-1 text-[11px] font-medium tracking-[0.04em] shadow-md whitespace-nowrap max-w-[92vw] truncate"
            style={{
              top: hovered.rect.top > 34 ? -28 : 6,
            }}
          >
            <span className="text-[#DFCCA2]">{hovered.label}</span>
            <span aria-hidden="true" className="text-[#6F6658]">
              ·
            </span>
            <span className="text-[#C8BFAF] tabular-nums">
              {Math.round(hovered.rect.width)}×{Math.round(hovered.rect.height)}px
            </span>
          </div>
        </div>
      )}

      {/* Smooth Cursor Follower Tooltip (desktop fine pointers) */}
      {pointerPos && hovered && (
        <div
          aria-hidden="true"
          data-admin-ignore="true"
          className="hidden md:block fixed top-0 left-0 z-[56] pointer-events-none max-w-[240px] bg-[#141311]/95 text-[#FAF7F2] border border-[#C6A667]/70 px-3 py-2 shadow-xl"
          style={{
            transform: `translate3d(${clampedX}px, ${clampedY}px, 0)`,
          }}
        >
          <p className="text-[11px] font-semibold text-[#DFCCA2] truncate">{hovered.label}</p>
          <p className="mt-0.5 text-[10.5px] text-[#C8BFAF] leading-snug">{hovered.hint}</p>
        </div>
      )}

      {/* Compact Floating Admin Cursor Control Bar */}
      <div
        data-admin-ignore="true"
        role="region"
        aria-label="Admin cursor controls"
        className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[60] max-w-[94vw] bg-[#141311] text-[#FAF7F2] border border-[#C6A667]/60 shadow-2xl px-3.5 sm:px-5 py-2.5 flex items-center gap-3 sm:gap-5"
      >
        <div className="flex items-center gap-2 shrink-0">
          <Crosshair className="w-4 h-4 text-[#DFCCA2]" />
          <span className="text-[12px] font-semibold tracking-[0.06em] whitespace-nowrap">
            Admin Cursor
          </span>
          <span className="hidden sm:inline text-[11.5px] text-[#BCAE95] tabular-nums whitespace-nowrap">
            · {targetCount} editable areas
          </span>
        </div>

        <span className="hidden md:inline text-[11.5px] text-[#C8BFAF] whitespace-nowrap">
          Click any section or product to edit
        </span>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
            className="inline-flex items-center justify-center w-8 h-8 border border-[#403B33] hover:border-[#DFCCA2] text-[#DFCCA2] cursor-pointer transition-colors"
          >
            {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
          </button>
          <button
            type="button"
            onClick={() => onOpenConsole('audit')}
            className="inline-flex items-center gap-1.5 bg-[#C6A667] hover:bg-[#D4B67B] text-[#141311] px-3 py-1.5 text-[11.5px] font-semibold whitespace-nowrap cursor-pointer transition-colors"
          >
            <LayoutDashboard className="w-3.5 h-3.5" />
            Console
          </button>
          <button
            type="button"
            onClick={onExit}
            className="inline-flex items-center gap-1 border border-[#403B33] hover:border-[#DFCCA2] text-[#EDE6D8] px-2.5 py-1.5 text-[11.5px] font-medium whitespace-nowrap cursor-pointer transition-colors"
            aria-label="Exit Admin Cursor mode"
          >
            <X className="w-3.5 h-3.5" />
            Exit
          </button>
        </div>
      </div>
    </>
  );
};
