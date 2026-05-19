import { create } from 'zustand';
import type { ActiveRide } from '@/types';

interface Location {
  address: string;
  lat: number;
  lng: number;
}

interface FareOption {
  type: 'bike' | 'auto' | 'cab' | 'parcel';
  label: string;
  fare: number;
  eta: number;
  description: string;
}

interface RideState {
  pickup: Location | null;
  drop: Location | null;
  selectedFare: FareOption | null;
  activeRide: ActiveRide | null;
  paymentMethod: 'cash' | 'wallet' | 'upi';
  fareOptions: FareOption[];
  setPickup: (loc: Location) => void;
  setDrop: (loc: Location) => void;
  setSelectedFare: (fare: FareOption) => void;
  setActiveRide: (ride: ActiveRide | null) => void;
  setPaymentMethod: (method: 'cash' | 'wallet' | 'upi') => void;
  clearRide: () => void;
}

const defaultFareOptions: FareOption[] = [
  { type: 'bike', label: 'Bike', fare: 65, eta: 4, description: 'Fastest, affordable' },
  { type: 'auto', label: 'Auto', fare: 110, eta: 7, description: 'Comfortable, 3-seater' },
  { type: 'cab', label: 'Cab', fare: 195, eta: 9, description: 'AC, 4-seater' },
  { type: 'parcel', label: 'Parcel', fare: 80, eta: 6, description: 'Send packages' },
];

export const useRideStore = create<RideState>((set) => ({
  pickup: null,
  drop: null,
  selectedFare: null,
  activeRide: null,
  paymentMethod: 'cash',
  fareOptions: defaultFareOptions,
  setPickup: (loc) => set({ pickup: loc }),
  setDrop: (loc) => set({ drop: loc }),
  setSelectedFare: (fare) => set({ selectedFare: fare }),
  setActiveRide: (ride) => set({ activeRide: ride }),
  setPaymentMethod: (method) => set({ paymentMethod: method }),
  clearRide: () => set({ pickup: null, drop: null, selectedFare: null, activeRide: null }),
}));
