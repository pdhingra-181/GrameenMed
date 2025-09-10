"use client";

import { Heart, Calendar, Phone, Stethoscope } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import { useState } from 'react';
import { useLanguage } from '@/hooks/use-language';

export function Header() {
  const { toast } = useToast();
  const { t } = useLanguage();
  const [emergencyStatus, setEmergencyStatus] = useState<'synced' | 'pending' | null>(null);

  const handleScrollClick = (e: React.MouseEvent<HTMLAnchorElement>, sectionId: string) => {
    const section = document.getElementById(sectionId);
    if (section) {
      e.preventDefault();
      section.scrollIntoView({ behavior: 'smooth' });
       window.history.pushState({}, "", `/#${sectionId}`);
    }
  };

  const handleEmergencyClick = async () => {
    if ('serviceWorker' in navigator && 'SyncManager' in window) {
      try {
        const registration = await navigator.serviceWorker.ready;
        localStorage.setItem('emergency_request', JSON.stringify({ timestamp: new Date().toISOString() }));
        await registration.sync.register('sync-emergency');
        setEmergencyStatus('pending');
        toast({
          title: t('toast_request_queued'),
          description: t('toast_emergency_pending'),
        });
      } catch (error) {
        console.error('Background sync registration failed:', error);
        toast({
          title: t('toast_error'),
          description: t('toast_emergency_queue_failed'),
          variant: "destructive",
        });
      }
    } else {
       toast({
        title: t('toast_feature_not_supported'),
        description: t('toast_background_sync_not_supported'),
        variant: "destructive",
      });
    }
  };

  return (
    <header className="bg-transparent sticky top-0 z-40 w-full">
      <div className="container mx-auto flex h-20 items-center justify-between px-4 md:px-6">
        <div className="flex items-center gap-2">
          <Heart className="h-7 w-7 text-foreground" />
          <h1 className="text-2xl font-bold text-foreground tracking-tight">
            {t('app_title')}
          </h1>
        </div>
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-foreground">
          <Link href="/#services-section" onClick={(e) => handleScrollClick(e, 'services-section')} className="hover:text-primary transition-colors" prefetch={false}>
            {t('services_nav')}
          </Link>
          <Link href="/#how-it-works-section" onClick={(e) => handleScrollClick(e, 'how-it-works-section')} className="hover:text-primary transition-colors" prefetch={false}>
            {t('how_it_works_nav')}
          </Link>
           <Link href="/#learn-more-section" onClick={(e) => handleScrollClick(e, 'learn-more-section')} className="hover:text-primary transition-colors" prefetch={false}>
            {t('learn_more_nav')}
          </Link>
        </nav>
        <div className="flex items-center gap-4">
           <Link href="/dashboard/doctor">
            <Button variant="outline" className="border-foreground text-foreground hover:bg-foreground hover:text-background">
              <Stethoscope className="mr-2 h-4 w-4" />
              {t('doctor_dashboard_nav')}
            </Button>
          </Link>
          <Link href="/register">
            <Button className="hidden sm:inline-flex bg-blue-600 hover:bg-blue-700 text-white">
              <Calendar className="mr-2 h-4 w-4" />
              {t('registration_form_nav')}
            </Button>
          </Link>
          <div className="flex items-center gap-2">
            <Button variant="outline" className="border-foreground text-foreground hover:bg-foreground hover:text-background" onClick={handleEmergencyClick}>
              <Phone className="mr-2 h-4 w-4" />
              {t('emergency_nav')}
            </Button>
            {emergencyStatus === 'pending' && <span title="Pending">⏳</span>}
            {emergencyStatus === 'synced' && <span title="Synced">✔️</span>}
          </div>
        </div>
      </div>
    </header>
  );
}
