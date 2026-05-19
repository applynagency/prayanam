import type { Rider, Driver, RideHistory, PromoOffer, ActiveRide, AdminStats, Complaint, Coupon } from '@/types';

export const mockRider: Rider = {
  id: 'r1',
  name: 'Arjun Mehta',
  phone: '+91 98765 43210',
  avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=arjun',
  rating: 4.8,
  totalRides: 142,
  walletBalance: 850,
  savedLocations: [
    { id: 'sl1', type: 'home', label: 'Home', address: 'Block 12, Sector 18, Noida, UP 201301', lat: 28.5709, lng: 77.3219 },
    { id: 'sl2', type: 'work', label: 'Work', address: 'Cyber Hub, DLF Cyber City, Gurugram, HR 122002', lat: 28.4954, lng: 77.0888 },
  ],
};

export const mockDriver: Driver = {
  id: 'd1',
  name: 'Ravi Kumar',
  phone: '+91 91234 56789',
  avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=ravi',
  vehicleNumber: 'DL 5S AB 1234',
  vehicleModel: 'Bajaj Pulsar 150',
  rating: 4.9,
  totalRides: 1284,
  isOnline: true,
  earnings: {
    today: 1240,
    week: 8450,
    month: 32600,
    totalTrips: 23,
    incentiveProgress: 18,
    incentiveTarget: 25,
  },
  kycStatus: 'verified',
};

export const mockRideHistory: RideHistory[] = [
  { id: 'rh1', riderId: 'r1', driverId: 'd1', pickup: 'Sector 18, Noida', drop: 'Cyber Hub, Gurugram', fare: 145, distance: 28.4, duration: 52, status: 'completed', date: '2026-05-19T08:30:00Z', rideType: 'bike', rating: 5 },
  { id: 'rh2', riderId: 'r1', driverId: 'd2', pickup: 'Connaught Place, Delhi', drop: 'IGI Airport T3', fare: 320, distance: 18.2, duration: 38, status: 'completed', date: '2026-05-18T14:15:00Z', rideType: 'cab', rating: 4 },
  { id: 'rh3', riderId: 'r1', driverId: 'd3', pickup: 'Lajpat Nagar Metro', drop: 'Greater Kailash', fare: 85, distance: 6.1, duration: 18, status: 'completed', date: '2026-05-17T11:00:00Z', rideType: 'auto', rating: 5 },
  { id: 'rh4', riderId: 'r1', driverId: 'd4', pickup: 'Saket Mall', drop: 'Malviya Nagar', fare: 55, distance: 3.8, duration: 12, status: 'cancelled', date: '2026-05-16T19:20:00Z', rideType: 'bike', rating: 0 },
  { id: 'rh5', riderId: 'r1', driverId: 'd5', pickup: 'Hauz Khas Village', drop: 'IIT Delhi Gate', fare: 70, distance: 4.5, duration: 14, status: 'completed', date: '2026-05-15T16:45:00Z', rideType: 'bike', rating: 4 },
  { id: 'rh6', riderId: 'r1', driverId: 'd6', pickup: 'Nehru Place', drop: 'Okhla Phase 2', fare: 95, distance: 7.2, duration: 22, status: 'completed', date: '2026-05-14T09:10:00Z', rideType: 'auto', rating: 5 },
];

export const mockPromos: PromoOffer[] = [
  { id: 'p1', code: 'RIDE50', discount: 50, description: 'Flat ₹50 off on your next bike ride', expiresAt: '2026-05-31' },
  { id: 'p2', code: 'FIRST20', discount: 20, description: '20% off for new users, max ₹100', expiresAt: '2026-06-15' },
];

export const mockActiveRide: ActiveRide = {
  id: 'ar1',
  rider: mockRider,
  driver: mockDriver,
  pickup: 'Sector 18, Noida',
  drop: 'Cyber Hub, Gurugram',
  status: 'in_progress',
  fare: 145,
  eta: 12,
  distance: 28.4,
  rideType: 'bike',
};

