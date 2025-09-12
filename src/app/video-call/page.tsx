
'use client';

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Video } from "lucide-react";
import Link from 'next/link';
import { useLanguage } from "@/hooks/use-language";

export default function VideoCallPage() {
  const meetingId = 'test-call-123';
  const { t } = useLanguage();

  return (
    <div className="flex justify-center items-center h-[calc(100vh-120px)] bg-background p-4 sm:p-6 md:p-8">
      <Card className="w-full max-w-2xl text-center gap-10">
        <CardHeader>
          <div className="flex justify-center mb-4">
            <Video className="h-12 w-12 text-primary" />
          </div>
          <CardTitle className="text-3xl mb-4">{t('video_call_title')}</CardTitle>
          <CardDescription className="text-lg">
            {t('video_call_desc')}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col sm:flex-row justify-center items-center gap-10">
            <Button asChild size="lg">
                <Link href={`/video/${meetingId}`} target="_blank" rel="noopener noreferrer">
                    <Video className="mr-2 h-5 w-5" />
                    {t('video_call_patient')}
                </Link>
            </Button>
            <Button asChild size="lg" variant="secondary">
                 <Link href={`/video/${meetingId}`} target="_blank" rel="noopener noreferrer">
                    <Video className="mr-2 h-5 w-5" />
                    {t('video_call_doctor')}
                </Link>
            </Button>
        </CardContent>
      </Card>
    </div>
  );
}
