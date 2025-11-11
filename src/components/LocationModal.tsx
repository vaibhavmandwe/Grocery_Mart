import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useLocationStore, LocationData } from '@/store/locationStore';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { MapPin, Loader2, Navigation } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function LocationModal() {
  const { isLocationModalOpen, setLocationModalOpen, setLocation } = useLocationStore();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [manualPincode, setManualPincode] = useState('');

  const reverseGeocode = async (lat: number, lon: number): Promise<LocationData | null> => {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&addressdetails=1`
      );
      const data = await response.json();

      if (data.error) {
        throw new Error('Location not found');
      }

      const address = data.address;
      const locationData: LocationData = {
        latitude: lat,
        longitude: lon,
        area: address.suburb || address.neighbourhood || address.residential || '',
        city: address.city || address.town || address.village || '',
        state: address.state || '',
        pincode: address.postcode || '',
        formattedAddress: `${address.suburb || address.neighbourhood || ''}, ${address.city || address.town || ''}`,
      };

      return locationData;
    } catch (error) {
      console.error('Geocoding error:', error);
      return null;
    }
  };

  const geocodeByPincode = async (pincode: string): Promise<LocationData | null> => {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?postalcode=${pincode}&country=India&format=json&addressdetails=1&limit=1`
      );
      const data = await response.json();

      if (!data || data.length === 0) {
        throw new Error('Location not found for this pincode');
      }

      const result = data[0];
      const address = result.address;
      
      const locationData: LocationData = {
        latitude: parseFloat(result.lat),
        longitude: parseFloat(result.lon),
        area: address.suburb || address.neighbourhood || address.residential || '',
        city: address.city || address.town || address.village || '',
        state: address.state || '',
        pincode: pincode,
        formattedAddress: `${address.suburb || address.neighbourhood || ''}, ${address.city || address.town || ''}`,
      };

      return locationData;
    } catch (error) {
      console.error('Geocoding error:', error);
      return null;
    }
  };

  const saveLocationToProfile = async (locationData: LocationData) => {
    if (!user) return;

    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          metadata: {
            location: {
              latitude: locationData.latitude,
              longitude: locationData.longitude,
              area: locationData.area,
              city: locationData.city,
              state: locationData.state,
              pincode: locationData.pincode,
              formattedAddress: locationData.formattedAddress,
            },
          },
        })
        .eq('user_id', user.id);

      if (error) throw error;
    } catch (error) {
      console.error('Failed to save location:', error);
      toast.error('Failed to save location to profile');
    }
  };

  const handleGetCurrentLocation = async () => {
    if (!navigator.geolocation) {
      toast.error('Geolocation is not supported by your browser');
      return;
    }

    setLoading(true);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        const locationData = await reverseGeocode(latitude, longitude);

        if (locationData) {
          setLocation(locationData);
          await saveLocationToProfile(locationData);
          toast.success('Location updated successfully');
          setLocationModalOpen(false);
        } else {
          toast.error('Failed to fetch location details. Please try manual entry.');
        }

        setLoading(false);
      },
      (error) => {
        setLoading(false);
        if (error.code === error.PERMISSION_DENIED) {
          toast.error('Location permission denied. Please allow location access or enter manually.');
        } else {
          toast.error('Failed to get location. Please try manual entry.');
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  };

  const handleManualLocation = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!manualPincode || manualPincode.length < 5) {
      toast.error('Please enter a valid pincode');
      return;
    }

    setLoading(true);

    const locationData = await geocodeByPincode(manualPincode);

    if (locationData) {
      setLocation(locationData);
      await saveLocationToProfile(locationData);
      toast.success('Location updated successfully');
      setLocationModalOpen(false);
      setManualPincode('');
    } else {
      toast.error('Failed to find location for this pincode. Please try a different pincode.');
    }

    setLoading(false);
  };

  return (
    <Dialog open={isLocationModalOpen} onOpenChange={setLocationModalOpen}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <MapPin className="h-5 w-5 text-primary" />
            <DialogTitle>Set Your Location</DialogTitle>
          </div>
          <DialogDescription>
            Enable location access to see nearby products and delivery options
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="auto" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="auto">Auto Detect</TabsTrigger>
            <TabsTrigger value="manual">Manual Entry</TabsTrigger>
          </TabsList>

          <TabsContent value="auto" className="space-y-4 pt-4">
            <div className="flex flex-col items-center gap-4 py-6">
              <div className="rounded-full bg-primary/10 p-6">
                <Navigation className="h-12 w-12 text-primary" />
              </div>
              <p className="text-center text-sm text-muted-foreground">
                Click the button below to automatically detect your current location
              </p>
              <Button
                onClick={handleGetCurrentLocation}
                disabled={loading}
                size="lg"
                className="w-full"
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Detecting Location...
                  </>
                ) : (
                  <>
                    <Navigation className="mr-2 h-4 w-4" />
                    Use Current Location
                  </>
                )}
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="manual" className="space-y-4 pt-4">
            <form onSubmit={handleManualLocation} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="pincode">Enter Pincode</Label>
                <Input
                  id="pincode"
                  placeholder="e.g., 440001"
                  value={manualPincode}
                  onChange={(e) => setManualPincode(e.target.value)}
                  maxLength={6}
                  pattern="[0-9]{6}"
                  disabled={loading}
                />
                <p className="text-xs text-muted-foreground">
                  We'll fetch your area details based on the pincode
                </p>
              </div>
              <Button type="submit" disabled={loading} className="w-full">
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Fetching Location...
                  </>
                ) : (
                  'Confirm Location'
                )}
              </Button>
            </form>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
