
"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getAppointments } from "@/app/actions/getAppointments";
import Link from 'next/link';
import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { scheduleAppointment } from "@/app/actions/scheduleAppointment";
import { Loader2, Pill, ClipboardList } from "lucide-react";
import { useLanguage } from "@/hooks/use-language";
import { onSnapshot, collection, doc, updateDoc, query, orderBy } from "firebase/firestore";
import { db } from "@/lib/firebase";

type Appointment = {
  id: string;
  userName: string;
  userEmail: string;
  description: string;
  createdAt: any;
  status: 'pending' | 'scheduled' | 'completed';
  fileUrl: string | null;
  meetingTime?: any;
  meetingId?: string;
};

type MedicineRequest = {
    id: string;
    patientName: string;
    patientEmail: string;
    description: string;
    fileUrl: string | null;
    createdAt: any;
    status: 'Pending' | 'Approved' | 'Rejected';
};


function formatTimestamp(timestamp: any) {
  if (!timestamp) return 'N/A';
  // Firestore Timestamps from the server need to be handled differently
  // from Timestamps that come from a snapshot listener.
  if (timestamp.toDate) { // From snapshot
    return timestamp.toDate().toLocaleString();
  }
  if (timestamp._seconds) { // From server action
    return new Date(timestamp._seconds * 1000).toLocaleString();
  }
  return 'Invalid Date';
}

function MedicineRequests() {
    const [requests, setRequests] = useState<MedicineRequest[]>([]);
    const [loading, setLoading] = useState(true);
    const { toast } = useToast();

    useEffect(() => {
        const q = query(collection(db, "medicine_requests"), orderBy("createdAt", "desc"));
        const unsubscribe = onSnapshot(q, (snapshot) => {
            const newRequests = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as MedicineRequest));
            setRequests(newRequests);
            setLoading(false);
        }, (error) => {
            console.error("Error fetching medicine requests:", error);
            toast({ variant: "destructive", title: "Error", description: "Could not fetch medicine requests." });
            setLoading(false);
        });
        return () => unsubscribe();
    }, [toast]);

    const handleStatusUpdate = async (id: string, status: 'Approved' | 'Rejected') => {
        const requestRef = doc(db, "medicine_requests", id);
        try {
            await updateDoc(requestRef, { status });
            toast({ title: "Status Updated", description: `Request has been ${status.toLowerCase()}.` });
        } catch (error) {
            console.error("Error updating status:", error);
            toast({ variant: "destructive", title: "Error", description: "Failed to update status." });
        }
    };

    if (loading) {
        return <div className="flex justify-center items-center p-8"><Loader2 className="h-8 w-8 animate-spin" /></div>;
    }

    if (requests.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center p-12 text-center border-2 border-dashed rounded-lg">
                <Pill className="w-16 h-16 text-muted-foreground mb-4" />
                <h3 className="text-2xl font-bold mb-2">No Medicine Requests</h3>
                <p className="text-muted-foreground">New patient requests for medicine will appear here.</p>
            </div>
        );
    }
    
    return (
        <Table>
            <TableHeader>
                <TableRow>
                    <TableHead>Patient Name</TableHead>
                    <TableHead>Patient Email</TableHead>
                    <TableHead className="w-[30%]">Description</TableHead>
                    <TableHead>Submitted At</TableHead>
                    <TableHead>Attachment</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {requests.map((request) => (
                    <TableRow key={request.id}>
                        <TableCell>{request.patientName}</TableCell>
                        <TableCell>{request.patientEmail}</TableCell>
                        <TableCell>{request.description}</TableCell>
                        <TableCell>{formatTimestamp(request.createdAt)}</TableCell>
                        <TableCell>
                            {request.fileUrl ? (
                                <Button asChild variant="link">
                                    <Link href={request.fileUrl} target="_blank" rel="noopener noreferrer">View File</Link>
                                </Button>
                            ) : (
                                'None'
                            )}
                        </TableCell>
                        <TableCell>
                            <Badge variant={
                                request.status === 'Approved' ? 'default' : 
                                request.status === 'Rejected' ? 'destructive' : 'secondary'
                            }>
                                {request.status}
                            </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                             {request.status === 'Pending' && (
                                <div className="flex gap-2 justify-end">
                                    <Button size="sm" onClick={() => handleStatusUpdate(request.id, 'Approved')}>Accept</Button>
                                    <Button size="sm" variant="destructive" onClick={() => handleStatusUpdate(request.id, 'Rejected')}>Reject</Button>
                                </div>
                            )}
                        </TableCell>
                    </TableRow>
                ))}
            </TableBody>
        </Table>
    );
}

