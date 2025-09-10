'use client';

import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Mail } from 'lucide-react';
import { ContactDialog } from '@/components/contact-dialog';

type Props = {
  anchorSelector?: string;   // header selector to sit below
  showOnDesktop?: boolean;   // false = mobile only
  size?: number;             // px
};

export function ContactFab({
  anchorSelector = 'header',
  showOnDesktop = false,
  size = 48
}: Props) {
  const M = 12;
  const KEY = 'gv_contact_fab_pos';

  const hostRef = useRef<HTMLDivElement>(null);
  const btnRef  = useRef<HTMLButtonElement>(null);
  const rafRef  = useRef<number | null>(null);

  const posRef = useRef<{x:number; y:number} | null>(null);
  const startRef = useRef<{x:number; y:number} | null>(null);
  const dragRef  = useRef(false);
  const movedRef = useRef(false);

  const [mounted, setMounted] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [open, setOpen] = useState(false);   // hide FAB when dialog open

  // helpers (viewport coords)
  const headerBottom = () => {
    const hdr = document.querySelector(anchorSelector) as HTMLElement | null;
    return hdr?.getBoundingClientRect().bottom ?? 72;
  };
  const minTop = () => headerBottom() + M;
  const clamp = (x:number, y:number) => {
    const maxX = window.innerWidth  - size - M;
    const maxY = window.innerHeight - size - M;
    return { x: Math.min(Math.max(M, x), maxX),
             y: Math.min(Math.max(minTop(), y), maxY) };
  };
  const apply = (x:number, y:number) => {
    const el = hostRef.current; if (!el) return;
    el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  };

  // initial position / restore
  useEffect(() => {
    setMounted(true);
    const saved = localStorage.getItem(KEY);
    let p = { x: window.innerWidth - size - M, y: minTop() };
    if (saved) { try { p = clamp(...Object.values(JSON.parse(saved)) as [number,number]); } catch {} }
    posRef.current = p; apply(p.x, p.y);
    const id = requestAnimationFrame(() => {
      const c = clamp(p.x, Math.max(minTop(), p.y));
      posRef.current = c; apply(c.x, c.y);
    });
    return () => cancelAnimationFrame(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // keep in viewport on resize
  useEffect(() => {
    const onResize = () => {
      if (!posRef.current) return;
      const c = clamp(posRef.current.x, posRef.current.y);
      posRef.current = c; apply(c.x, c.y);
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // DRAG: attach to container in CAPTURE phase so Radix trigger can't steal it
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const onDown = (e: PointerEvent) => {
      // allow normal tap to open dialog if not moving — so only prevent default if we start dragging
      dragRef.current = true;
      movedRef.current = false;
      setIsDragging(true);

      const r = host.getBoundingClientRect();
      startRef.current = { x: e.clientX - r.left, y: e.clientY - r.top };
      host.setPointerCapture?.(e.pointerId);
      host.style.cursor = 'grabbing';
    };

    const onMove = (e: PointerEvent) => {
      if (!dragRef.current || !startRef.current) return;
      const nx = e.clientX - startRef.current.x;
      const ny = e.clientY - startRef.current.y;
      const { x, y } = clamp(nx, ny);

      if (!movedRef.current) {
        const p = posRef.current!;
        if (Math.hypot(x - p.x, y - p.y) > 3) movedRef.current = true;
      }
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        apply(x, y); posRef.current = { x, y };
      });
    };

    const onUp = (e: PointerEvent) => {
      if (!dragRef.current) return;
      dragRef.current = false;
      setIsDragging(false);
      host.releasePointerCapture?.(e.pointerId);
      host.style.cursor = 'grab';

      if (posRef.current) localStorage.setItem(KEY, JSON.stringify(posRef.current));

      // If we dragged, swallow the click that follows so dialog doesn't open
      if (movedRef.current) {
        const swallow = (ev: MouseEvent) => { ev.stopPropagation(); ev.preventDefault(); };
        btnRef.current?.addEventListener('click', swallow, { once: true, capture: true });
      }
    };

    // capture phase to beat DialogTrigger
    host.addEventListener('pointerdown', onDown, { capture: true });
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      host.removeEventListener('pointerdown', onDown, { capture: true } as any);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, []);

  if (!mounted) return null;

  return (
    <div
      ref={hostRef}
      className={`contact-fab fixed z-[70] ${showOnDesktop ? '' : 'md:hidden'}`}
      style={{
        left: 0, top: 0, width: size, height: size,
        transform: 'translate3d(0,0,0)', // will be updated
        touchAction: 'none',
        cursor: isDragging ? 'grabbing' : 'grab',
        willChange: isDragging ? 'transform' : undefined,
        WebkitTapHighlightColor: 'transparent',
        userSelect: 'none' as any,
        opacity: open ? 0 : 1,             // auto-hide when dialog open
        pointerEvents: open ? 'none' : 'auto',
      }}
      aria-hidden={open ? 'true' : 'false'}
    >
      <ContactDialog open={open} onOpenChange={setOpen}>
        <Button
          ref={btnRef}
          size="icon"
          className={`h-12 w-12 rounded-full border border-white/10 bg-primary/50 text-primary-foreground ${
            isDragging ? 'shadow-none' : 'shadow-xl'
          }`}
          aria-label="Contact"
          title="Contact"
        >
          <Mail className="h-5 w-5" />
        </Button>
      </ContactDialog>
    </div>
  );
}
