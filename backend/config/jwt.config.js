export const JWT_CONFIG = {
  secret: process.env.JWT_SECRET || 'your-secret-key-change-in-production',
  expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  algorithm: 'HS256'
};

export const OTP_CONFIG = {
  length: 6,
  expiryMinutes: parseInt(process.env.OTP_EXPIRY_MINUTES || '10'),
  maxAttempts: parseInt(process.env.OTP_MAX_ATTEMPTS || '3')
};