export const mockAdminStats: AdminStats = {
  totalRides: 48291,
  totalRevenue: 6842300,
  activeDrivers: 1847,
  onlineUsers: 9234,
  ridesByType: { bike: 24500, auto: 12300, cab: 8900, parcel: 2591 },
  revenueByDay: [
    { date: 'May 13', revenue: 198000 },
    { date: 'May 14', revenue: 231000 },
    { date: 'May 15', revenue: 187000 },
    { date: 'May 16', revenue: 265000 },
    { date: 'May 17', revenue: 298000 },
    { date: 'May 18', revenue: 312000 },
    { date: 'May 19', revenue: 287000 },
  ],
  ridesByHour: Array.from({ length: 24 }, (_, i) => ({
    hour: i,
    count: Math.round(Math.sin((i - 6) * Math.PI / 12) * 300 + 350 + Math.random() * 80),
  })),
};

export const mockComplaints: Complaint[] = [
  { id: 'c1', rideId: 'rh2', type: 'Driver behavior', description: 'Driver was rude and took a longer route', status: 'open', createdAt: '2026-05-18T16:00:00Z' },
  { id: 'c2', rideId: 'rh1', type: 'Overcharging', description: 'Charged more than app estimate', status: 'in_progress', createdAt: '2026-05-17T09:30:00Z' },
  { id: 'c3', rideId: 'rh5', type: 'Safety concern', description: 'Driver was speeding dangerously', status: 'resolved', createdAt: '2026-05-15T18:00:00Z' },
  { id: 'c4', rideId: 'rh3', type: 'App issue', description: 'Map showed wrong route', status: 'resolved', createdAt: '2026-05-14T12:00:00Z' },
];

export const mockCoupons: Coupon[] = [
  { id: 'cp1', code: 'RIDE50', discount: 50, type: 'flat', minRideAmount: 100, maxUses: 5000, usedCount: 3241, expiresAt: '2026-05-31', isActive: true },
  { id: 'cp2', code: 'FIRST20', discount: 20, type: 'percentage', minRideAmount: 50, maxUses: 10000, usedCount: 8712, expiresAt: '2026-06-15', isActive: true },
  { id: 'cp3', code: 'SUMMER25', discount: 25, type: 'percentage', minRideAmount: 150, maxUses: 2000, usedCount: 2000, expiresAt: '2026-04-30', isActive: false },
  { id: 'cp4', code: 'MONSOON100', discount: 100, type: 'flat', minRideAmount: 200, maxUses: 1000, usedCount: 0, expiresAt: '2026-07-31', isActive: true },
];

export const mockDriversTable = Array.from({ length: 12 }, (_, i) => ({
  id: `d${i + 1}`,
  name: ['Ravi Kumar', 'Suresh Singh', 'Amit Sharma', 'Deepak Yadav', 'Pradeep Gupta', 'Mohit Jain', 'Rajesh Verma', 'Sanjay Patel', 'Anil Tiwari', 'Vikas Chauhan', 'Manoj Soni', 'Rahul Nair'][i],
  phone: `+91 9${String(Math.floor(Math.random() * 900000000 + 100000000))}`,
  vehicleNumber: `DL ${i + 1}S AB ${1000 + i}`,
  vehicleModel: ['Bajaj Pulsar 150', 'Honda Activa', 'TVS Jupiter', 'Yamaha FZ', 'Royal Enfield Meteor', 'Suzuki Access'][i % 6],
  rating: (4.2 + Math.random() * 0.7).toFixed(1),
  totalRides: Math.floor(Math.random() * 2000 + 200),
  isOnline: i % 3 !== 0,
  kycStatus: ['verified', 'verified', 'pending', 'verified', 'rejected', 'verified', 'verified', 'pending', 'verified', 'verified', 'verified', 'verified'][i] as 'verified' | 'pending' | 'rejected',
  earnings: Math.floor(Math.random() * 2000 + 800),
}));

export const mockRidersTable = Array.from({ length: 10 }, (_, i) => ({
  id: `r${i + 1}`,
  name: ['Arjun Mehta', 'Priya Sharma', 'Rohan Gupta', 'Sneha Patel', 'Vikram Singh', 'Kavya Nair', 'Aditya Joshi', 'Meena Rao', 'Ankit Kumar', 'Pooja Verma'][i],
  phone: `+91 9${String(Math.floor(Math.random() * 900000000 + 100000000))}`,
  email: `user${i + 1}@example.com`,
  totalRides: Math.floor(Math.random() * 300 + 10),
  walletBalance: Math.floor(Math.random() * 2000),
  rating: (4.0 + Math.random() * 0.9).toFixed(1),
  joinedAt: `2024-0${Math.floor(Math.random() * 9) + 1}-${String(Math.floor(Math.random() * 27) + 1).padStart(2, '0')}`,
  isActive: i % 5 !== 4,
}));
