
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
import { UserPlus } from "lucide-react";
import { useState, useEffect } from "react";
import { auth } from "@/lib/firebase";
import { RecaptchaVerifier, signInWithPhoneNumber, ConfirmationResult, GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from 'next/navigation';

// Extend window type to include recaptchaVerifier
declare global {
  interface Window {
    recaptchaVerifier?: RecaptchaVerifier;
    confirmationResult?: ConfirmationResult;
  }
}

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
  const [phoneNumber, setPhoneNumber] = useState("+91");
  const [otp, setOtp] = useState("");
  const [isOtpSent, setIsOtpSent] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [namePlaceholder, setNamePlaceholder] = useState("Enter your full name");
  const [otpPlaceholder, setOtpPlaceholder] = useState("Enter OTP");
  const { toast } = useToast();
  const router = useRouter();
  const [syncStatus, setSyncStatus] = useState<'synced' | 'pending' | null>(null);


  useEffect(() => {
    if (navigator.onLine) {
      if (!window.recaptchaVerifier) {
        window.recaptchaVerifier = new RecaptchaVerifier(auth, "recaptcha-container", {
          'size': 'invisible',
          'callback': (response: any) => {
            // reCAPTCHA solved, allow signInWithPhoneNumber.
          }
        });
      }
    }

    const savedName = localStorage.getItem('registration_name');
    const savedPhone = localStorage.getItem('registration_phone');
    if (savedName) setName(savedName);
    if (savedPhone) setPhoneNumber(savedPhone);

  }, []);

  useEffect(() => {
    localStorage.setItem('registration_name', name);
  }, [name]);

  useEffect(() => {
    localStorage.setItem('registration_phone', phoneNumber);
  }, [phoneNumber]);
  
  useEffect(() => {
    if (!isOtpSent) {
      const placeholders = ["Enter your full name", "अपना पूरा नाम भरें"];
      let currentIndex = 0;
      const intervalId = setInterval(() => {
        currentIndex = (currentIndex + 1) % placeholders.length;
        setNamePlaceholder(placeholders[currentIndex]);
      }, 2000);

      return () => clearInterval(intervalId);
    }
  }, [isOtpSent]);

  useEffect(() => {
    if (isOtpSent) {
      const placeholders = ["Enter OTP", "OTP दर्ज करें"];
      let currentIndex = 0;
      const intervalId = setInterval(() => {
        currentIndex = (currentIndex + 1) % placeholders.length;
        setOtpPlaceholder(placeholders[currentIndex]);
      }, 2000);

      return () => clearInterval(intervalId);
    }
  }, [isOtpSent]);

  const performRegistration = async () => {
     if (!name.trim()) {
      toast({
        title: "Invalid Name",
        description: "Please enter your full name.",
        variant: "destructive",
      });
      return false;
    }
    if (!phoneNumber || !/^\+[1-9]\d{1,14}$/.test(phoneNumber)) {
       toast({
        title: "Invalid Phone Number",
        description: "Please enter a valid phone number with a country code (e.g., +91...)",
        variant: "destructive",
      });
      return false;
    }

    try {
      if (!window.recaptchaVerifier) {
         window.recaptchaVerifier = new RecaptchaVerifier(auth, "recaptcha-container", {
          'size': 'invisible',
          'callback': () => {}
        });
      }
      const appVerifier = window.recaptchaVerifier!;
      const confirmationResult = await signInWithPhoneNumber(auth, phoneNumber, appVerifier);
      window.confirmationResult = confirmationResult;
      setIsOtpSent(true);
      toast({
        title: "OTP Sent",
        description: "An OTP has been sent to your phone number.",
      });
      return true;
    } catch (error: any) {
      console.error("Error sending OTP:", error);
      toast({
        title: "Error",
        description: `Failed to send OTP: ${error.message}`,
        variant: "destructive",
      });
      return false;
    }
  }

  const handleSendOtp = async () => {
    if (!navigator.onLine) {
        if ('serviceWorker' in navigator && 'SyncManager' in window) {
            navigator.serviceWorker.ready.then(swRegistration => {
                swRegistration.sync.register('sync-registration');
                setSyncStatus('pending');
                toast({
                    title: "You are offline",
                    description: "Your registration request is queued and will be processed when you're back online.",
                });
            });
        } else {
            toast({
                title: "Offline",
                description: "You are currently offline and background sync is not supported.",
                variant: "destructive",
            });
        }
        return;
    }
    await performRegistration();
  };

  useEffect(() => {
    const handleSyncMessage = (event: MessageEvent) => {
        if (event.data.type === 'sync' && event.data.tag === 'sync-registration') {
            console.log('Sync event received from service worker for registration.');
            toast({
                title: "Back Online!",
                description: "Attempting to send OTP...",
            });
            performRegistration().then(success => {
                if (success) {
                    setSyncStatus('synced');
                    localStorage.removeItem('registration_name');
                    localStorage.removeItem('registration_phone');
                } else {
                    setSyncStatus(null); // Or 'failed'
                }
            });
        }
    };
    navigator.serviceWorker.addEventListener('message', handleSyncMessage);
    return () => {
        navigator.serviceWorker.removeEventListener('message', handleSyncMessage);
    }
  }, []);

  const handleVerifyOtp = async () => {
    if (!otp || otp.length !== 6) {
      toast({
        title: "Invalid OTP",
        description: "Please enter the 6-digit OTP.",
        variant: "destructive",
      });
      return;
    }

    setIsVerifying(true);
    try {
      const confirmationResult = window.confirmationResult;
      if (confirmationResult) {
        const result = await confirmationResult.confirm(otp);
        const user = result.user;
        console.log("User signed in successfully:", user);
        toast({
          title: "Success!",
          description: "You have been successfully registered and signed in!",
        });
        router.push('/');
      }
    } catch (error: any) {
      console.error("Error verifying OTP:", error);
       toast({
        title: "Login Failed",
        description: `Invalid OTP or an error occurred. Please try again.`,
        variant: "destructive",
      });
    } finally {
      setIsVerifying(false);
    }
  };

  const handleGoogleSignIn = async () => {
    const provider = new GoogleAuthProvider();
    try {
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      console.log("User signed in with Google successfully:", user);
      toast({
        title: "Success!",
        description: `Welcome, ${user.displayName}!`,
      });
      router.push('/');
    } catch (error: any) {
      if (error.code === 'auth/cancelled-popup-request') {
        console.log("Google Sign-In cancelled by user.");
        return;
      }
      console.error("Error with Google Sign-In:", error);
      toast({
        title: "Google Sign-In Failed",
        description: error.message,
        variant: "destructive",
      });
    }
  };


  return (
    <div className="flex justify-center items-center min-h-screen bg-background p-4 sm:p-6 md:p-8">
      <div id="recaptcha-container"></div>
      <Card className="w-full max-w-md bg-card/80 backdrop-blur-sm border-border">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <UserPlus className="h-10 w-10 text-primary" />
          </div>
          <CardTitle className="text-3xl">Registration Form</CardTitle>
          <CardDescription className="text-lg">
            Create your account to access our services.
          </CardDescription>
        </CardHeader>
        <CardContent>
            <div className="grid w-full items-center gap-6">
              {!isOtpSent ? (
                <>
                  <div className="flex flex-col space-y-2">
                    <Label htmlFor="name" className="text-lg">Full Name (पूरा नाम)</Label>
                    <Input 
                      id="name" 
                      placeholder={namePlaceholder}
                      className="text-lg p-4" 
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </div>
                  <div className="flex flex-col space-y-2">
                    <Label htmlFor="phone" className="text-lg">Phone Number (फ़ोन नंबर)</Label>
                    <Input 
                      id="phone" 
                      placeholder="+91 12345 67890" 
                      className="text-lg p-4" 
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                    />
                  </div>
                </>
              ) : (
                <div className="flex flex-col space-y-2">
                  <Label htmlFor="otp" className="text-lg">Enter OTP (ओटीपी दर्ज करें)</Label>
                  <Input 
                    id="otp" 
                    placeholder={otpPlaceholder} 
                    className="text-lg p-4" 
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                  />
                </div>
              )}
            </div>
        </CardContent>
        <CardFooter className="flex-col gap-4">
            <div className="flex items-center w-full gap-2">
              {!isOtpSent ? (
                <Button className="w-full text-lg p-6" onClick={handleSendOtp}>Send OTP</Button>
              ) : (
                <Button className="w-full text-lg p-6" onClick={handleVerifyOtp} disabled={isVerifying}>
                  {isVerifying ? 'Verifying...' : 'Verify OTP'}
                </Button>
              )}
              {syncStatus === 'pending' && <span title="Pending">⏳</span>}
              {syncStatus === 'synced' && <span title="Synced">✔️</span>}
            </div>

          <div className="relative w-full">
            <Separator className="my-2" />
            <span className="absolute left-1/2 -translate-x-1/2 -translate-y-[18px] bg-card px-2 text-sm text-muted-foreground">OR</span>
          </div>

          <Button variant="outline" className="w-full text-lg p-6" onClick={handleGoogleSignIn}>
            <GoogleIcon className="mr-2 h-6 w-6" />
            Sign in with Google
          </Button>

        </CardFooter>
      </Card>
    </div>
  );
}
