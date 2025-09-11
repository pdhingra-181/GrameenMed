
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

function formatTimestamp(timestamp: any) {
  if (!timestamp) return 'N/A';
  // Firestore timestamps on the server can be objects with _seconds and _nanoseconds
  if (timestamp._seconds) {
    return new Date(timestamp._seconds * 1000).toLocaleString();
  }
  // Timestamps from the client might be Date objects
  if (timestamp.toDate) {
    return timestamp.toDate().toLocaleString();
  }
  return 'Invalid Date';
}

export default async function DashboardPage() {
  const { success, appointments, error } = await getAppointments();

  return (
    <div className="flex justify-center items-start min-h-screen bg-background p-4 sm:p-6 md:p-8">
      <Card className="w-full max-w-6xl bg-card/80 backdrop-blur-sm border-border">
        <CardHeader>
          <CardTitle className="text-3xl">Doctor's Dashboard</CardTitle>
          <CardDescription className="text-lg">
            View and manage patient consultancy requests.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {error && <p className="text-destructive">{error}</p>}
          {success && (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Patient Name</TableHead>
                  <TableHead>Patient Email</TableHead>
                  <TableHead className="w-[40%]">Description</TableHead>
                  <TableHead>Submitted At</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Attachment</TableHead>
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
                      <Badge variant={appointment.status === 'pending' ? 'destructive' : 'default'}>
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
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
