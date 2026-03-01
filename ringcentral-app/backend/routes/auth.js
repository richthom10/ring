import express from 'express';
import { rateLimit } from 'express-rate-limit';
import redis from '../services/redis.js';
import { sendOTPEmail } from '../services/email.js';
import { generateToken } from '../utils/jwt.js';

const router = express.Router();

// Strict rate limit for OTP sending
const otpLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 3,
  message: { error: 'Too many OTP requests. Please wait before trying again.' },
});

// Generate a 6-digit OTP
function generateOTP() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

// Validate email format
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/**
 * POST /api/auth/send-otp
 * Send OTP to business email
 */
router.post('/send-otp', otpLimiter, async (req, res) => {
  try {
    const { email } = req.body;

    if (!email || !isValidEmail(email)) {
      return res.status(400).json({ error: 'Please provide a valid email address.' });
    }

    const otp = generateOTP();
    const otpKey = `otp:${email.toLowerCase()}`;
    const attemptsKey = `otp_attempts:${email.toLowerCase()}`;

    // Check if blocked (too many wrong attempts)
    const blocked = await redis.get(`otp_blocked:${email.toLowerCase()}`);
    if (blocked) {
      return res.status(429).json({ error: 'Account temporarily locked. Please try again in 15 minutes.' });
    }

    // Store OTP in Redis with 10 min expiry
    await redis.setex(otpKey, 600, otp);
    // Reset attempt counter
    await redis.del(attemptsKey);

    // Send email
    await sendOTPEmail(email, otp);

    return res.json({
      success: true,
      message: `Verification code sent to ${email}`,
    });
  } catch (error) {
    console.error('Send OTP error:', error);
    return res.status(500).json({ error: 'Failed to send verification code. Please try again.' });
  }
});

/**
 * POST /api/auth/verify-otp
 * Verify OTP and return JWT
 */
router.post('/verify-otp', async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({ error: 'Email and verification code are required.' });
    }

    if (!isValidEmail(email)) {
      return res.status(400).json({ error: 'Invalid email address.' });
    }

    const otpKey = `otp:${email.toLowerCase()}`;
    const attemptsKey = `otp_attempts:${email.toLowerCase()}`;

    // Check if blocked
    const blocked = await redis.get(`otp_blocked:${email.toLowerCase()}`);
    if (blocked) {
      return res.status(429).json({ error: 'Account temporarily locked. Please try again in 15 minutes.' });
    }

    const storedOtp = await redis.get(otpKey);

    if (!storedOtp) {
      return res.status(400).json({ error: 'Verification code expired or not found. Please request a new one.' });
    }

    if (storedOtp !== otp.trim()) {
      // Increment failed attempts
      const attempts = await redis.incr(attemptsKey);
      await redis.expire(attemptsKey, 600);

      if (attempts >= 5) {
        // Block for 15 minutes
        await redis.setex(`otp_blocked:${email.toLowerCase()}`, 900, '1');
        await redis.del(otpKey);
        return res.status(429).json({ error: 'Too many failed attempts. Account locked for 15 minutes.' });
      }

      return res.status(400).json({
        error: `Invalid verification code. ${5 - attempts} attempt(s) remaining.`,
      });
    }

    // OTP is valid — delete it (single use)
    await redis.del(otpKey);
    await redis.del(attemptsKey);

    // Generate JWT
    const token = generateToken({
      email: email.toLowerCase(),
      authenticatedAt: new Date().toISOString(),
    });

    return res.json({
      success: true,
      token,
      email: email.toLowerCase(),
    });
  } catch (error) {
    console.error('Verify OTP error:', error);
    return res.status(500).json({ error: 'Verification failed. Please try again.' });
  }
});

/**
 * GET /api/auth/me
 * Validate current token
 */
router.get('/me', async (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    const { verifyToken } = await import('../utils/jwt.js');
    const token = authHeader.split(' ')[1];
    const decoded = verifyToken(token);
    return res.json({ email: decoded.email, authenticatedAt: decoded.authenticatedAt });
  } catch {
    return res.status(401).json({ error: 'Invalid token' });
  }
});

export default router;