export default function DashboardPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isScheduling, setIsScheduling] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [selectedTime, setSelectedTime] = useState("10:00");
  const { toast } = useToast();
  const { t } = useLanguage();

  const fetchAppointments = async () => {
    setLoading(true);
    const { success, appointments: fetchedAppointments, error: fetchError } = await getAppointments();
    if (success) {
      setAppointments(fetchedAppointments as Appointment[]);
    } else {
      setError(fetchError || "An unknown error occurred");
    }
    setLoading(false);
  };
  
  useEffect(() => {
    fetchAppointments();
  }, []);

  const handleScheduleClick = (appointment: Appointment) => {
    setSelectedAppointment(appointment);
  };

  const handleScheduleSubmit = async () => {
    if (!selectedAppointment || !selectedDate || !selectedTime) {
        toast({ variant: "destructive", title: "Please select a date and time." });
        return;
    }
    setIsScheduling(true);
    const [hours, minutes] = selectedTime.split(':');
    const meetingDateTime = new Date(selectedDate);
    meetingDateTime.setHours(parseInt(hours, 10), parseInt(minutes, 10), 0, 0);

    const meetingId = `${selectedAppointment.id}-${Date.now()}`;

    try {
        const result = await scheduleAppointment(selectedAppointment.id, meetingDateTime, meetingId);
        if (result.success) {
            toast({ title: "Appointment Scheduled", description: "The patient will be notified." });
            setSelectedAppointment(null);
            fetchAppointments(); // Refresh the list
        } else {
            throw new Error(result.error);
        }
    } catch (e: any) {
        toast({ variant: "destructive", title: "Scheduling Failed", description: e.message });
    } finally {
        setIsScheduling(false);
    }
  };

  const renderConsultancyContent = () => {
    if (loading) {
      return <div className="flex justify-center items-center p-8"><Loader2 className="h-8 w-8 animate-spin" /></div>;
    }

    if (error) {
      return <p className="text-destructive text-center p-8">{error}</p>;
    }

    if (appointments.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center p-12 text-center border-2 border-dashed rounded-lg">
                <ClipboardList className="w-16 h-16 text-muted-foreground mb-4" />
                <h3 className="text-2xl font-bold mb-2">No Consultancy Requests</h3>
                <p className="text-muted-foreground">New patient requests for video consultations will appear here.</p>
            </div>
        );
    }

    return (
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Patient Name</TableHead>
            <TableHead>Patient Email</TableHead>
            <TableHead className="w-[30%]">Description</TableHead>
            <TableHead>Submitted At</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Attachment</TableHead>
            <TableHead>Action</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {appointments.map((appointment) => (
            <TableRow key={appointment.id}>
              <TableCell>{appointment.userName}</TableCell>
              <TableCell>{appointment.userEmail}</TableCell>
              <TableCell className="text-muted-foreground">{appointment.description}</TableCell>
              <TableCell>{formatTimestamp(appointment.createdAt)}</TableCell>
              <TableCell>
                <Badge variant={appointment.status === 'pending' ? 'destructive' : appointment.status === 'scheduled' ? 'default' : 'secondary'}>
                  {appointment.status}
                </Badge>
              </TableCell>
              <TableCell>
                {appointment.fileUrl ? (
                  <Button asChild variant="link">
                    <Link href={appointment.fileUrl} target="_blank" rel="noopener noreferrer">View File</Link>
                  </Button>
                ) : (
                  'None'
                )}
              </TableCell>
              <TableCell>
                {appointment.status === 'pending' && (
                    <Button onClick={() => handleScheduleClick(appointment)}>Accept</Button>
                )}
                {appointment.status === 'scheduled' && appointment.meetingId && (
                    <Button asChild variant="secondary">
                      <Link href={`/video/${appointment.meetingId}`}>Join Call</Link>
                    </Button>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    );
  };

  return (
    <>
      <div className="flex-1 space-y-4 p-4 sm:p-6 md:p-8">
        <Card className="w-full bg-card/80 backdrop-blur-sm border-border">
          <CardHeader>
            <CardTitle className="text-3xl">{t('institution_dashboard_title')}</CardTitle>
            <CardDescription className="text-lg">
              {t('institution_dashboard_desc')}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {renderConsultancyContent()}
          </CardContent>
        </Card>
        
        <Card className="w-full bg-card/80 backdrop-blur-sm border-border">
          <CardHeader>
            <CardTitle className="text-3xl">Medicine Requests</CardTitle>
            <CardDescription className="text-lg">
              Manage incoming patient requests for medicine.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <MedicineRequests />
          </CardContent>
        </Card>

      </div>

      <Dialog open={!!selectedAppointment} onOpenChange={(isOpen) => !isOpen && setSelectedAppointment(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Schedule Appointment</DialogTitle>
            <DialogDescription>
              Select a date and time for the video consultation with {selectedAppointment?.userName}.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
              <div className="flex justify-center">
                  <Calendar
                      mode="single"
                      selected={selectedDate}
                      onSelect={setSelectedDate}
                      className="rounded-md border"
                  />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                  <label htmlFor="time" className="text-right">Time</label>
                  <Input 
                      id="time"
                      type="time"
                      value={selectedTime}
                      onChange={(e) => setSelectedTime(e.target.value)}
                      className="col-span-3"
                  />
              </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSelectedAppointment(null)}>Cancel</Button>
            <Button onClick={handleScheduleSubmit} disabled={isScheduling}>
                {isScheduling && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Confirm & Schedule
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
