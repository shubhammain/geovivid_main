import { LogoIcon } from "./logo-icon";

export function SiteFooter() {
  const currentYear = new Date().getFullYear();   // ✅ dynamic year

  return (
    <footer className="border-t border-border">
      <div className="container flex flex-col items-center justify-center gap-4 py-10 md:h-24 md:flex-row md:py-0">
        <div className="flex flex-col items-center gap-2 mx-10 text-center md:flex-row md:justify-center md:px-0">
          {/* tiny logo before the text */}
          <LogoIcon className="h-6 md:h-9 shrink-0" />   {/* ⬅️ 16–20px tall */}
          <p className="text-sm leading-loose text-muted-foreground">
            © {currentYear} with love from Geovivid Solutions Pvt. Ltd. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
