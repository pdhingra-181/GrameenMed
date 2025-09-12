"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { Search, Store, Tag, Stethoscope, ShieldCheck, TestTube, Heart, Wind, Bone, Brain, Droplets, Smile, Baby, Shield, Activity, Leaf, Pill } from "lucide-react";
import { seedMedicines } from "@/app/actions/seedMedicines";
import { getMedicines, Medicine } from "@/app/actions/getMedicines";

const quickLinks = [
    { name: "Pharmacy Near Me", icon: Store, href: "#" },
    { name: "Get 20% off on Medicines", icon: Tag, href: "#" },
    { name: "Doctor Appointment", icon: Stethoscope, href: "/consult" },
    { name: "Health Insurance", icon: ShieldCheck, href: "#" },
    { name: "Lab Tests", icon: TestTube, href: "#" },
];

const healthConditions = [
    { name: "Diabetes Care", icon: Droplets },
    { name: "Cardiac Care", icon: Heart },
    { name: "Stomach Care", icon: Activity },
    { name: "Pain Relief", icon: Bone },
    { name: "Liver Care", icon: Shield },
    { name: "Oral Care", icon: Smile },
    { name: "Respiratory", icon: Wind },
    { name: "Sexual Health", icon: Heart },
    { name: "Elderly Care", icon: Baby },
    { name: "Cold & Immunity", icon: Shield },
];

export default function MedicinePage() {
  const { toast } = useToast();
  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const fetchMedicines = async () => {
      setLoading(true);
      const result = await getMedicines();
      if (result.success) {
        setMedicines(result.medicines || []);
      } else {
        toast({
          variant: "destructive",
          title: "Error fetching medicines",
          description: result.error,
        });
      }
      setLoading(false);
    };
    fetchMedicines();
  }, [toast]);
  
  const handleSeedData = async () => {
    const result = await seedMedicines();
    if (result.success) {
      toast({ title: "Success", description: "Sample medicines seeded." });
      // Re-fetch medicines after seeding
      const fetchResult = await getMedicines();
      if (fetchResult.success) setMedicines(fetchResult.medicines || []);

    } else {
      toast({ variant: "destructive", title: "Error", description: result.error });
    }
  };

  const filteredMedicines = medicines.filter(medicine => 
    medicine.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    medicine.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
    medicine.manufacturer.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="bg-gray-50 dark:bg-gray-900 min-h-screen">
      {/* Header Section */}
      <div className="bg-teal-700 dark:bg-teal-900 text-white p-8">
        <div className="container mx-auto">
          <h1 className="text-4xl font-bold mb-4">Buy Medicines and Essentials</h1>
          <div className="relative max-w-lg">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <Input
              type="text"
              placeholder="Search Medicines"
              className="w-full pl-10 pr-4 py-2 text-black rounded-full"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="container mx-auto p-4 md:p-8">
        {/* Quick Links Section */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-12">
            {quickLinks.map((link) => {
                const Icon = link.icon;
                return (
                    <Card key={link.name} className="flex flex-col items-center justify-center p-4 hover:shadow-lg transition-shadow">
                        <Icon className="h-8 w-8 text-primary mb-2" />
                        <span className="text-center font-medium text-sm">{link.name}</span>
                    </Card>
                )
            })}
        </div>
        
        {/* Browse by Health Conditions Section */}
        <h2 className="text-2xl font-bold mb-6">Browse by Health Conditions</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 mb-12">
            {healthConditions.map((condition) => {
                const Icon = condition.icon;
                return (
                    <Card key={condition.name} className="flex items-center p-4 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors cursor-pointer">
                        <Icon className="h-6 w-6 text-gray-600 dark:text-gray-400 mr-4" />
                        <span className="font-medium text-sm">{condition.name}</span>
                    </Card>
                )
            })}
        </div>

         {/* Medicines Table */}
        <div className="space-y-4">
            <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold">Available Medicines</h2>
                {process.env.NODE_ENV === 'development' && (
                    <Button onClick={handleSeedData} variant="outline">
                        <Pill className="mr-2 h-4 w-4" />
                        Seed Sample Medicines
                    </Button>
                )}
            </div>
            <Card>
                <CardContent className="p-0">
                     <div className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                            <TableRow>
                                <TableHead>Name</TableHead>
                                <TableHead>Category</TableHead>
                                <TableHead>Manufacturer</TableHead>
                                <TableHead>Price</TableHead>
                                <TableHead>Expiry Date</TableHead>
                                <TableHead className="text-right">Availability</TableHead>
                            </TableRow>
                            </TableHeader>
                            <TableBody>
                            {loading ? (
                                <TableRow><TableCell colSpan={6} className="text-center">Loading medicines...</TableCell></TableRow>
                            ) : filteredMedicines.length > 0 ? (
                                filteredMedicines.map((med) => (
                                <TableRow key={med.id}>
                                    <TableCell className="font-medium">{med.name}</TableCell>
                                    <TableCell>{med.category}</TableCell>
                                    <TableCell>{med.manufacturer}</TableCell>
                                    <TableCell>${med.price.toFixed(2)}</TableCell>
                                    <TableCell>{new Date(med.dateOfExpiry).toLocaleDateString()}</TableCell>
                                    <TableCell className="text-right">
                                    <Badge variant={med.isAvailable ? "default" : "destructive"}>
                                        {med.isAvailable ? "Available" : "Out of Stock"}
                                    </Badge>
                                    </TableCell>
                                </TableRow>
                                ))
                            ) : (
                                <TableRow><TableCell colSpan={6} className="text-center">No medicines found.</TableCell></TableRow>
                            )}
                            </TableBody>
                        </Table>
                    </div>
                </CardContent>
            </Card>
        </div>
      </div>
    </div>
  );
}
