
"use client";

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import { Users, ShieldCheck, Clock, Video, Pill, Stethoscope, HeartPulse, Siren, BarChart, UserPlus, ClipboardList, Calendar, Warehouse, Phone, BookOpen, Heart, WifiOff, ChevronsUpDown, VideoIcon } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useLanguage } from '@/hooks/use-language';
import Link from 'next/link';
import { useAuthState } from 'react-firebase-hooks/auth';
import { auth } from '@/lib/firebase';
import { useRouter } from 'next/navigation';

function ConsultancyButton() {
  const [user, loading] = useAuthState(auth);
  const router = useRouter();
  const { t } = useLanguage();

  const handleConsultancyClick = () => {
    if (!loading) {
      if (user) {
        router.push('/consult');
      } else {
        router.push('/register');
      }
    }
  };

  return (
    <Button size="lg" onClick={handleConsultancyClick} className="bg-primary hover:bg-primary/90 text-primary-foreground">
      <VideoIcon className="mr-2 h-5 w-5" />
      {t('consultancy_button')}
    </Button>
  );
}

function BookMedicineButton() {
  const { t } = useLanguage();

  return (
    <Button size="lg" asChild variant="secondary">
        <Link href="/medicines">
            <Pill className="mr-2 h-5 w-5" />
            {t('book_medicine_button')}
        </Link>
    </Button>
  );
}


export default function Home() {
  const { t } = useLanguage();
  const [isAboutOpen, setIsAboutOpen] = useState(false);
  const stats = [
    {
      icon: <Users className="h-8 w-8 text-foreground" />,
      value: '50K+',
      label: 'Happy Patients',
    },
    {
      icon: <ShieldCheck className="h-8 w-8 text-foreground" />,
      value: '99.9%',
      label: 'Success Rate',
    },
    {
      icon: <Clock className="h-8 w-8 text-foreground" />,
      value: '24/7',
      label: 'Available',
    },
  ];

  const services = [
    {
      icon: <Video className="w-12 h-12 text-accent" />,
      title: "Teleconsultation",
      description: "Video/audio consultation with doctors. Offline-first booking support."
    },
    {
      icon: <Pill className="w-12 h-12 text-accent" />,
      title: "Medicine Availability",
      description: "Real-time updates of stock at local pharmacies. QR-enabled prescription sync."
    },
    {
      icon: <Stethoscope className="w-12 h-12 text-accent" />,
      title: "Symptom Checker",
      description: "AI-guided first-aid triage. Optimized for low-bandwidth rural areas."
    },
    {
      icon: <HeartPulse className="w-12 h-12 text-accent" />,
      title: "Digital Health Records",
      description: "Patient records stored securely. Offline access with auto-sync later."
    },
    {
      icon: <Siren className="w-12 h-12 text-accent" />,
      title: "Emergency Services",
      description: "SOS button to alert doctors instantly. Location + patient details forwarded."
    },
    {
      icon: <BarChart className="w-12 h-12 text-accent" />,
      title: "Reports & Analytics",
      description: "Track consultations, medicine usage. Institution dashboards for insights."
    }
  ];
  
  const servicesRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    // This is a workaround to handle the case where the user clicks a link
    // from another page. The browser will try to scroll to the element before the component
    // has a chance to re-render, so we do it manually after a short delay.
    const handleHashChange = () => {
      if (window.location.hash === '#services-section') {
        setTimeout(() => {
          servicesRef.current?.scrollIntoView({ behavior: 'smooth' });
        }, 100);
      }
    };
    handleHashChange();
  }, []);

  return (
    <div className="flex flex-col items-center justify-center text-center text-foreground">
      <div className="container mx-auto px-4 md:px-6 py-12 md:py-24">
        <h1 className="text-4xl md:text-6xl font-bold tracking-tighter mb-4">
          {t('home_title_1')} <span className="text-primary">{t('home_title_2')}</span>
        </h1>
        <p className="max-w-2xl mx-auto text-lg md:text-xl text-foreground/80 mb-8">
          {t('home_subtitle')}
        </p>

        <div className="w-full max-w-2xl mx-auto mb-16 text-center">
            <h3 className="text-2xl font-bold">{t('about_sehat_title')}</h3>
            <p className="text-base text-foreground/80 mt-2">
              {t('about_sehat_desc')}
            </p>
           <div className="flex flex-col sm:flex-row gap-4 justify-center mt-8">
              <ConsultancyButton />
              <BookMedicineButton />
           </div>
        </div>


        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
          {stats.map((stat, index) => (
            <Card key={index} className="bg-white/30 dark:bg-black/10 backdrop-blur-sm border-0">
              <CardContent className="flex flex-col items-center justify-center p-6 space-y-2">
                {stat.icon}
                <p className="text-3xl font-bold">{stat.value}</p>
                <p className="text-foreground/80">{t(`stats_${index}_label`)}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
      
      <section id="services-section" ref={servicesRef} className="w-full py-12 md:py-24 bg-cyan-100">
        <div className="container mx-auto px-4 md:px-6">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-12">{t('our_services')}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {services.map((service, index) => (
              <Card key={index} className="bg-card rounded-2xl shadow-md hover:shadow-lg transition-all duration-300 transform hover:-translate-y-2 hover:border-accent border-2 border-transparent">
                <CardHeader className="items-center text-center p-6">
                  {service.icon}
                  <CardTitle className="text-xl font-bold mt-4">{t(`services_${index}_title`)}</CardTitle>
                </CardHeader>
                <CardContent className="text-center px-6 pb-6">
                  <CardDescription className="text-base text-foreground/80">{t(`services_${index}_description`)}</CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

    </div>
  );
}
