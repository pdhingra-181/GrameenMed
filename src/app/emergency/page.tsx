
"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useLanguage } from "@/hooks/use-language";
import { PhoneCall, Siren } from "lucide-react";

export default function EmergencyPage() {
  const { t } = useLanguage();

  const handleCallHelp = () => {
    // This is a placeholder. In a real app, this would trigger
    // a backend process to alert doctors, call a number, etc.
    alert("Emergency services have been alerted. Help is on the way.");
  };

  return (
    <div className="flex justify-center items-center h-[calc(100vh-120px)] bg-red-50 dark:bg-red-900/20 p-4 sm:p-6 md:p-8">
      <Card className="w-full max-w-2xl text-center border-2 border-destructive bg-destructive/10">
        <CardHeader>
          <div className="flex justify-center mb-4">
            <Siren className="h-16 w-16 text-destructive" />
          </div>
          <CardTitle className="text-4xl font-bold text-destructive">
            {t('emergency_nav')}
          </CardTitle>
          <CardDescription className="text-lg text-destructive/90 mt-2">
            If this is a life-threatening emergency, please call your local emergency number immediately.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-6">
          <p className="text-base text-foreground/80">
            For urgent medical assistance through our platform, press the button below. This will instantly notify the nearest available medical professionals associated with your account.
          </p>
          <Button 
            size="lg" 
            variant="destructive"
            className="h-20 w-full max-w-sm text-2xl animate-pulse"
            onClick={handleCallHelp}
          >
            <PhoneCall className="mr-4 h-8 w-8" />
            Call for Help
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

