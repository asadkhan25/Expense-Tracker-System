import bcrypt from 'bcryptjs';
import db from '../db/index.js';
import { generateToken } from '../middleware/auth.js';
import AppError from '../utils/AppError.js';
import catchAsync from '../utils/catchAsync.js';

export const register = catchAsync(async (req, res, next) => {
  const { email, password, name } = req.body;

  // Check if user exists
  const existingUser = await db.query('SELECT id FROM users WHERE email = $1', [email]);
  if (existingUser.rows.length > 0) {
    return next(new AppError('Email already in use', 400));
  }

  // Hash password
  const hashedPassword = await bcrypt.hash(password, 12);

  // Create user
  const result = await db.query(
    'INSERT INTO users (email, password, name) VALUES ($1, $2, $3) RETURNING id, email, name',
    [email, hashedPassword, name]
  );

  const user = result.rows[0];

  const token = generateToken(user.id);

  res.status(201).json({
    status: 'success',
    token,
    data: { user },
  });
});

export const login = catchAsync(async (req, res, next) => {
  const { email, password } = req.body;

  // Find user
  const result = await db.query('SELECT * FROM users WHERE email = $1', [email]);

  if (result.rows.length === 0) {
    return next(new AppError('Invalid email or password', 401));
  }

  const user = result.rows[0];

  // Check password
  const isPasswordValid = await bcrypt.compare(password, user.password);

  if (!isPasswordValid) {
    return next(new AppError('Invalid email or password', 401));
  }

  const token = generateToken(user.id);

  res.status(200).json({
    status: 'success',
    token,
    data: {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
      },
    },
  });
});

export const getMe = catchAsync(async (req, res, next) => {
  res.status(200).json({
    status: 'success',
    data: { user: req.user },
  });
});

export const updatePassword = catchAsync(async (req, res, next) => {
  const { currentPassword, newPassword } = req.body;

  const result = await db.query('SELECT password FROM users WHERE id = $1', [req.user.id]);
  const user = result.rows[0];

  const isPasswordValid = await bcrypt.compare(currentPassword, user.password);

  if (!isPasswordValid) {
    return next(new AppError('Current password is incorrect', 401));
  }

  const hashedPassword = await bcrypt.hash(newPassword, 12);

  await db.query('UPDATE users SET password = $1, updated_at = NOW() WHERE id = $2', [hashedPassword, req.user.id]);

  const token = generateToken(req.user.id);

  res.status(200).json({
    status: 'success',
    token,
    message: 'Password updated successfully',
  });
});

export const forgotPassword = catchAsync(async (req, res, next) => {
  const { email } = req.body;

  // Find user by email
  const result = await db.query('SELECT id, email, name FROM users WHERE email = $1', [email]);

  if (result.rows.length === 0) {
    // Don't reveal if email exists or not for security
    return res.status(200).json({
      status: 'success',
      message: 'If an account with that email exists, a password reset link has been sent.',
    });
  }

  const user = result.rows[0];

  // Generate reset token (using crypto for secure random token)
  const crypto = await import('crypto');
  const resetToken = crypto.randomBytes(32).toString('hex');

  // Hash token before storing in database
  const hashedToken = crypto.createHash('sha256').update(resetToken).digest('hex');

  // Set token expiration to 15 minutes from now
  const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

  // Save hashed token and expiration to database
  await db.query(
    'UPDATE users SET reset_password_token = $1, reset_password_expires = $2 WHERE id = $3',
    [hashedToken, expiresAt, user.id]
  );

  // Send email with unhashed token
  const { sendPasswordResetEmail } = await import('../services/emailService.js');

  try {
    await sendPasswordResetEmail(user.email, resetToken, user.name);

    res.status(200).json({
      status: 'success',
      message: 'Password reset link has been sent to your email.',
    });
  } catch (error) {
    // If email fails, clear the reset token
    await db.query(
      'UPDATE users SET reset_password_token = NULL, reset_password_expires = NULL WHERE id = $1',
      [user.id]
    );

    return next(new AppError('Failed to send password reset email. Please try again later.', 500));
  }
});

export const resetPassword = catchAsync(async (req, res, next) => {
  const { token } = req.params;
  const { password } = req.body;

  if (!password || password.length < 6) {
    return next(new AppError('Password must be at least 6 characters long', 400));
  }

  // Hash the token from URL to compare with database
  const crypto = await import('crypto');
  const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

  // Find user with valid token and not expired
  const result = await db.query(
    'SELECT id, email, name FROM users WHERE reset_password_token = $1 AND reset_password_expires > NOW()',
    [hashedToken]
  );

  if (result.rows.length === 0) {
    return next(new AppError('Invalid or expired password reset token', 400));
  }

  const user = result.rows[0];

  // Hash new password
  const hashedPassword = await bcrypt.hash(password, 12);

  // Update password and clear reset token
  await db.query(
    'UPDATE users SET password = $1, reset_password_token = NULL, reset_password_expires = NULL, updated_at = NOW() WHERE id = $2',
    [hashedPassword, user.id]
  );

  // Send confirmation email (optional, don't fail if it doesn't send)
  const { sendPasswordResetConfirmation } = await import('../services/emailService.js');
  try {
    await sendPasswordResetConfirmation(user.email, user.name);
  } catch (error) {
    console.error('Failed to send confirmation email:', error);
  }

  // Generate new JWT token
  const jwtToken = generateToken(user.id);

  res.status(200).json({
    status: 'success',
    token: jwtToken,
    message: 'Password has been reset successfully. You can now log in with your new password.',
  });
});
