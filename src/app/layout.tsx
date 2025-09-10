import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from "@/components/ui/toaster";
import { cn } from '@/lib/utils';
import { ThemeProvider } from '@/components/theme-provider';
import { ContactFab } from '@/components/contact-fab';   // ⬅️ add this
// import { SiteHeader } from '@/components/site-header'; // if you render header globally

export const metadata: Metadata = {
  title: 'Geovivid',
  description: 'Pioneering Geospatial Intelligence for a Sustainable Future.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;700&display=swap" rel="stylesheet" />
      </head>
      <body className={cn('font-body antialiased')}>
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem disableTransitionOnChange>
          {/* <SiteHeader />  // if you want header globally */}
          <ContactFab anchorSelector="header" showOnDesktop={false} /> {/* ⬅️ here */}
          {children}
          <ContactFab anchorSelector="header" />
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
