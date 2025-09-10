"use client";

import { Button } from "@/components/ui/button";
import { useLanguage } from "@/hooks/use-language";
import { Globe } from "lucide-react";

export function LanguageToggle() {
  const { language, setLanguage } = useLanguage();

  const toggleLanguage = () => {
    if (language === 'en') {
      setLanguage('hi');
    } else if (language === 'hi') {
      setLanguage('pa');
    } else {
      setLanguage('en');
    }
  };

  return (
    <Button
      variant="outline"
      size="icon"
      className="fixed bottom-4 left-4 h-14 w-14 rounded-full shadow-lg bg-background/80 backdrop-blur-sm border-2 border-primary"
      onClick={toggleLanguage}
    >
      <Globe className="h-6 w-6" />
      <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
        {language.toUpperCase()}
      </span>
      <span className="sr-only">Toggle language</span>
    </Button>
  );
}
