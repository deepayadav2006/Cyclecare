let warnedMissingSecret = false;

function getJwtSecret() {
  const secret = process.env.JWT_SECRET && process.env.JWT_SECRET.trim();
  if (!secret) {
    if (!warnedMissingSecret) {
      console.warn('Warning: JWT_SECRET is not set in .env. Using temporary fallback secret.');
      warnedMissingSecret = true;
    }
    return 'cyclecare_fallback_dev_secret_key';
  }
  return secret;
}

function getCookieOptions(req) {
  const isHttps = Boolean(
    req && (req.secure || (req.headers && req.headers['x-forwarded-proto'] === 'https'))
  );
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production' && isHttps,
    sameSite: 'lax',
    path: '/',
    maxAge: 7 * 24 * 60 * 60 * 1000
  };
}

module.exports = { getJwtSecret, getCookieOptions };
