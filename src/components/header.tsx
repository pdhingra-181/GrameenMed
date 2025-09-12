
"use client";

import { Heart, Calendar, Phone, LogOut, Briefcase, Video, TestTube } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import { useState, useEffect } from 'react';
import { useLanguage } from '@/hooks/use-language';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth } from '@/lib/firebase';
import { signOut } from 'firebase/auth';
import { useRouter } from 'next/navigation';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db as firestoreDb } from '@/lib/firebase'; // Client-side firestore instance
import { Logo } from './logo';

type Appointment = {
  id: string;
  status: 'pending' | 'scheduled' | 'completed';
  meetingTime?: { toDate: () => Date };
  meetingId?: string;
};

export function Header() {
  const { toast } = useToast();
  const { t } = useLanguage();
  const [user, loading] = useAuthState(auth);
  const router = useRouter();
  const [emergencyStatus, setEmergencyStatus] = useState<'synced' | 'pending' | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);

  useEffect(() => {
    if (user) {
      const q = query(collection(firestoreDb, "appointments"), where("userId", "==", user.uid));
      const unsubscribe = onSnapshot(q, (querySnapshot) => {
        const userAppointments: Appointment[] = [];
        querySnapshot.forEach((doc) => {
          userAppointments.push({ id: doc.id, ...doc.data() } as Appointment);
        });
        setAppointments(userAppointments);
      });
      return () => unsubscribe();
    }
  }, [user]);

  const handleScrollClick = (e: React.MouseEvent<HTMLAnchorElement>, sectionId: string) => {
    e.preventDefault();
    const section = document.getElementById(sectionId);
    if (section) {
      section.scrollIntoView({ behavior: 'smooth' });
       window.history.pushState({}, "", `/#${sectionId}`);
    } else {
       router.push(`/#${sectionId}`);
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

  const handleSignOut = async () => {
    await signOut(auth);
    toast({ title: "Signed Out", description: "You have been successfully signed out."});
    router.push('/');
  };
  
  const getInitials = (name?: string | null) => {
    if (!name) return 'U';
    const names = name.split(' ');
    if (names.length > 1) {
      return `${names[0][0]}${names[names.length - 1][0]}`.toUpperCase();
    }
    return name[0].toUpperCase();
  };
  
  const isJoinButtonActive = (meetingTime: Date) => {
    const now = new Date();
    const tenMinutesBefore = new Date(meetingTime.getTime() - 10 * 60 * 1000);
    const thirtyMinutesAfter = new Date(meetingTime.getTime() + 30 * 60 * 1000);
    return now >= tenMinutesBefore && now <= thirtyMinutesAfter;
  }

  return (
    <header className="bg-transparent sticky top-0 z-40 w-full">
      <div className="container mx-auto flex h-20 items-center justify-between px-4 md:px-6">
        <Link href="/" className="flex items-center gap-2">
          <Logo className="h-8 w-8 text-foreground" />
          <h1 className="text-2xl font-bold text-foreground tracking-tight">
            {t('app_title')}
          </h1>
        </Link>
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
          <Link href="/dashboard" className="hover:text-primary transition-colors" prefetch={false}>
              {t('institution_dashboard_nav')}
          </Link>
          <Link href="/video-call" className="flex items-center gap-2 hover:text-primary transition-colors" prefetch={false}>
              <Video className="h-4 w-4" />
              {t('consultancy_nav')}
          </Link>
        </nav>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Button variant="outline" className="border-foreground text-foreground hover:bg-foreground hover:text-background" onClick={handleEmergencyClick}>
              <Phone className="mr-2 h-4 w-4" />
              {t('emergency_nav')}
            </Button>
            {emergencyStatus === 'pending' && <span title="Pending">⏳</span>}
            {emergencyStatus === 'synced' && <span title="Synced">✔️</span>}
          </div>

          {loading ? (
             <div className="h-10 w-24 bg-gray-200 animate-pulse rounded-md"></div>
          ) : user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-10 w-10 rounded-full">
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={user.photoURL || undefined} alt={user.displayName || "User"} />
                    <AvatarFallback>{getInitials(user.displayName)}</AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-64" align="end" forceMount>
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">{user.displayName}</p>
                    <p className="text-xs leading-none text-muted-foreground">
                      {user.email}
                    </p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuLabel>My Appointments</DropdownMenuLabel>
                <div className="px-2 py-1.5 text-sm">
                    {appointments.length > 0 ? appointments.map(appt => (
                       <div key={appt.id} className="flex justify-between items-center text-xs mb-2">
                           {appt.status === 'scheduled' && appt.meetingTime ? (
                             <>
                               <div>
                                 <p>Scheduled for:</p>
                                 <p className="font-semibold">{appt.meetingTime.toDate().toLocaleString()}</p>
                               </div>
                               <Button 
                                size="sm" 
                                asChild 
                                disabled={!isJoinButtonActive(appt.meetingTime.toDate())}
                               >
                                 <Link href={`/video/${appt.meetingId}`}>
                                   <Video className="mr-2 h-4 w-4" />
                                   Join
                                 </Link>
                               </Button>
                             </>
                           ) : (
                            <p>Status: <span className="font-semibold capitalize">{appt.status}</span></p>
                           )}
                       </div>
                    )) : (
                        <p className="text-xs text-muted-foreground">No appointments found.</p>
                    )}
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleSignOut}>
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Sign out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Link href="/register">
              <Button className="hidden sm:inline-flex bg-blue-600 hover:bg-blue-700 text-white">
                <Calendar className="mr-2 h-4 w-4" />
                {t('registration_form_nav')}
              </Button>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
