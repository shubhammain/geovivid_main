'use client';
import type { Sector } from '@/lib/sectors';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Badge } from './ui/badge';
import { CheckCircle2 } from 'lucide-react';

interface SectorDetailDialogProps {
  sector: Sector | null;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

export function SectorDetailDialog({ sector, isOpen, onOpenChange }: SectorDetailDialogProps) {
  if (!sector) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <div className="flex items-center gap-4 mb-4">
            <div className="bg-primary/10 p-3 rounded-lg">
                <sector.icon className="h-8 w-8 text-primary" />
            </div>
            <DialogTitle className="text-2xl">{sector.title}</DialogTitle>
          </div>
          <DialogDescription className="text-base">
            {sector.description}
          </DialogDescription>
        </DialogHeader>
        <div className="py-4">
          <h4 className="font-semibold mb-4 text-foreground">Key Services & Capabilities:</h4>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3">
            {sector.details.map((detail) => (
              <li key={detail} className="flex items-start gap-3">
                <CheckCircle2 className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                <span className="text-muted-foreground">{detail}</span>
              </li>
            ))}
          </ul>
        </div>
      </DialogContent>
    </Dialog>
  );
}
