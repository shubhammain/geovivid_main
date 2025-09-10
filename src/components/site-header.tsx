'use client';
import Link from 'next/link';
import { LogoIcon } from './logo-icon';
import { ThemeToggle } from './theme-toggle';
import { ContactDialog } from './contact-dialog';
import { Button } from '@/components/ui/button';

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      {/* Desktop (unchanged) */}
      <div className="container hidden h-16 max-w-screen-2xl items-center md:flex">
  <Link href="/" className="mr-6 flex items-center space-x-3">
    <LogoIcon className="h-10" />
  </Link>

  <div className="ml-auto flex items-center gap-2">
    <a href="#about" className="px-3 py-2 text-sm font-medium">About</a>
    <a href="#sectors" className="px-3 py-2 text-sm font-medium">Sectors</a>
    <a href="#solutions-tool" className="px-3 py-2 text-sm font-medium">Solutions AI</a>

    {/* 👇 Desktop-only Contact button (opens your dialog) */}
    <ContactDialog>
      <Button size="sm" className="px-3 py-2">Contact Us</Button>
    </ContactDialog>

    <ThemeToggle />
  </div>
</div>

      {/* Mobile: two rows */}
      <div className="container md:hidden">
        <div className="flex h-16 items-center justify-center">
          <Link href="/" aria-label="GeoVivid home" className="flex items-center">
            <LogoIcon className="h-16" />
          </Link>
        </div>
        <nav aria-label="Primary" className="flex items-center justify-center gap-4 pb-2 text-base">
          <a href="#about" className="px-2 py-1">About</a>
          <a href="#sectors" className="px-2 py-1">Sectors</a>
          <a href="#solutions-tool" className="px-2 py-1">Solutions AI</a>
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
