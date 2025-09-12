
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useLanguage } from "@/hooks/use-language";
import { PhoneCall, Siren, MapPin, Loader2, HeartPulse, Wind, Bandage, BrainCircuit, Unplug, Baby, Drama, Leaf, CircleHelp } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

type Location = {
  latitude: number;
  longitude: number;
} | null;

const emergencyTypes = [
    { name: "cardiac", icon: HeartPulse },
    { name: "respiratory", icon: Wind },
    { name: "trauma", icon: Bandage },
    { name: "neurological", icon: BrainCircuit },
    { name: "abdominal", icon: Unplug },
    { name: "obstetric", icon: Baby },
    { name: "psychiatric", icon: Drama },
    { name: "environmental", icon: Leaf },
    { name: "other", icon: CircleHelp },
];


export default function EmergencyPage() {
  const { t } = useLanguage();
  const { toast } = useToast();

  const [emergencyType, setEmergencyType] = useState("");
  const [location, setLocation] = useState<Location>(null);
  const [details, setDetails] = useState("");
  const [isFetchingLocation, setIsFetchingLocation] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleGetLocation = () => {
    if (!navigator.geolocation) {
      toast({
        variant: "destructive",
        title: t('toast_geolocation_not_supported_title'),
        description: t('toast_geolocation_not_supported_desc'),
      });
      return;
    }

    setIsFetchingLocation(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
        setIsFetchingLocation(false);
        toast({
          title: t('toast_location_acquired_title'),
          description: t('toast_location_acquired_desc'),
        });
      },
      (error) => {
        setIsFetchingLocation(false);
        toast({
          variant: "destructive",
          title: t('toast_location_error_title'),
          description: `${t('toast_location_error_desc')} ${error.message}`,
        });
      }
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!emergencyType) {
        toast({ variant: 'destructive', title: t('toast_emergency_type_required')});
        return;
    }
    if (!location) {
        toast({ variant: 'destructive', title: t('toast_location_required')});
        return;
    }
    setIsSubmitting(true);
    console.log({ emergencyType, location, details });
    // This is a placeholder. In a real app, this would trigger
    // a backend process to alert doctors, call a number, etc.
    setTimeout(() => {
        alert(t('alert_emergency_services_alerted'));
        setIsSubmitting(false);
    }, 1500);
  };

  return (
    <div className="flex justify-center items-center min-h-[calc(100vh-120px)] bg-red-50 dark:bg-red-900/20 p-4 sm:p-6 md:p-8">
      <Card className="w-full max-w-2xl border-2 border-destructive bg-destructive/10">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <Siren className="h-16 w-16 text-destructive" />
          </div>
          <CardTitle className="text-4xl font-bold text-destructive">
            {t('emergency_nav')}
          </CardTitle>
          <CardDescription className="text-lg text-destructive/90 mt-2">
            {t('emergency_page_warning')}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="flex flex-col gap-6">
            <div className="space-y-2">
              <Label htmlFor="emergency-type" className="text-lg font-semibold text-center block">{t('emergency_type_label')}</Label>
               <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
                    {emergencyTypes.map((type) => {
                        const Icon = type.icon;
                        const isSelected = emergencyType === type.name;
                        return (
                        <button
                            type="button"
                            key={type.name}
                            onClick={() => setEmergencyType(type.name)}
                            className={cn(
                                "flex flex-col items-center justify-center gap-2 p-4 rounded-lg border-2 transition-all",
                                isSelected
                                    ? "bg-destructive/20 border-destructive"
                                    : "bg-background/50 hover:bg-destructive/10 border-transparent"
                            )}
                        >
                            <Icon className={cn("h-8 w-8", isSelected ? "text-destructive" : "text-muted-foreground")} />
                            <span className={cn("text-sm font-medium", isSelected ? "text-destructive" : "text-foreground")}>{t(`emergency_types_${type.name}`)}</span>
                        </button>
                        );
                    })}
                </div>
            </div>

            <div className="space-y-2">
                <Label htmlFor="details" className="text-lg font-semibold">{t('additional_details_label')}</Label>
                <Textarea 
                    id="details" 
                    placeholder={t('additional_details_placeholder')} 
                    value={details}
                    onChange={(e) => setDetails(e.target.value)}
                    className="text-lg p-4"
                />
            </div>
            
            <div className="space-y-2">
                <Label className="text-lg font-semibold">{t('live_location_label')}</Label>
                <Button type="button" variant="outline" className="w-full text-lg p-6" onClick={handleGetLocation} disabled={isFetchingLocation}>
                    {isFetchingLocation ? (
                        <>
                            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                            {t('fetching_location_button')}
                        </>
                    ) : (
                        <>
                            <MapPin className="mr-2 h-5 w-5" />
                            {t('get_live_location_button')}
                        </>
                    )}
                </Button>
                {location && (
                    <p className="text-sm text-center text-muted-foreground pt-2">
                        Lat: {location.latitude.toFixed(5)}, Lon: {location.longitude.toFixed(5)}
                    </p>
                )}
            </div>
            
            <Button 
              type="submit"
              size="lg" 
              variant="destructive"
              className="h-20 w-full text-2xl animate-pulse"
              disabled={isSubmitting || !location || !emergencyType}
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-4 h-8 w-8 animate-spin" />
                  {t('alerting_button')}
                </>
              ) : (
                <>
                  <PhoneCall className="mr-4 h-8 w-8" />
                  {t('call_for_help_button')}
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

    
