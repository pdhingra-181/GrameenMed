
"use client";

import { useState, useEffect } from "react";
import { useAuthState } from "react-firebase-hooks/auth";
import { auth } from "@/lib/firebase";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Paperclip } from "lucide-react";
import { createMedicineRequest } from "@/app/actions/createMedicineRequest";
import type { Medicine } from "@/app/actions/getMedicines";
import { useRouter } from "next/navigation";

interface MedicineRequestDialogProps {
  medicine: Medicine;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const MAX_FILE_SIZE_MB = 1;
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

export function MedicineRequestDialog({ medicine, open, onOpenChange }: MedicineRequestDialogProps) {
  const [user, loading] = useAuthState(auth);
  const router = useRouter();
  const { toast } = useToast();
  
  const [patientName, setPatientName] = useState("");
  const [patientEmail, setPatientEmail] = useState("");
  const [description, setDescription] = useState("");
  const [fileDataUrl, setFileDataUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      setPatientName(user.displayName || "");
      setPatientEmail(user.email || "");
    }
  }, [user]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (selectedFile) {
        if (!selectedFile.type.startsWith("image/") && selectedFile.type !== "application/pdf") {
            toast({ variant: "destructive", title: "Invalid File Type", description: "Please upload an image or PDF file." });
            return;
        }

        if (selectedFile.size > MAX_FILE_SIZE_BYTES) {
            toast({ variant: "destructive", title: "File is too large", description: `Please select a file smaller than ${MAX_FILE_SIZE_MB}MB.` });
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

  const handleSubmit = async () => {
    if (!patientName || !patientEmail) {
      toast({ variant: "destructive", title: "Patient details required", description: "Please enter your name and email." });
      return;
    }

    if (!user) {
        toast({ variant: "destructive", title: "Authentication Required", description: "You must be logged in." });
        router.push('/register');
        return;
    }

    setIsSubmitting(true);
    try {
        const result = await createMedicineRequest({
          medicineName: medicine.name,
          patientName,
          patientEmail,
          description,
          fileUrl: fileDataUrl,
          uid: user.uid,
        });

        if (result.success) {
            toast({ title: "Request Submitted", description: "Your medicine request has been sent." });
            onOpenChange(false);
        } else {
            throw new Error(result.error || 'Failed to submit request.');
        }
    } catch (error: any) {
      console.error("Submission error:", error);
      toast({ variant: "destructive", title: "Error", description: error.message });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return null; // Don't render dialog while auth state is loading
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Request Medicine</DialogTitle>
          <DialogDescription>
            Confirm details to request <span className="font-bold">{medicine.name}</span>.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="name" className="text-right">Name</Label>
            <Input id="name" value={patientName} onChange={(e) => setPatientName(e.target.value)} className="col-span-3" />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="email" className="text-right">Email</Label>
            <Input id="email" type="email" value={patientEmail} onChange={(e) => setPatientEmail(e.target.value)} className="col-span-3" />
          </div>
           <div className="grid grid-cols-4 items-start gap-4">
            <Label htmlFor="description" className="text-right pt-2">Notes</Label>
            <Textarea 
              id="description" 
              placeholder="Any extra details for the pharmacy..." 
              value={description} 
              onChange={(e) => setDescription(e.target.value)}
              className="col-span-3"
            />
          </div>
           <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="prescription" className="text-right">Attachment</Label>
            <div className="col-span-3">
              <Input id="prescription" type="file" className="hidden" accept="image/*,application/pdf" onChange={handleFileChange} />
              <Button type="button" variant="outline" className="w-full" onClick={() => document.getElementById('prescription')?.click()}>
                <Paperclip className="mr-2 h-4 w-4" />
                {fileName || "Upload Prescription (Optional)"}
              </Button>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={handleSubmit} disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Submitting...
              </>
            ) : (
              "Submit Request"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
