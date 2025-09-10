"use client";

import { HeartPulse, CalendarDays, BellRing, Ambulance } from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { useLocalization } from '@/hooks/use-localization';

interface FeatureCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
}

function FeatureCard({ icon, title, description }: FeatureCardProps) {
  return (
    <Card className="hover:shadow-xl transition-shadow duration-300 ease-in-out cursor-pointer bg-card/80 backdrop-blur-sm">
      <CardHeader className="flex flex-row items-center gap-4 space-y-0 pb-4">
        <div className="bg-primary/20 p-3 rounded-full">
          {icon}
        </div>
        <CardTitle className="font-headline text-xl font-bold">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <CardDescription className="text-base">{description}</CardDescription>
      </CardContent>
    </Card>
  );
}

export default function Home() {
  const t = useLocalization();

  const features = [
    {
      icon: <HeartPulse className="h-8 w-8 text-primary" />,
      title: t.healthInfo,
      description: t.healthInfoDesc,
    },
    {
      icon: <CalendarDays className="h-8 w-8 text-primary" />,
      title: t.appointments,
      description: t.appointmentsDesc,
    },
    {
      icon: <BellRing className="h-8 w-8 text-primary" />,
      title: t.reminders,
      description: t.remindersDesc,
    },
    {
      icon: <Ambulance className="h-8 w-8 text-primary" />,
      title: t.emergency,
      description: t.emergencyDesc,
    },
  ];

  return (
    <div className="container py-8 md:py-12">
      <div className="grid gap-8 sm:grid-cols-1 md:grid-cols-2">
        {features.map((feature, index) => (
          <FeatureCard
            key={index}
            icon={feature.icon}
            title={feature.title}
            description={feature.description}
          />
        ))}
      </div>
    </div>
  );
}
