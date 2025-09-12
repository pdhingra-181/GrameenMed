
"use client";

import { useEffect, useState } from "react";
import { useAuthState } from "react-firebase-hooks/auth";
import { auth, db } from "@/lib/firebase";
import { useRouter } from "next/navigation";
import { Loader2, Video, Pill, ClipboardList, Calendar } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Link from 'next/link';
import { collection, query, where, onSnapshot } from "firebase/firestore";

// Define types based on your data structure
type Appointment = {
  id: string;
  description: string;
  createdAt: any;
  status: 'pending' | 'scheduled' | 'completed';
  meetingTime?: any;
  meetingId?: string;
};

type MedicineRequest = {
  id: string;
  medicineName: string;
  createdAt: any;
  status: 'Pending' | 'Approved' | 'Rejected';
};

function formatTimestamp(timestamp: any) {
  if (!timestamp) return 'N/A';
  if (timestamp.toDate) {
    return timestamp.toDate().toLocaleString();
  }
  if (timestamp._seconds) {
    return new Date(timestamp._seconds * 1000).toLocaleString();
  }
  return 'Invalid Date';
}

function compareTimestamps(a: any, b: any) {
    const timeA = a?.toDate ? a.toDate().getTime() : (a?._seconds || 0) * 1000;
    const timeB = b?.toDate ? b.toDate().getTime() : (b?._seconds || 0) * 1000;
    return timeB - timeA; // For descending order
}

function AppointmentsTab({ userId }: { userId: string }) {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) return;
    
    setLoading(true);
    const q = query(
        collection(db, "appointments"), 
        where("userId", "==", userId)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
        const userAppointments = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Appointment));
        userAppointments.sort((a, b) => compareTimestamps(a.createdAt, b.createdAt));
        setAppointments(userAppointments);
        setLoading(false);
    }, (error) => {
        console.error("Error fetching user appointments:", error);
        setLoading(false);
    });

    return () => unsubscribe();
  }, [userId]);

  if (loading) {
    return <div className="flex justify-center items-center p-8"><Loader2 className="h-8 w-8 animate-spin" /></div>;
  }
  
  const isJoinButtonActive = (meetingTime: any) => {
    if (!meetingTime) return false;
    const now = new Date();
    const mt = meetingTime.toDate ? meetingTime.toDate() : new Date(meetingTime._seconds * 1000);
    const tenMinutesBefore = new Date(mt.getTime() - 10 * 60 * 1000);
    const thirtyMinutesAfter = new Date(mt.getTime() + 30 * 60 * 1000);
    return now >= tenMinutesBefore && now <= thirtyMinutesAfter;
  }

  if (appointments.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center border-2 border-dashed rounded-lg mt-4">
        <Calendar className="w-16 h-16 text-muted-foreground mb-4" />
        <h3 className="text-2xl font-bold mb-2">No Appointments Found</h3>
        <p className="text-muted-foreground">Your scheduled video consultations will appear here.</p>
         <Button asChild className="mt-4">
          <Link href="/consult">Book a Consultation</Link>
        </Button>
      </div>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Description</TableHead>
          <TableHead>Date Booked</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Scheduled For</TableHead>
          <TableHead className="text-right">Action</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {appointments.map((appt) => (
          <TableRow key={appt.id}>
            <TableCell className="text-muted-foreground max-w-xs truncate">{appt.description}</TableCell>
            <TableCell>{formatTimestamp(appt.createdAt)}</TableCell>
            <TableCell>
              <Badge variant={appt.status === 'pending' ? 'destructive' : appt.status === 'scheduled' ? 'default' : 'secondary'}>
                {appt.status}
              </Badge>
            </TableCell>
            <TableCell>{appt.meetingTime ? formatTimestamp(appt.meetingTime) : 'Not Scheduled'}</TableCell>
            <TableCell className="text-right">
              {appt.status === 'scheduled' && appt.meetingId && (
                <Button asChild size="sm" disabled={!isJoinButtonActive(appt.meetingTime)}>
                  <Link href={`/video/${appt.meetingId}`}>
                    <Video className="mr-2 h-4 w-4" /> Join Call
                  </Link>
                </Button>
              )}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

function MedicineRequestsTab({ userId }: { userId: string }) {
  const [requests, setRequests] = useState<MedicineRequest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) return;

    setLoading(true);
    const q = query(
        collection(db, "medicine_requests"),
        where("userId", "==", userId)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
        const userRequests = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as MedicineRequest));
        userRequests.sort((a, b) => compareTimestamps(a.createdAt, b.createdAt));
        setRequests(userRequests);
        setLoading(false);
    }, (error) => {
        console.error("Error fetching user medicine requests:", error);
        setLoading(false);
    });
    
    return () => unsubscribe();
  }, [userId]);

  if (loading) {
    return <div className="flex justify-center items-center p-8"><Loader2 className="h-8 w-8 animate-spin" /></div>;
  }

  if (requests.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center border-2 border-dashed rounded-lg mt-4">
        <Pill className="w-16 h-16 text-muted-foreground mb-4" />
        <h3 className="text-2xl font-bold mb-2">No Medicine Requests</h3>
        <p className="text-muted-foreground">Your past and present medicine requests will appear here.</p>
        <Button asChild className="mt-4">
          <Link href="/medicines">Request Medicines</Link>
        </Button>
      </div>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Medicine Name</TableHead>
          <TableHead>Date Requested</TableHead>
          <TableHead className="text-right">Status</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {requests.map((req) => (
          <TableRow key={req.id}>
            <TableCell className="font-medium">{req.medicineName}</TableCell>
            <TableCell>{formatTimestamp(req.createdAt)}</TableCell>
            <TableCell className="text-right">
              <Badge variant={
                req.status === 'Approved' ? 'default' : 
                req.status === 'Rejected' ? 'destructive' : 'secondary'
              }>
                {req.status}
              </Badge>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

export default function ProfilePage() {
  const [user, loading] = useAuthState(auth);
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push("/register");
    }
  }, [user, loading, router]);

  if (loading || !user) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <Loader2 className="h-12 w-12 animate-spin" />
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 sm:p-6 md:p-8">
      <Card className="w-full bg-card/80 backdrop-blur-sm border-border">
        <CardHeader>
          <CardTitle className="text-3xl">My Profile</CardTitle>
          <CardDescription className="text-lg">
            View your appointments and medicine requests.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="appointments" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="appointments">
                <ClipboardList className="mr-2 h-4 w-4" />
                Consultancy Appointments
              </TabsTrigger>
              <TabsTrigger value="medicines">
                <Pill className="mr-2 h-4 w-4" />
                Medicine Requests
              </TabsTrigger>
            </TabsList>
            <TabsContent value="appointments">
              <AppointmentsTab userId={user.uid} />
            </TabsContent>
            <TabsContent value="medicines">
              <MedicineRequestsTab userId={user.uid} />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
