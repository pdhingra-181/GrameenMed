
"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { UserPlus, Mic } from "lucide-react";
import { useState, useEffect } from "react";
import { auth } from "@/lib/firebase";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile, GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from 'next/navigation';
import { useLanguage } from "@/hooks/use-language";

function GoogleIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 48 48" {...props}>
      <path fill="#FFC107" d="M43.611 20.083H42V20H24v8h11.303c-1.649 4.657-6.08 8-11.303 8c-6.627 0-12-5.373-12-12s5.373-12 12-12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4C12.955 4 4 12.955 4 24s8.955 20 20 20s20-8.955 20-20c0-1.341-.138-2.65-.389-3.917z" />
      <path fill="#FF3D00" d="m6.306 14.691l6.571 4.819C14.655 15.108 18.961 12 24 12c3.059 0 5.842 1.154 7.961 3.039l5.657-5.657C34.046 6.053 29.268 4 24 4C16.318 4 9.656 8.337 6.306 14.691z" />
      <path fill="#4CAF50" d="M24 44c5.166 0 9.86-1.977 13.409-5.192l-6.19-5.238A11.91 11.91 0 0 1 24 36c-5.222 0-9.612-3.512-11.283-8.194l-6.522 5.025C9.505 39.556 16.227 44 24 44z" />
      <path fill="#1976D2" d="M43.611 20.083H42V20H24v8h11.303c-.792 2.237-2.231 4.166-4.087 5.571l6.19 5.238C42.012 36.49 44 30.686 44 24c0-1.341-.138-2.65-.389-3.917z" />
    </svg>
  );
}


export default function RegistrationPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoginView, setIsLoginView] = useState(false);
  const { toast } = useToast();
  const router = useRouter();
  const { t, language, speak } = useLanguage();
  
  const handleAuthAction = async () => {
    if (isLoginView) {
      // Handle Login
      if (!email || !password) {
        toast({ title: t('toast_login_failed_title'), description: t('toast_email_password_required'), variant: "destructive" });
        return;
      }
      setIsSubmitting(true);
      try {
        await signInWithEmailAndPassword(auth, email, password);
        toast({ title: t('toast_success'), description: t('toast_login_success') });
        router.push('/');
      } catch (error: any) {
        toast({ title: t('toast_login_failed_title'), description: error.message, variant: "destructive" });
      } finally {
        setIsSubmitting(false);
      }
    } else {
      // Handle Registration
      if (!name.trim()) {
        toast({ title: t('toast_invalid_name'), description: t('toast_enter_full_name'), variant: "destructive" });
        return;
      }
      if (!email || !password) {
        toast({ title: t('toast_registration_failed'), description: t('toast_email_password_required'), variant: "destructive" });
        return;
      }
      setIsSubmitting(true);
      try {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(userCredential.user, { displayName: name });
        toast({ title: t('toast_success'), description: t('toast_registration_success') });
        router.push('/');
      } catch (error: any) {
        toast({ title: t('toast_registration_failed'), description: error.message, variant: "destructive" });
      } finally {
        setIsSubmitting(false);
      }
    }
  };

  const handleGoogleSignIn = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
      toast({ title: t('toast_success'), description: t('toast_login_success') });
      router.push('/');
    } catch (error: any) {
      if (error.code === 'auth/cancelled-popup-request') {
        console.log("Google Sign-In cancelled by user.");
        return;
      }
      console.error("Error with Google Sign-In:", error);
      toast({ title: t('toast_google_signin_failed'), description: error.message, variant: "destructive" });
    }
  };

  const handleVoiceInput = (setter: (value: string) => void) => {
    if (typeof window !== 'undefined' && ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window)) {
        const recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
        recognition.lang = language;
        recognition.onresult = (event: any) => {
            setter(event.results[0][0].transcript);
        };
        recognition.start();
    } else {
        toast({
            title: "Voice input not supported",
            description: "Your browser does not support voice input.",
            variant: "destructive",
        });
    }
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-background p-4 sm:p-6 md:p-8">
      <Card className="w-full max-w-md bg-card/80 backdrop-blur-sm border-border">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <UserPlus className="h-10 w-10 text-primary" />
          </div>
          <CardTitle className="text-3xl">{isLoginView ? t('login_form_title') : t('registration_form_title')}</CardTitle>
          <CardDescription className="text-lg">
            {isLoginView ? t('login_form_desc') : t('registration_form_desc')}
          </CardDescription>
        </CardHeader>
        <CardContent>
            <div className="grid w-full items-center gap-6">
              {!isLoginView && (
                <div className="flex flex-col space-y-2">
                  <Label htmlFor="name" className="text-lg">{t('full_name_label')}</Label>
                  <div className="flex items-center gap-2">
                      <Input 
                        id="name" 
                        placeholder={t('name_placeholder')}
                        className="text-lg p-4" 
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        autoComplete="name"
                      />
                      <Button variant="ghost" size="icon" onClick={() => handleVoiceInput(setName)}>
                          <Mic className="h-5 w-5" />
                      </Button>
                  </div>
                </div>
              )}
              <div className="flex flex-col space-y-2">
                <Label htmlFor="email" className="text-lg">{t('email_label')}</Label>
                <Input 
                  id="email"
                  type="email"
                  placeholder={t('email_placeholder')}
                  className="text-lg p-4" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                />
              </div>
              <div className="flex flex-col space-y-2">
                <Label htmlFor="password" className="text-lg">{t('password_label')}</Label>
                <Input 
                  id="password"
                  type="password"
                  placeholder={t('password_placeholder')}
                  className="text-lg p-4" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete={isLoginView ? "current-password" : "new-password"}
                />
              </div>
            </div>
        </CardContent>
        <CardFooter className="flex-col gap-4">
            <Button className="w-full text-lg p-6" onClick={handleAuthAction} disabled={isSubmitting}>
              {isSubmitting ? t('submitting') : (isLoginView ? t('login_button') : t('register_button'))}
            </Button>
            
            <Button variant="link" onClick={() => setIsLoginView(!isLoginView)}>
              {isLoginView ? t('switch_to_register') : t('switch_to_login')}
            </Button>

            <div className="relative w-full">
              <Separator className="my-2" />
              <span className="absolute left-1/2 -translate-x-1/2 -translate-y-[18px] bg-card px-2 text-sm text-muted-foreground">{t('or')}</span>
            </div>

            <Button variant="outline" className="w-full text-lg p-6" onClick={handleGoogleSignIn}>
              <GoogleIcon className="mr-2 h-6 w-6" />
              {t('google_signin')}
            </Button>

        </CardFooter>
      </Card>
    </div>
  );
}
