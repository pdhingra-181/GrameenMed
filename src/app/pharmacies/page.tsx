
"use client";

import { useState, useEffect, useMemo } from 'react';
import {
  APIProvider,
  Map,
  useMap,
  AdvancedMarker,
} from '@vis.gl/react-google-maps';
import { Loader2, MapPin, Store } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

const PharmacyMap = ({ setPharmacies, setUserPosition, userPosition }: { setPharmacies: (p: google.maps.places.PlaceResult[]) => void, setUserPosition: (p: google.maps.LatLngLiteral) => void, userPosition: google.maps.LatLngLiteral | null }) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const map = useMap();
  const { toast } = useToast();

  useEffect(() => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser.');
      setLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const pos = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };
        setUserPosition(pos);
      },
      () => {
        setError('The Geolocation service failed.');
        setLoading(false);
      }
    );
  }, [setUserPosition]);

  useEffect(() => {
    if (!userPosition || !map) {
      return;
    }

    map.panTo(userPosition);

    const service = new google.maps.places.PlacesService(map);
    const request: google.maps.places.PlaceSearchRequest = {
      location: userPosition,
      radius: 5000, 
      type: 'pharmacy',
    };

    service.nearbySearch(request, (results, status) => {
      setLoading(false);
      if (status === google.maps.places.PlacesServiceStatus.OK && results) {
        setPharmacies(results);
      } else if (status === google.maps.places.PlacesServiceStatus.ZERO_RESULTS) {
        toast({ title: 'No Pharmacies Found', description: 'No pharmacies were found within a 5km radius.' });
      } else {
        setError(`Failed to fetch pharmacies: ${status}`);
      }
    });
  }, [userPosition, map, toast, setPharmacies]);

  if (loading) {
    return (
      <div className="absolute inset-0 bg-background/80 flex items-center justify-center z-10">
        <Loader2 className="h-8 w-8 animate-spin" />
        <p className="ml-2">Finding nearby pharmacies...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="absolute inset-0 bg-destructive/20 flex items-center justify-center z-10 text-destructive">
        <p>{error}</p>
      </div>
    );
  }

  return null;
};

const PharmacyList = ({ pharmacies, onSelectPharmacy }: { pharmacies: google.maps.places.PlaceResult[], onSelectPharmacy: (location: google.maps.LatLng | null) => void }) => {
    return (
        <Card className="h-full">
            <CardHeader>
                <CardTitle>Nearby Pharmacies</CardTitle>
            </CardHeader>
            <CardContent className="overflow-y-auto h-[calc(100%-80px)]">
                {pharmacies.length === 0 ? (
                    <p className="text-muted-foreground">No pharmacies found.</p>
                ) : (
                    <ul className="space-y-4">
                        {pharmacies.map(place => (
                            <li key={place.place_id} className="border-b pb-4 last:border-b-0">
                                <h3 className="font-semibold">{place.name}</h3>
                                <p className="text-sm text-muted-foreground">{place.vicinity}</p>
                                <div className="flex items-center gap-2 mt-1">
                                    <Badge variant={place.opening_hours?.open_now ? 'default' : 'destructive'}>
                                        {place.opening_hours?.open_now ? 'Open' : 'Closed'}
                                    </Badge>
                                    <span className="text-sm">Rating: {place.rating ?? 'N/A'}</span>
                                </div>
                                <Button size="sm" variant="link" className="p-0 h-auto mt-2" onClick={() => onSelectPharmacy(place.geometry?.location ?? null)}>
                                    View on map
                                </Button>
                            </li>
                        ))}
                    </ul>
                )}
            </CardContent>
        </Card>
    )
}

export default function PharmaciesPage() {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  const [userPosition, setUserPosition] = useState<google.maps.LatLngLiteral | null>(null);
  const [pharmacies, setPharmacies] = useState<google.maps.places.PlaceResult[]>([]);
  const [map, setMap] = useState<google.maps.Map | null>(null);

  const handleSelectPharmacy = (location: google.maps.LatLng | null) => {
    if(map && location) {
        map.panTo(location);
        map.setZoom(15);
    }
  }

  if (!apiKey) {
    return (
      <div className="flex items-center justify-center h-[calc(100vh-80px)]">
        <p className="text-destructive font-bold text-lg p-8 text-center">
          Google Maps API key is missing. Please add it to your .env.local file as NEXT_PUBLIC_GOOGLE_MAPS_API_KEY.
        </p>
      </div>
    );
  }
  
  return (
    <div className="h-[calc(100vh-80px)] grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-background">
        <div className="md:col-span-1 h-full">
            <PharmacyList pharmacies={pharmacies} onSelectPharmacy={handleSelectPharmacy}/>
        </div>
        <div className="md:col-span-2 h-full rounded-lg overflow-hidden relative">
            <APIProvider apiKey={apiKey} libraries={['places']}>
                <Map
                    defaultCenter={{ lat: 20.5937, lng: 78.9629 }} // Default to center of India
                    defaultZoom={5}
                    mapId="pharmacy-map"
                    gestureHandling={'greedy'}
                    disableDefaultUI={true}
                    onLoad={(map) => setMap(map)}
                >
                  {userPosition && (
                    <AdvancedMarker position={userPosition} title="Your Location">
                      <MapPin className="h-8 w-8 text-blue-600" />
                    </AdvancedMarker>
                  )}
                  {pharmacies.map((pharmacy) => (
                    pharmacy.geometry?.location &&
                    <AdvancedMarker
                      key={pharmacy.place_id}
                      position={pharmacy.geometry.location}
                      title={pharmacy.name}
                    >
                      <Store className="text-red-500 h-6 w-6" />
                    </AdvancedMarker>
                  ))}
                </Map>
                <PharmacyMap setPharmacies={setPharmacies} setUserPosition={setUserPosition} userPosition={userPosition}/>
            </APIProvider>
        </div>
    </div>
  );
}
