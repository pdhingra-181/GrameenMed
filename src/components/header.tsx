"use client";

import { Heart, Calendar, Phone, Stethoscope } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export function Header() {
  const handleScrollClick = (e: React.MouseEvent<HTMLAnchorElement>, sectionId: string) => {
    const section = document.getElementById(sectionId);
    if (section) {
      e.preventDefault();
      section.scrollIntoView({ behavior: 'smooth' });
       window.history.pushState({}, "", `/#${sectionId}`);
    }
  };

  return (
    <header className="bg-transparent sticky top-0 z-50 w-full">
      <div className="container mx-auto flex h-20 items-center justify-between px-4 md:px-6">
        <div className="flex items-center gap-2">
          <Heart className="h-7 w-7 text-foreground" />
          <h1 className="text-2xl font-bold text-foreground tracking-tight">
            Sehat
          </h1>
        </div>
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-foreground">
          <Link href="/#services-section" onClick={(e) => handleScrollClick(e, 'services-section')} className="hover:text-primary transition-colors" prefetch={false}>
            Services
          </Link>
          <Link href="/#how-it-works-section" onClick={(e) => handleScrollClick(e, 'how-it-works-section')} className="hover:text-primary transition-colors" prefetch={false}>
            How It Works
          </Link>
           <Link href="/#learn-more-section" onClick={(e) => handleScrollClick(e, 'learn-more-section')} className="hover:text-primary transition-colors" prefetch={false}>
            Learn More
          </Link>
        </nav>
        <div className="flex items-center gap-4">
           <Link href="/dashboard/doctor">
            <Button variant="outline" className="border-foreground text-foreground hover:bg-foreground hover:text-background">
              <Stethoscope className="mr-2 h-4 w-4" />
              Doctor Dashboard
            </Button>
          </Link>
          <Link href="/register">
            <Button className="hidden sm:inline-flex bg-blue-600 hover:bg-blue-700 text-white">
              <Calendar className="mr-2 h-4 w-4" />
              Registration Form
            </Button>
          </Link>
          <Button variant="outline" className="border-foreground text-foreground hover:bg-foreground hover:text-background">
            <Phone className="mr-2 h-4 w-4" />
            Emergency
          </Button>
        </div>
      </div>
    </header>
  );
}
