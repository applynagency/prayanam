export type Rider = {
  id: string;
  name: string;
  phone: string;
  avatar: string;
  rating: number;
  totalRides: number;
  walletBalance: number;
  savedLocations: SavedLocation[];
};

export type SavedLocation = {
  id: string;
  type: 'home' | 'work' | 'other';
  label: string;
  address: string;
  lat: number;
  lng: number;
};

export type RideHistory = {
  id: string;
  riderId: string;
  driverId: string;
  pickup: string;
  drop: string;
  fare: number;
  distance: number;
  duration: number;
  status: 'completed' | 'cancelled';
  date: string;
  rideType: 'bike' | 'auto' | 'cab' | 'parcel';
  rating: number;
};

export type PromoOffer = {
  id: string;
  code: string;
  discount: number;
  description: string;
  expiresAt: string;
};

export type Driver = {
  id: string;
  name: string;
  phone: string;
  avatar: string;
  vehicleNumber: string;
  vehicleModel: string;
  rating: number;
  totalRides: number;
  isOnline: boolean;
  earnings: DriverEarnings;
  kycStatus: 'pending' | 'verified' | 'rejected';
};

export type DriverEarnings = {
  today: number;
  week: number;
  month: number;
  totalTrips: number;
  incentiveProgress: number;
  incentiveTarget: number;
};

export type ActiveRide = {
  id: string;
  rider: Rider;
  driver: Driver;
  pickup: string;
  drop: string;
  status: 'searching' | 'accepted' | 'en_route' | 'arrived' | 'in_progress' | 'completed';
  fare: number;
  eta: number;
  distance: number;
  rideType: 'bike' | 'auto' | 'cab' | 'parcel';
};

export type AdminStats = {
  totalRides: number;
  totalRevenue: number;
  activeDrivers: number;
  onlineUsers: number;
  ridesByType: Record<string, number>;
  revenueByDay: { date: string; revenue: number }[];
  ridesByHour: { hour: number; count: number }[];
};

export type Complaint = {
  id: string;
  rideId: string;
  type: string;
  description: string;
  status: 'open' | 'in_progress' | 'resolved';
  createdAt: string;
};

export type Coupon = {
  id: string;
  code: string;
  discount: number;
  type: 'percentage' | 'flat';
  minRideAmount: number;
  maxUses: number;
  usedCount: number;
  expiresAt: string;
  isActive: boolean;
};
