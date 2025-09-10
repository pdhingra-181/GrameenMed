"use client";

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
} from '@/components/ui/card';
import { ArrowRight, Users, ShieldCheck, Clock } from 'lucide-react';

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

  return (
    <div className="flex flex-col items-center justify-center text-center text-foreground py-12 md:py-24">
      <div className="container mx-auto px-4 md:px-6">
        <h1 className="text-4xl md:text-6xl font-bold tracking-tighter mb-4">
          Healthcare <span className="text-primary">Reimagined</span>
        </h1>
        <p className="max-w-2xl mx-auto text-lg md:text-xl text-foreground/80 mb-8">
          Connect with certified doctors instantly. Get expert medical care from the comfort of your home with our advanced telemedicine platform.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
          <Button size="lg" className="bg-blue-600 hover:bg-blue-700 text-white">
            Start Consultation <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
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
    </div>
  );
}
