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

export default function RegistrationPage() {
  return (
    <div className="flex justify-center items-center min-h-screen bg-background p-4 sm:p-6 md:p-8">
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
          <form>
            <div className="grid w-full items-center gap-6">
              <div className="flex flex-col space-y-2">
                <Label htmlFor="name" className="text-lg">Name (नाम)</Label>
                <Input id="name" placeholder="Enter your full name" className="text-lg p-4" />
              </div>
              <div className="flex flex-col space-y-2">
                <Label htmlFor="phone" className="text-lg">Phone Number (फ़ोन नंबर)</Label>
                <Input id="phone" placeholder="Enter your phone number" className="text-lg p-4" />
              </div>
            </div>
          </form>
        </CardContent>
        <CardFooter>
          <Button className="w-full text-lg p-6">Register</Button>
        </CardFooter>
      </Card>
    </div>
  );
}
