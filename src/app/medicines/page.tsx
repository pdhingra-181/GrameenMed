
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthState } from "react-firebase-hooks/auth";
import { auth } from "@/lib/firebase";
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
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/hooks/use-language";
import { Loader2, Mic, Paperclip, Send, Pill } from "lucide-react";
import { createMedicineRequest } from "@/app/actions/createMedicineRequest";

const MAX_FILE_SIZE_MB = 1;
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

export default function MedicineBookingPage() {
  const [user, loading] = useAuthState(auth);
  const router = useRouter();
  const { t, language } = useLanguage();
  const { toast } = useToast();

  const [patientName, setPatientName] = useState("");
  const [patientEmail, setPatientEmail] = useState("");
  const [description, setDescription] = useState("");
  const [fileDataUrl, setFileDataUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.push("/register");
    }
    if (user) {
        setPatientName(user.displayName || "");
        setPatientEmail(user.email || "");
    }
  }, [user, loading, router]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (selectedFile) {
      if (!selectedFile.type.startsWith("image/") && selectedFile.type !== "application/pdf") {
        toast({
          variant: "destructive",
          title: t('toast_invalid_file_type'),
          description: t('toast_invalid_file_type_desc'),
        });
        return;
      }

      if (selectedFile.size > MAX_FILE_SIZE_BYTES) {
        toast({
          variant: "destructive",
          title: "File is too large",
          description: `Please select a file smaller than ${MAX_FILE_SIZE_MB}MB.`,
        });
        return;
      }
      
      const reader = new FileReader();
      reader.onload = (loadEvent) => {
        setFileDataUrl(loadEvent.target?.result as string);
        setFileName(selectedFile.name);
      };
      reader.onerror = (error) => {
        console.error("FileReader error:", error);
        toast({ variant: "destructive", title: "Error reading file" });
      };
      reader.readAsDataURL(selectedFile);
    }
  };
  
  const handleVoiceInput = (setter: React.Dispatch<React.SetStateAction<string>>) => {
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

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!patientName.trim() || !patientEmail.trim() || !description.trim()) {
      toast({
        variant: "destructive",
        title: "All fields are required",
        description: "Please fill out all the fields before submitting.",
      });
      return;
    }

    if (!user) {
        toast({
            variant: "destructive",
            title: t('toast_auth_required'),
            description: t('toast_auth_required_desc'),
        });
        return;
    }

    setIsSubmitting(true);
    try {
        const result = await createMedicineRequest({
          patientName,
          patientEmail,
          description,
          fileUrl: fileDataUrl,
          uid: user.uid,
        });

        if (result.success) {
            toast({
              title: "Medicine Request Submitted",
              description: "Your request has been sent for approval.",
            });
            router.push("/");
        } else {
            throw new Error(result.error || t('toast_submission_failed'));
        }
    } catch (error: any) {
      console.error("Submission error:", error);
      toast({
        variant: "destructive",
        title: t('toast_error'),
        description: error.message || t('toast_submission_failed'),
      });
    } finally {
      setIsSubmitting(false);
    }
  };
  
  if (loading || !user) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <Loader2 className="h-12 w-12 animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex justify-center items-center min-h-screen bg-background p-4 sm:p-6 md:p-8">
      <Card className="w-full max-w-2xl bg-card/80 backdrop-blur-sm border-border">
        <form onSubmit={handleSubmit}>
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <Pill className="h-10 w-10 text-primary" />
            </div>
            <CardTitle className="text-3xl">Book Medicine</CardTitle>
            <CardDescription className="text-lg">
              Fill out the form to request your medicines.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-6">
            <div className="flex flex-col space-y-2">
              <Label htmlFor="patientName" className="text-lg">Patient Name</Label>
              <Input
                id="patientName"
                placeholder="Enter patient's full name"
                className="text-lg p-4"
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                required
              />
            </div>
             <div className="flex flex-col space-y-2">
              <Label htmlFor="patientEmail" className="text-lg">Patient Email</Label>
              <Input
                id="patientEmail"
                type="email"
                placeholder="Enter patient's email address"
                className="text-lg p-4"
                value={patientEmail}
                onChange={(e) => setPatientEmail(e.target.value)}
                required
              />
            </div>
            <div className="flex flex-col space-y-2">
              <Label htmlFor="description" className="text-lg">Medicine Details</Label>
              <div className="relative">
                <Textarea
                  id="description"
                  placeholder="Enter the name of medicines, dosage, and quantity..."
                  className="text-lg p-4 pr-12"
                  rows={6}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => handleVoiceInput(setDescription)}
                  className="absolute bottom-2 right-2"
                >
                  <Mic className="h-5 w-5" />
                </Button>
              </div>
            </div>
            <div className="flex flex-col space-y-2">
              <Label htmlFor="prescription" className="text-lg">{t('prescription_upload_label')}</Label>
              <div className="relative">
                <Input
                  id="prescription"
                  type="file"
                  className="hidden"
                  accept="image/*,application/pdf"
                  onChange={handleFileChange}
                />
                <Button type="button" variant="outline" className="w-full text-lg p-6" onClick={() => document.getElementById('prescription')?.click()}>
                  <Paperclip className="mr-2 h-5 w-5" />
                  {fileName || t('choose_file')}
                </Button>
              </div>
              <p className="text-sm text-muted-foreground">{t('file_type_hint')}</p>
            </div>
          </CardContent>
          <CardFooter>
            <Button type="submit" className="w-full text-lg p-6" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  {t('submitting')}
                </>
              ) : (
                <>
                  <Send className="mr-2 h-5 w-5" />
                  {t('submit_request')}
                </>
              )}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
