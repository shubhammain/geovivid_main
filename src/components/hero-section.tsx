'use client';
import dynamic from 'next/dynamic';
import { LogoIcon } from './logo-icon';
import { ChevronDown } from 'lucide-react';

const GlobeCta = dynamic(() => import('./globe-cta').then(m => m.GlobeCta), {
  ssr: false,
  loading: () => <div className="absolute inset-0 mx-auto aspect-square h-full max-h-[1000px] max-w-[1000px]" />,
});

export function HeroSection() {
  return (
    <section className="relative grid h-screen w-full place-items-center overflow-hidden bg-background">
      <div className="container relative z-10 flex flex-col items-center text-center">
        <div className="relative h-20 w-80 animate-fade-in-up md:h-28 md:w-[480px]">
          <LogoIcon />
        </div>

        <p
          className="mt-6 max-w-2xl animate-fade-in-up text-lg text-muted-foreground sm:text-xl"
          style={{ animationDelay: '0.4s' }}
        >
          Pioneering Geospatial Intelligence for a Sustainable Future.
        </p>

        {/* ↓ more gap + translucent gray button */}
        <a
          href="#about"
          aria-label="Scroll to About"
          className="mt-12 md:mt-14 inline-flex h-10 w-10 items-center justify-center rounded-full
             bg-white/10 dark:bg-white/10 text-foreground ring-1 ring-white/30 shadow-md
             transition hover:bg-white/20 focus-visible:outline-none
             focus-visible:ring-2 focus-visible:ring-primary/60"
        >
          <ChevronDown className="h-5 w-5 animate-bounce" />
        </a>
      </div>

      <GlobeCta />
    </section>
  );
}
