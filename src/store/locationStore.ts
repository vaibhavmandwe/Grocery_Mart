import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface LocationData {
  latitude: number;
  longitude: number;
  area: string;
  city: string;
  state: string;
  pincode: string;
  formattedAddress: string;
}

interface LocationStore {
  location: LocationData | null;
  isLocationModalOpen: boolean;
  setLocation: (location: LocationData | null) => void;
  setLocationModalOpen: (open: boolean) => void;
  clearLocation: () => void;
}

export const useLocationStore = create<LocationStore>()(
  persist(
    (set) => ({
      location: null,
      isLocationModalOpen: false,
      setLocation: (location) => set({ location }),
      setLocationModalOpen: (open) => set({ isLocationModalOpen: open }),
      clearLocation: () => set({ location: null }),
    }),
    {
      name: 'location-storage',
    }
  )
);
