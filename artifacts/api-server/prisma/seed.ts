import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

const connectionString = process.env.DATABASE_URL || 'postgresql://postgres:password@localhost:5432/aethon_ride';
const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter } as any);

async function main() {
  console.log('🌱 Seeding database...');

  // Create admin user
  const admin = await prisma.user.upsert({
    where: { phone: '+911234567890' },
    create: {
      phone: '+911234567890',
      name: 'Admin User',
      email: 'admin@aethonride.com',
      role: 'ADMIN',
      isActive: true,
    },
    update: {},
  });
  console.log('✅ Admin created:', admin.id);

  // Create test rider
  const rider = await prisma.user.upsert({
    where: { phone: '+919876543210' },
    create: {
      phone: '+919876543210',
      name: 'Arjun Mehta',
      email: 'arjun@example.com',
      role: 'RIDER',
      isActive: true,
    },
    update: {},
  });

  // Create wallet for rider
  await prisma.wallet.upsert({
    where: { userId: rider.id },
    create: { userId: rider.id, balance: 500 },
    update: {},
  });
  console.log('✅ Rider created:', rider.id);

  // Create test driver
  const driverUser = await prisma.user.upsert({
    where: { phone: '+919123456789' },
    create: {
      phone: '+919123456789',
      name: 'Ravi Kumar',
      email: 'ravi@example.com',
      role: 'DRIVER',
      isActive: true,
    },
    update: {},
  });

  // Wallet for driver
  await prisma.wallet.upsert({
    where: { userId: driverUser.id },
    create: { userId: driverUser.id, balance: 2000 },
    update: {},
  });

  const driver = await prisma.driver.upsert({
    where: { userId: driverUser.id },
    create: {
      userId: driverUser.id,
      vehicleNumber: 'DL01AB1234',
      vehicleModel: 'Hero Splendor Plus',
      vehicleType: 'BIKE',
      kycStatus: 'VERIFIED',
      isOnline: true,
      isAvailable: true,
      rating: 4.8,
      totalRides: 142,
    },
    update: {},
  });

  await prisma.driverEarning.upsert({
    where: { driverId: driver.id },
    create: { driverId: driver.id, today: 480, week: 3200, month: 12500, total: 85000 },
    update: {},
  });

  console.log('✅ Driver created:', driverUser.id);

  // Create sample coupons
  await prisma.coupon.upsert({
    where: { code: 'FIRST50' },
    create: {
      code: 'FIRST50',
      type: 'FLAT',
      discount: 50,
      minRideAmount: 80,
      maxUses: 10000,
      expiresAt: new Date('2027-12-31'),
      isActive: true,
    },
    update: {},
  });

  await prisma.coupon.upsert({
    where: { code: 'RIDE20' },
    create: {
      code: 'RIDE20',
      type: 'PERCENTAGE',
      discount: 20,
      minRideAmount: 100,
      maxUses: 5000,
      expiresAt: new Date('2027-12-31'),
      isActive: true,
    },
    update: {},
  });
  console.log('✅ Coupons created');

  // Admin settings
  const defaultSettings = [
    { key: 'platform_fee_percent', value: '20' },
    { key: 'bike_base_fare', value: '25' },
    { key: 'auto_base_fare', value: '35' },
    { key: 'cab_base_fare', value: '60' },
    { key: 'max_search_radius_km', value: '10' },
    { key: 'otp_enabled', value: 'true' },
    { key: 'maintenance_mode', value: 'false' },
  ];

  for (const setting of defaultSettings) {
    await prisma.adminSetting.upsert({
      where: { key: setting.key },
      create: setting,
      update: { value: setting.value },
    });
  }
  console.log('✅ Admin settings seeded');

  console.log('\n🎉 Seeding complete!');
  console.log('📋 Test credentials:');
  console.log('  Rider phone:  +919876543210 | OTP: 123456');
  console.log('  Driver phone: +919123456789 | OTP: 123456');
  console.log('  Admin phone:  +911234567890 | password: admin123');
}

main()
  .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
