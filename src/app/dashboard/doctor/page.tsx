"use client";

import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui/card';
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Calendar, ClipboardList, Siren, Video, Phone, MessageSquare } from 'lucide-react';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';

const appointments = [
  {
    patient: {
      name: 'Aarav Sharma',
      avatar: '/placeholder.svg',
      fallback: 'AS',
    },
    time: '10:00 AM',
    type: 'Video',
    status: 'Confirmed',
  },
  {
    patient: {
      name: 'Priya Patel',
      avatar: '/placeholder.svg',
      fallback: 'PP',
    },
    time: '11:30 AM',
    type: 'In-Person',
    status: 'Pending',
  },
  {
    patient: {
      name: 'Rohan Gupta',
      avatar: '/placeholder.svg',
      fallback: 'RG',
    },
    time: '02:00 PM',
    type: 'Video',
    status: 'Completed',
  },
];

const prescriptions = [
    {
        id: "PRES-001",
        patient: "Aarav Sharma",
        date: "2024-07-29",
        status: "Filled",
    },
    {
        id: "PRES-002",
        patient: "Priya Patel",
        date: "2024-07-29",
        status: "Pending",
    },
    {
        id: "PRES-003",
        patient: "Rohan Gupta",
        date: "2024-07-28",
        status: "Filled",
    },
];

export default function DoctorDashboard() {
  const { toast } = useToast();
  const [emergencyStatus, setEmergencyStatus] = useState<'synced' | 'pending' | null>(null);

  const handleEmergency = async () => {
     if ('serviceWorker' in navigator && 'SyncManager' in window) {
      try {
        const registration = await navigator.serviceWorker.ready;
        // In a real app, you'd save more meaningful data
        localStorage.setItem('emergency_request_doctor', JSON.stringify({ timestamp: new Date().toISOString(), doctor: 'Dr. John Doe' }));
        await registration.sync.register('sync-emergency');
        setEmergencyStatus('pending');
        toast({
          title: "Request Queued",
          description: "Emergency alert is pending and will be sent when you're online.",
        });
      } catch (error) {
        console.error('Background sync registration failed:', error);
        toast({
          title: "Error",
          description: "Could not queue emergency request.",
          variant: "destructive",
        });
      }
    } else {
       toast({
        title: "Feature Not Supported",
        description: "Background sync is not supported in your browser.",
        variant: "destructive",
      });
    }
  }

  useEffect(() => {
    const handleSyncMessage = (event: MessageEvent) => {
        if (event.data.type === 'sync' && event.data.tag === 'sync-emergency') {
            console.log('Sync event received from service worker for emergency.');
            toast({
                title: "Back Online!",
                description: "Sending emergency alert...",
            });
            // Here you would typically have a function to actually send the request
            // For now, we'll just simulate success
            const emergencyData = localStorage.getItem('emergency_request_doctor');
            if (emergencyData) {
                console.log('Simulating sending emergency data:', emergencyData);
                // After successful API call:
                setEmergencyStatus('synced');
                localStorage.removeItem('emergency_request_doctor');
                 toast({
                    title: "Success",
                    description: "Emergency alert sent successfully!",
                });
            }
        }
    };
    navigator.serviceWorker.addEventListener('message', handleSyncMessage);
    return () => {
        navigator.serviceWorker.removeEventListener('message', handleSyncMessage);
    }
  }, [toast]);


  return (
    <div className="min-h-screen bg-background text-foreground p-4 sm:p-6 md:p-8">
      <div className="container mx-auto">
        <header className="mb-8">
          <h1 className="text-4xl font-bold">Doctor's Dashboard</h1>
          <p className="text-lg text-foreground/80">Manage your appointments, prescriptions, and patient interactions.</p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <Card className="bg-card/80 backdrop-blur-sm border-border">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="flex items-center gap-2 text-2xl">
                  <Calendar className="h-6 w-6" />
                  Today's Appointments (आज की नियुक्तियाँ)
                </CardTitle>
                <Button variant="outline">View All</Button>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Patient (मरीज़)</TableHead>
                      <TableHead>Time (समय)</TableHead>
                      <TableHead>Type (प्रकार)</TableHead>
                      <TableHead>Actions (कार्रवाई)</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {appointments.map((appt, index) => (
                      <TableRow key={index} className={appt.status === 'Completed' ? 'opacity-50' : ''}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <Avatar>
                              <AvatarImage src={appt.patient.avatar} alt={appt.patient.name} />
                              <AvatarFallback>{appt.patient.fallback}</AvatarFallback>
                            </Avatar>
                            <span className="font-medium">{appt.patient.name}</span>
                          </div>
                        </TableCell>
                        <TableCell>{appt.time}</TableCell>
                        <TableCell>
                          <Badge variant={appt.status === 'Confirmed' ? 'default' : appt.status === 'Pending' ? 'secondary' : 'outline'} className="capitalize">
                            {appt.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="flex gap-2">
                          <Button variant="ghost" size="icon" className="hover:bg-accent">
                            <Video className="h-5 w-5" />
                          </Button>
                          <Button variant="ghost" size="icon" className="hover:bg-accent">
                            <Phone className="h-5 w-5" />
                          </Button>
                           <Button variant="ghost" size="icon" className="hover:bg-accent">
                            <MessageSquare className="h-5 w-5" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-8">
            <Card className="bg-card/80 backdrop-blur-sm border-border">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="flex items-center gap-2 text-2xl">
                  <Siren className="h-6 w-6 text-destructive" />
                  Emergency (आपातकालीन)
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="mb-4 text-foreground/80">A patient requires immediate attention.</p>
                <div className="flex items-center gap-3 mb-4">
                    <Avatar>
                        <AvatarImage src="/placeholder.svg" alt="Vikram Singh" />
                        <AvatarFallback>VS</AvatarFallback>
                    </Avatar>
                    <span className="font-medium">Vikram Singh</span>
                </div>
              </CardContent>
              <CardFooter className="flex-col gap-2">
                 <div className="flex w-full items-center gap-2">
                    <Button className="w-full bg-destructive hover:bg-destructive/90 text-destructive-foreground" onClick={handleEmergency}>
                        Respond Now
                    </Button>
                    {emergencyStatus === 'pending' && <span title="Pending">⏳</span>}
                    {emergencyStatus === 'synced' && <span title="Synced">✔️</span>}
                 </div>
              </CardFooter>
            </Card>

            <Card className="bg-card/80 backdrop-blur-sm border-border">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-2xl">
                  <ClipboardList className="h-6 w-6" />
                  Prescriptions (नुस्खे)
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                    {prescriptions.slice(0, 2).map((p) => (
                         <div key={p.id} className="flex justify-between items-center">
                            <div>
                                <p className="font-semibold">{p.patient}</p>
                                <p className="text-sm text-foreground/70">{p.id} - {p.date}</p>
                            </div>
                            <Badge variant={p.status === 'Filled' ? 'default' : 'secondary'}>{p.status}</Badge>
                        </div>
                    ))}
                </div>
              </CardContent>
              <CardFooter>
                 <Button variant="outline" className="w-full">View All Prescriptions</Button>
              </CardFooter>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
