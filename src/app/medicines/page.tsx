
"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Search, Store, Tag, Stethoscope, ShieldCheck, TestTube, Heart, Wind, Bone, Droplets, Smile, Baby, Shield, Activity, Pill, Loader2, ServerCrash } from "lucide-react";
import { getMedicines, Medicine } from "@/app/actions/getMedicines";
import { MedicineRequestDialog } from "@/components/medicine-request-dialog";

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
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  const [isRequesting, setIsRequesting] = useState<Medicine | null>(null);

  useEffect(() => {
    const fetchMedicines = async () => {
      setLoading(true);
      setError(null);
      const result = await getMedicines();
      if (result.success) {
        setMedicines(result.medicines || []);
      } else {
        setError(result.error || "Failed to fetch medicines.");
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
  

  const filteredMedicines = searchTerm.length > 1 ? medicines.filter(medicine => 
    medicine.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    medicine.category.toLowerCase().includes(searchTerm.toLowerCase())
  ) : [];

  return (
    <div className="bg-gray-50 dark:bg-gray-900 min-h-screen">
      <div className="bg-teal-700 dark:bg-teal-900 text-white p-8">
        <div className="container mx-auto">
          <h1 className="text-4xl font-bold mb-4 text-center">Buy Medicines and Essentials</h1>
          <div className="relative max-w-lg mx-auto">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <Input
              type="text"
              placeholder="Search for medicines..."
              className="w-full pl-10 pr-4 py-2 text-black rounded-full text-lg"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            {searchTerm.length > 1 && (
              <Card className="absolute top-full mt-2 w-full max-h-96 overflow-y-auto z-10">
                <CardContent className="p-2">
                  {loading && (
                    <div className="flex items-center justify-center p-4">
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Loading...
                    </div>
                  )}
                  {error && (
                    <div className="flex items-center justify-center p-4 text-destructive">
                      <ServerCrash className="mr-2 h-5 w-5" /> {error}
                    </div>
                  )}
                  {!loading && !error && filteredMedicines.length === 0 && (
                    <div className="p-4 text-center text-muted-foreground">No medicines found.</div>
                  )}
                  {!loading && !error && filteredMedicines.length > 0 && (
                     <ul className="divide-y">
                      {filteredMedicines.map(med => (
                        <li key={med.id} className="p-3 flex justify-between items-center">
                          <div>
                            <p className="font-bold text-base text-gray-800">{med.name}</p>
                            <p className="text-sm text-gray-600">by {med.manufacturer}</p>
                          </div>
                          <div className="text-right">
                             <p className="font-semibold text-base text-gray-900">${med.price.toFixed(2)}</p>
                             <Button size="sm" className="mt-1" onClick={() => setIsRequesting(med)}>
                                <Pill className="mr-2 h-4 w-4"/>
                                Request
                             </Button>
                          </div>
                        </li>
                      ))}
                     </ul>
                  )}
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>

      <div className="container mx-auto p-4 md:p-8">
        {/* Quick Links Section */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-12">
            {quickLinks.map((link) => {
                const Icon = link.icon;
                return (
                    <Card key={link.name} className="flex flex-col items-center justify-center p-4 hover:shadow-lg transition-shadow cursor-pointer">
                        <Icon className="h-8 w-8 text-primary mb-2" />
                        <span className="text-center font-medium text-sm">{link.name}</span>
                    </Card>
                )
            })}
        </div>
        
        {/* Browse by Health Conditions Section */}
        <h2 className="text-2xl font-bold mb-6 text-center">Browse by Health Conditions</h2>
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
      </div>

      {isRequesting && (
        <MedicineRequestDialog 
          medicine={isRequesting}
          open={!!isRequesting}
          onOpenChange={(isOpen) => !isOpen && setIsRequesting(null)}
        />
      )}
    </div>
  );
}
