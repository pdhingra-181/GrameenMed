"use client";

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Users, ShieldCheck, Clock, Video, Pill, Stethoscope, HeartPulse, Siren, BarChart } from 'lucide-react';
import { useEffect, useRef } from 'react';

export default function Home() {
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
      hindiTitle: "टेलीपरामर्श",
      description: "Video/audio consultation with doctors. Offline-first booking support."
    },
    {
      icon: <Pill className="w-12 h-12 text-accent" />,
      title: "Medicine Availability",
      hindiTitle: "दवा उपलब्धता",
      description: "Real-time updates of stock at local pharmacies. QR-enabled prescription sync."
    },
    {
      icon: <Stethoscope className="w-12 h-12 text-accent" />,
      title: "Symptom Checker",
      hindiTitle: "लक्षण जांच",
      description: "AI-guided first-aid triage. Optimized for low-bandwidth rural areas."
    },
    {
      icon: <HeartPulse className="w-12 h-12 text-accent" />,
      title: "Digital Health Records",
      hindiTitle: "डिजिटल स्वास्थ्य रिकॉर्ड",
      description: "Patient records stored securely. Offline access with auto-sync later."
    },
    {
      icon: <Siren className="w-12 h-12 text-accent" />,
      title: "Emergency Services",
      hindiTitle: "आपातकालीन सेवाएँ",
      description: "SOS button to alert doctors instantly. Location + patient details forwarded."
    },
    {
      icon: <BarChart className="w-12 h-12 text-accent" />,
      title: "Reports & Analytics",
      hindiTitle: "रिपोर्ट और विश्लेषण",
      description: "Track consultations, medicine usage. Institution dashboards for insights."
    }
  ];

  const servicesRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    // This is a workaround to handle the case where the user clicks the "Services" link
    // from another page. The browser will try to scroll to the element before the component
    // has a chance to re-render, so we do it manually after a short delay.
    if (window.location.hash === '#services-section') {
      setTimeout(() => {
        servicesRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }
  }, []);

  return (
    <div className="flex flex-col items-center justify-center text-center text-foreground">
      <div className="container mx-auto px-4 md:px-6 py-12 md:py-24">
        <h1 className="text-4xl md:text-6xl font-bold tracking-tighter mb-4">
          Healthcare <span className="text-primary">Reimagined</span>
        </h1>
        <p className="max-w-2xl mx-auto text-lg md:text-xl text-foreground/80 mb-8">
          Connect with certified doctors instantly. Get expert medical care from the comfort of your home with our advanced telemedicine platform.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
          <Button size="lg" variant="outline" className="border-foreground text-foreground hover:bg-foreground hover:text-background">
            Learn More
          </Button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
          {stats.map((stat, index) => (
            <Card key={index} className="bg-white/30 dark:bg-black/10 backdrop-blur-sm border-0">
              <CardContent className="flex flex-col items-center justify-center p-6 space-y-2">
                {stat.icon}
                <p className="text-3xl font-bold">{stat.value}</p>
                <p className="text-foreground/80">{stat.label}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
      
      <section id="services-section" ref={servicesRef} className="w-full py-12 md:py-24" style={{ backgroundColor: '#E0FFFF' }}>
        <div className="container mx-auto px-4 md:px-6">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-12">Our Services</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {services.map((service, index) => (
              <Card key={index} className="bg-card rounded-2xl shadow-md hover:shadow-lg transition-all duration-300 transform hover:-translate-y-2 hover:border-accent border-2 border-transparent">
                <CardHeader className="items-center text-center p-6">
                  {service.icon}
                  <CardTitle className="text-xl font-bold mt-4">{service.title} / {service.hindiTitle}</CardTitle>
                </CardHeader>
                <CardContent className="text-center px-6 pb-6">
                  <CardDescription className="text-base text-foreground/80">{service.description}</CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
