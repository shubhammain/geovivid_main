'use client';
import { useState } from 'react';
import { sectors, type Sector } from '@/lib/sectors';
import { Card, CardHeader, CardTitle, CardDescription } from './ui/card';
import { SectorDetailDialog } from './sector-detail-dialog';

export function SectorsSection() {
  const [selectedSector, setSelectedSector] = useState<Sector | null>(null);
  const [isDialogOpen, setDialogOpen] = useState(false);

  const handleSectorClick = (sector: Sector) => {
    setSelectedSector(sector);
    setDialogOpen(true);
  };

  return (
    <>
      <section id="sectors" className="border-t border-border bg-muted/30 py-20 sm:py-24">
        <div className="container mx-auto max-w-screen-xl">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Sector-wise Solutions
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              We provide specialized GIS solutions across a wide range of industries, transforming
              data into actionable intelligence.
            </p>
          </div>
          <div className="mt-16 grid grid-cols-1 gap-8 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {sectors.map((sector) => (
              <Card
                key={sector.title}
                className="group flex cursor-pointer flex-col overflow-hidden bg-card transition-all duration-300 hover:-translate-y-2 hover:shadow-xl hover:shadow-primary/20"
                onClick={() => handleSectorClick(sector)}
              >
                <CardHeader>
                  <div className="flex items-center gap-4">
                    <sector.icon className="h-8 w-8 shrink-0 text-primary transition-transform duration-300 group-hover:scale-110" />
                    <CardTitle className="text-lg text-foreground">{sector.title}</CardTitle>
                  </div>
                  <CardDescription className="pt-4 text-sm text-muted-foreground">
                    {sector.description}
                  </CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        </div>
      </section>
      <SectorDetailDialog
        sector={selectedSector}
        isOpen={isDialogOpen}
        onOpenChange={setDialogOpen}
      />
    </>
  );
}
