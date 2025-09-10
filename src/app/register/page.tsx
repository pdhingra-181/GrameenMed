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
import { UserPlus } from "lucide-react";
import { useState, useEffect } from "react";
import { auth } from "@/lib/firebase";
import { RecaptchaVerifier, signInWithPhoneNumber, ConfirmationResult } from "firebase/auth";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from 'next/navigation';

// Extend window type to include recaptchaVerifier
declare global {
  interface Window {
    recaptchaVerifier?: RecaptchaVerifier;
    confirmationResult?: ConfirmationResult;
  }
}

export default function RegistrationPage() {
  const [name, setName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("+91");
  const [otp, setOtp] = useState("");
  const [isOtpSent, setIsOtpSent] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const { toast } = useToast();
  const router = useRouter();

  useEffect(() => {
    // This effect runs once on mount to set up the reCAPTCHA verifier.
    // It's essential for Firebase Phone Authentication to work.
    window.recaptchaVerifier = new RecaptchaVerifier(auth, "recaptcha-container", {
      'size': 'invisible',
      'callback': (response: any) => {
        // reCAPTCHA solved, allow signInWithPhoneNumber.
      }
    });
  }, []);

  const handleSendOtp = async () => {
    if (!name.trim()) {
      toast({
        title: "Invalid Name",
        description: "Please enter your full name.",
        variant: "destructive",
      });
      return;
    }
    if (!phoneNumber || !/^\+[1-9]\d{1,14}$/.test(phoneNumber)) {
       toast({
        title: "Invalid Phone Number",
        description: "Please enter a valid phone number with a country code (e.g., +91...)",
        variant: "destructive",
      });
      return;
    }

    try {
      const appVerifier = window.recaptchaVerifier!;
      const confirmationResult = await signInWithPhoneNumber(auth, phoneNumber, appVerifier);
      window.confirmationResult = confirmationResult;
      setIsOtpSent(true);
      toast({
        title: "OTP Sent",
        description: "An OTP has been sent to your phone number.",
      });
    } catch (error: any) {
      console.error("Error sending OTP:", error);
      toast({
        title: "Error",
        description: `Failed to send OTP: ${error.message}`,
        variant: "destructive",
      });
    }
  };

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
                      placeholder="Enter your full name" 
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
                    placeholder="123456" 
                    className="text-lg p-4" 
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                  />
                </div>
              )}
            </div>
        </CardContent>
        <CardFooter>
          {!isOtpSent ? (
            <Button className="w-full text-lg p-6" onClick={handleSendOtp}>Send OTP</Button>
          ) : (
            <Button className="w-full text-lg p-6" onClick={handleVerifyOtp} disabled={isVerifying}>
              {isVerifying ? 'Verifying...' : 'Verify OTP'}
            </Button>
          )}
        </CardFooter>
      </Card>
    </div>
  );
}
