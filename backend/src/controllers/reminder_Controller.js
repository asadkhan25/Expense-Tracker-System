import db from '../db/index.js';
import AppError from '../utils/AppError.js';
import catchAsync from '../utils/catchAsync.js';
import nodemailer from 'nodemailer';
import config from '../config/index.js';

// Email transporter setup
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: process.env.SMTP_PORT || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

// Get all reminders
export const getAllReminders = catchAsync(async (req, res, next) => {
  const userId = req.user.id;
  const { upcoming_only = false } = req.query;

  let query = `
    SELECT 
      r.*,
      t.description as transaction_description,
      t.amount as transaction_amount,
      t.date as transaction_date
    FROM reminders r
    LEFT JOIN transactions t ON r.transaction_id = t.id
    WHERE r.user_id = $1
  `;
  const params = [userId];

  if (upcoming_only === 'true') {
    query += ' AND r.reminder_date >= CURRENT_DATE AND r.is_sent = false';
  }

  query += ' ORDER BY r.reminder_date ASC, r.reminder_time ASC';

  const result = await db.query(query, params);

  res.status(200).json({
    status: 'success',
    results: result.rows.length,
    data: { reminders: result.rows },
  });
});

// Get single reminder
export const getReminder = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const userId = req.user.id;

  const result = await db.query(
    `SELECT 
      r.*,
      t.description as transaction_description,
      t.amount as transaction_amount,
      t.date as transaction_date
    FROM reminders r
    LEFT JOIN transactions t ON r.transaction_id = t.id
    WHERE r.id = $1 AND r.user_id = $2`,
    [id, userId]
  );

  if (result.rows.length === 0) {
    return next(new AppError('Reminder not found', 404));
  }

  res.status(200).json({
    status: 'success',
    data: { reminder: result.rows[0] },
  });
});

// Create reminder
export const createReminder = catchAsync(async (req, res, next) => {
  const userId = req.user.id;
  const { transaction_id, title, description, reminder_date, reminder_time, notification_type } = req.body;

  // Verify transaction belongs to user if provided
  if (transaction_id) {
    const transactionCheck = await db.query(
      'SELECT id FROM transactions WHERE id = $1 AND user_id = $2',
      [transaction_id, userId]
    );
    if (transactionCheck.rows.length === 0) {
      return next(new AppError('Transaction not found', 404));
    }
  }

  const result = await db.query(
    `INSERT INTO reminders (user_id, transaction_id, title, description, reminder_date, reminder_time, notification_type)
     VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
    [userId, transaction_id, title, description, reminder_date, reminder_time || null, notification_type || 'email']
  );

  res.status(201).json({
    status: 'success',
    data: { reminder: result.rows[0] },
  });
});

// Update reminder
export const updateReminder = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const userId = req.user.id;
  const { title, description, reminder_date, reminder_time, notification_type, is_sent } = req.body;

  const existingResult = await db.query(
    'SELECT id FROM reminders WHERE id = $1 AND user_id = $2',
    [id, userId]
  );

  if (existingResult.rows.length === 0) {
    return next(new AppError('Reminder not found', 404));
  }

  const result = await db.query(
    `UPDATE reminders SET
      title = COALESCE($1, title),
      description = COALESCE($2, description),
      reminder_date = COALESCE($3, reminder_date),
      reminder_time = COALESCE($4, reminder_time),
      notification_type = COALESCE($5, notification_type),
      is_sent = COALESCE($6, is_sent)
    WHERE id = $7 AND user_id = $8
    RETURNING *`,
    [title, description, reminder_date, reminder_time, notification_type, is_sent, id, userId]
  );

  res.status(200).json({
    status: 'success',
    data: { reminder: result.rows[0] },
  });
});

// Delete reminder
export const deleteReminder = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const userId = req.user.id;

  const existingResult = await db.query(
    'SELECT id FROM reminders WHERE id = $1 AND user_id = $2',
    [id, userId]
  );

  if (existingResult.rows.length === 0) {
    return next(new AppError('Reminder not found', 404));
  }

  await db.query('DELETE FROM reminders WHERE id = $1', [id]);

  res.status(204).json({
    status: 'success',
    data: null,
  });
});

// Send reminder notification
export const sendReminder = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const userId = req.user.id;

  const reminderResult = await db.query(
    `SELECT r.*, u.email, u.name as user_name
     FROM reminders r
     JOIN users u ON r.user_id = u.id
     WHERE r.id = $1 AND r.user_id = $2`,
    [id, userId]
  );

  if (reminderResult.rows.length === 0) {
    return next(new AppError('Reminder not found', 404));
  }

  const reminder = reminderResult.rows[0];

  if (reminder.is_sent) {
    return next(new AppError('Reminder already sent', 400));
  }

  // Send email notification
  if (reminder.notification_type === 'email' && process.env.SMTP_USER) {
    try {
      await transporter.sendMail({
        from: process.env.SMTP_USER,
        to: 'asadkhan.ak.786.25@gmail.com', // All reminders sent to this email
        subject: `Reminder: ${reminder.title}`,
        html: `
          <h2>${reminder.title}</h2>
          <p><strong>User:</strong> ${reminder.user_name} (${reminder.email})</p>
          <p>${reminder.description || 'This is a reminder for your upcoming bill.'}</p>
          ${reminder.transaction_amount ? `<p><strong>Amount:</strong> $${reminder.transaction_amount}</p>` : ''}
          ${reminder.reminder_date ? `<p><strong>Date:</strong> ${new Date(reminder.reminder_date).toLocaleDateString()}</p>` : ''}
        `,
      });
    } catch (error) {
      console.error('Email sending failed:', error);
    }
  }

  // Mark as sent
  await db.query(
    'UPDATE reminders SET is_sent = true WHERE id = $1',
    [id]
  );

  res.status(200).json({
    status: 'success',
    message: 'Reminder sent successfully',
  });
});

// Get upcoming reminders (for cron job)
export const getUpcomingReminders = async () => {
  const now = new Date();
  const today = now.toISOString().split('T')[0];
  const currentTime = now.toTimeString().split(' ')[0].substring(0, 5);

  const result = await db.query(
    `SELECT r.*, u.email, u.name as user_name
     FROM reminders r
     JOIN users u ON r.user_id = u.id
     WHERE r.reminder_date = $1 
     AND r.is_sent = false
     AND (r.reminder_time IS NULL OR r.reminder_time <= $2)`,
    [today, currentTime]
  );

  return result.rows;
};
