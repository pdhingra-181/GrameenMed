
"use client";

import { Calendar, Phone, LogOut, Video, Pill, LayoutGrid, LayoutDashboard, User } from 'lucide-react';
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
import { Logo } from './logo';

export function Header() {
  const { toast } = useToast();
  const { t } = useLanguage();
  const [user, loading] = useAuthState(auth);
  const router = useRouter();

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
          <Link href="/#services-section" onClick={(e) => handleScrollClick(e, 'services-section')} className="flex items-center gap-2 hover:text-primary transition-colors" prefetch={false}>
            <LayoutGrid className="h-4 w-4" />
            {t('services_nav')}
          </Link>
          <Link href="/dashboard" className="flex items-center gap-2 hover:text-primary transition-colors" prefetch={false}>
              <LayoutDashboard className="h-4 w-4" />
              {t('institution_dashboard_nav')}
          </Link>
          <Link href="/medicines" className="flex items-center gap-2 hover:text-primary transition-colors" prefetch={false}>
              <Pill className="h-4 w-4" />
              {t('medicine_nav')}
          </Link>
          <Link href="/video-call" className="flex items-center gap-2 hover:text-primary transition-colors" prefetch={false}>
              <Video className="h-4 w-4" />
              {t('consultancy_nav')}
          </Link>
        </nav>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Button asChild variant="outline" className="border-foreground text-foreground hover:bg-foreground hover:text-background">
              <Link href="/emergency">
                <Phone className="mr-2 h-4 w-4" />
                {t('emergency_nav')}
              </Link>
            </Button>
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
                <DropdownMenuItem asChild>
                  <Link href="/profile">
                    <User className="mr-2 h-4 w-4" />
                    <span>My Profile</span>
                  </Link>
                </DropdownMenuItem>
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
