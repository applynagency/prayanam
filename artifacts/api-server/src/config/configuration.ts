export default () => ({
  port: parseInt(process.env.PORT || '8080', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  apiPrefix: process.env.API_PREFIX || 'api',
  corsOrigin: process.env.CORS_ORIGIN || '*',
  throttleLimit: parseInt(process.env.THROTTLE_LIMIT || '100', 10),
  throttleTtl: parseInt(process.env.THROTTLE_TTL || '60000', 10),

  database: {
    url: process.env.DATABASE_URL,
  },

  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379', 10),
    password: process.env.REDIS_PASSWORD || undefined,
  },

  jwt: {
    secret: process.env.JWT_SECRET || 'aethon-ride-secret-key',
    refreshSecret: process.env.JWT_REFRESH_SECRET || 'aethon-ride-refresh-secret',
    expiresIn: process.env.JWT_EXPIRES_IN || '15m',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  },

  otp: {
    provider: process.env.OTP_PROVIDER || 'demo',
    ttl: parseInt(process.env.OTP_TTL || '300', 10),
    resendCooldown: parseInt(process.env.OTP_RESEND_COOLDOWN || '60', 10),
    maxRetries: parseInt(process.env.OTP_MAX_RETRIES || '5', 10),
    maxSendPerHour: parseInt(process.env.OTP_MAX_SEND_PER_HOUR || '10', 10),
    firebase: {
      apiKey: process.env.FIREBASE_API_KEY,
      projectId: process.env.FIREBASE_PROJECT_ID,
    },
    msg91: {
      authKey: process.env.MSG91_AUTH_KEY,
      templateId: process.env.MSG91_TEMPLATE_ID,
      senderId: process.env.MSG91_SENDER_ID,
    },
    twilio: {
      accountSid: process.env.TWILIO_ACCOUNT_SID,
      authToken: process.env.TWILIO_AUTH_TOKEN,
      fromNumber: process.env.TWILIO_FROM_NUMBER,
    },
  },

  maps: {
    apiKey: process.env.GOOGLE_MAPS_API_KEY,
    cacheTtl: parseInt(process.env.MAPS_CACHE_TTL || '300', 10),
  },

  matching: {
    initialRadiusKm: parseFloat(process.env.MATCHING_INITIAL_RADIUS_KM || '2'),
    maxRadiusKm: parseFloat(process.env.MATCHING_MAX_RADIUS_KM || '15'),
    broadcastTimeoutMs: parseInt(process.env.MATCHING_BROADCAST_TIMEOUT_MS || '15000', 10),
    acceptanceTimeoutMs: parseInt(process.env.MATCHING_ACCEPTANCE_TIMEOUT_MS || '15000', 10),
    maxRetries: parseInt(process.env.MATCHING_MAX_RETRIES || '5', 10),
  },

  geo: {
    driverGeoKey: 'drivers:geo',
    heartbeatIntervalSec: parseInt(process.env.DRIVER_HEARTBEAT_INTERVAL_SEC || '15', 10),
    inactiveTimeoutSec: parseInt(process.env.DRIVER_INACTIVE_TIMEOUT_SEC || '90', 10),
  },

  aws: {
    region: process.env.AWS_REGION || 'ap-south-1',
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    s3Bucket: process.env.AWS_S3_BUCKET || 'aethon-ride-assets',
    maxFileSizeMb: parseInt(process.env.UPLOAD_MAX_SIZE_MB || '10', 10),
  },

  razorpay: {
    keyId: process.env.RAZORPAY_KEY_ID,
    keySecret: process.env.RAZORPAY_KEY_SECRET,
    webhookSecret: process.env.RAZORPAY_WEBHOOK_SECRET,
  },

  fcm: {
    projectId: process.env.FCM_PROJECT_ID,
    clientEmail: process.env.FCM_CLIENT_EMAIL,
    privateKey: process.env.FCM_PRIVATE_KEY?.replace(/\\n/g, '\n'),
  },

  driverSharePercent: parseFloat(process.env.DRIVER_SHARE_PERCENT || '0.8'),
});
