/* eslint-disable @next/next/no-img-element */
import { cn } from "@/lib/utils";

export function LogoIcon({ className }: { className?: string }) {
  return (
    <>
      {/* Light theme */}
      <img
        src="/Geovividtext.png"
        alt="GeoVivid Logo"
        className={cn("block h-auto w-auto dark:hidden", className)}
        loading="eager"
        decoding="sync"
      />
      {/* Dark theme */}
      <img
        src="/geovividdark.png"
        alt="GeoVivid Logo"
        className={cn("hidden h-auto w-auto dark:block", className)}
        loading="eager"
        decoding="sync"
      />
    </>
  );
}
