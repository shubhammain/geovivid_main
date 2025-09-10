'use client';
import * as React from 'react';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ContactForm } from './contact-form';

type Props = {
  children?: React.ReactNode;           // custom trigger
  open?: boolean;
  onOpenChange?: (o: boolean) => void;
};

export function ContactDialog({ children, open, onOpenChange }: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      {children ? (
        <DialogTrigger asChild>{children}</DialogTrigger>
      ) : (
        <DialogTrigger asChild><Button>Contact Us</Button></DialogTrigger>
      )}
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Get In Touch</DialogTitle>
          <DialogDescription>Have a project in mind or want to learn more? Send us a message.</DialogDescription>
        </DialogHeader>
        <div className="py-4"><ContactForm /></div>
      </DialogContent>
    </Dialog>
  );
}
