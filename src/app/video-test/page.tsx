
'use client';

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { TestTube, Video } from "lucide-react";
import Link from 'next/link';

export default function VideoTestPage() {
  const meetingId = 'test-call-123';

  return (
    <div className="flex justify-center items-center min-h-screen bg-background p-4 sm:p-6 md:p-8">
      <Card className="w-full max-w-2xl text-center">
        <CardHeader>
          <div className="flex justify-center mb-4">
            <TestTube className="h-12 w-12 text-primary" />
          </div>
          <CardTitle className="text-3xl">Video Call Test Page</CardTitle>
          <CardDescription className="text-lg">
            Use these buttons to simulate two users joining the same call. Open one in your current window and the other in an incognito window.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col sm:flex-row justify-center items-center gap-4">
            <Button asChild size="lg">
                <Link href={`/video/${meetingId}`} target="_blank" rel="noopener noreferrer">
                    <Video className="mr-2 h-5 w-5" />
                    Join as User 1
                </Link>
            </Button>
            <Button asChild size="lg" variant="secondary">
                 <Link href={`/video/${meetingId}`} target="_blank" rel="noopener noreferrer">
                    <Video className="mr-2 h-5 w-5" />
                    Join as User 2
                </Link>
            </Button>
        </CardContent>
      </Card>
    </div>
  );
}
