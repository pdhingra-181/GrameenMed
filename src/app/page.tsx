"use client";

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Users, ShieldCheck, Clock, Video, Pill, Stethoscope, HeartPulse, Siren, BarChart, UserPlus, ClipboardList, Calendar, Warehouse, Phone, BookOpen, HelpCircle, Heart, WifiOff } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { useLanguage } from '@/hooks/use-language';

export default function Home() {
  const { t } = useLanguage();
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
  
  const howItWorksSteps = [
    {
      icon: <UserPlus className="w-12 h-12 text-accent" />,
      title: "Register",
      description: "Sign up with phone OTP. Select preferred language.",
    },
    {
      icon: <ClipboardList className="w-12 h-12 text-accent" />,
      title: "Enter Symptoms",
      description: "Choose from pictograms or use voice input. AI triage suggests next step.",
    },
    {
      icon: <Calendar className="w-12 h-12 text-accent" />,
      title: "Book Consultation",
      description: "Choose doctor/institution. Offline-first appointment booking.",
    },
    {
      icon: <Pill className="w-12 h-12 text-accent" />,
      title: "Get Prescription",
      description: "Doctor issues QR-enabled prescription. Viewable offline + printable.",
    },
    {
      icon: <Warehouse className="w-12 h-12 text-accent" />,
      title: "Collect Medicines",
      description: "Nearby pharmacy stock updates. Show QR to collect medicines.",
    },
    {
      icon: <Siren className="w-12 h-12 text-accent" />,
      title: "Emergency Help",
      description: "SOS alert to doctors & hospital. Sends location + patient ID instantly.",
    }
  ];

  const learnMoreCards = [
    {
      icon: <BookOpen className="w-12 h-12 text-accent" />,
      title: "About Telemedicine",
      description: "Saves travel time and connects you with doctors remotely.",
    },
    {
      icon: <ShieldCheck className="w-12 h-12 text-accent" />,
      title: "Privacy & Security",
      description: "All records are encrypted and stored securely with your consent.",
    },
    {
      icon: <HelpCircle className="w-12 h-12 text-accent" />,
      title: "FAQs",
      description: "Learn how to book appointments and use the app offline.",
    },
    {
      icon: <Heart className="w-12 h-12 text-accent" />,
      title: "Benefits for Patients",
      description: "Quick access to healthcare, lower costs, and better medicine access.",
    },
    {
      icon: <Warehouse className="w-12 h-12 text-accent" />,
      title: "Benefits for Institutions",
      description: "Streamlined patient management and digital prescriptions.",
    },
    {
      icon: <WifiOff className="w-12 h-12 text-accent" />,
      title: "Offline-First Advantage",
      description: "Works with poor connectivity and syncs when back online.",
    },
  ];

  const servicesRef = useRef<HTMLDivElement>(null);
  const howItWorksRef = useRef<HTMLDivElement>(null);
  const learnMoreRef = useRef<HTMLDivElement>(null);
  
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
      if (window.location.hash === '#how-it-works-section') {
        setTimeout(() => {
          howItWorksRef.current?.scrollIntoView({ behavior: 'smooth' });
        }, 100);
      }
      if (window.location.hash === '#learn-more-section') {
        setTimeout(() => {
          learnMoreRef.current?.scrollIntoView({ behavior: 'smooth' });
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
        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
           <Button asChild size="lg" variant="outline" className="border-foreground text-foreground hover:bg-foreground hover:text-background">
            <a href="#learn-more-section" onClick={(e) => {
              e.preventDefault();
              learnMoreRef.current?.scrollIntoView({ behavior: 'smooth' });
              window.history.pushState({}, "", `/#learn-more-section`);
            }}>
              {t('learn_more')}
            </a>
          </Button>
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
      
      <section id="services-section" ref={servicesRef} className="w-full py-12 md:py-24" style={{ backgroundColor: '#E0FFFF' }}>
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

      <section id="how-it-works-section" ref={howItWorksRef} className="w-full py-12 md:py-24" style={{ backgroundColor: '#E0FFFF' }}>
        <div className="container mx-auto px-4 md:px-6">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-12">{t('how_it_works')}</h2>
          <div className="relative">
             <div className="hidden md:block absolute top-1/2 left-0 w-full h-1 bg-primary/20 -translate-y-1/2"></div>
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-8">
              {howItWorksSteps.map((step, index) => (
                <div key={index} className="flex flex-col items-center text-center group">
                  <div className="relative z-10">
                    <div className="w-24 h-24 rounded-full bg-card border-4 border-primary/30 flex items-center justify-center group-hover:border-accent transition-colors duration-300">
                      {step.icon}
                    </div>
                     <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-accent text-white flex items-center justify-center font-bold text-lg -mt-12">
                      {index + 1}
                    </div>
                  </div>
                  <Card className="bg-transparent border-0 shadow-none mt-4 w-full">
                    <CardHeader className="p-0">
                      <CardTitle className="text-lg font-bold">{t(`how_it_works_${index}_title`)}</CardTitle>
                    </CardHeader>
                    <CardContent className="p-0 mt-2">
                      <p className="text-foreground/80 text-base">{t(`how_it_works_${index}_description`)}</p>
                    </CardContent>
                  </Card>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="learn-more-section" ref={learnMoreRef} className="w-full py-12 md:py-24" style={{ backgroundColor: '#E0FFFF' }}>
        <div className="container mx-auto px-4 md:px-6">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-12">{t('learn_more_title')}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {learnMoreCards.map((card, index) => (
              <Card key={index} className="bg-card rounded-2xl shadow-md hover:shadow-lg transition-all duration-300 transform hover:-translate-y-2 hover:border-accent border-2 border-transparent">
                <CardHeader className="items-center text-center p-6">
                  {card.icon}
                  <CardTitle className="text-xl font-bold mt-4 text-accent">{t(`learn_more_${index}_title`)}</CardTitle>
                </CardHeader>
                <CardContent className="text-center px-6 pb-6">
                  <p className="text-base text-foreground/80">{t(`learn_more_${index}_description`)}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
