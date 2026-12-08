import cron from 'node-cron';
import * as reminderController from '../controllers/reminder_Controller.js';
import * as subscriptionController from '../controllers/subscription_Controller.js';
import db from '../db/index.js';
import nodemailer from 'nodemailer';

// Email transporter
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: process.env.SMTP_PORT || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

// Send reminder notification
const sendReminderNotification = async (reminder, userEmail, userName) => {
  if (reminder.notification_type === 'email' && process.env.SMTP_USER) {
    try {
      await transporter.sendMail({
        from: process.env.SMTP_USER,
        to: 'asadkhan.ak.786.25@gmail.com', // All reminders sent to this email
        subject: `Reminder: ${reminder.title}`,
        html: `
          <h2>${reminder.title}</h2>
          <p><strong>User:</strong> ${userName} (${userEmail})</p>
          <p>${reminder.description || 'This is a reminder for your upcoming bill.'}</p>
          ${reminder.transaction_amount ? `<p><strong>Amount:</strong> $${reminder.transaction_amount}</p>` : ''}
          ${reminder.reminder_date ? `<p><strong>Date:</strong> ${new Date(reminder.reminder_date).toLocaleDateString()}</p>` : ''}
          ${reminder.reminder_time ? `<p><strong>Time:</strong> ${reminder.reminder_time}</p>` : ''}
        `,
      });

      // Mark as sent
      await db.query('UPDATE reminders SET is_sent = true WHERE id = $1', [reminder.id]);
      return true;
    } catch (error) {
      console.error('Failed to send reminder email:', error);
      return false;
    }
  }
  return false;
};

export const initScheduler = () => {
  console.log('📅 Starting reminder scheduler - checking every minute...');

  // Check and send reminders (runs every minute)
  cron.schedule('* * * * *', async () => {
    try {
      const reminders = await reminderController.getUpcomingReminders();

      if (reminders.length > 0) {
        console.log(`🔔 Found ${reminders.length} reminder(s) to send...`);

        for (const reminder of reminders) {
          const sent = await sendReminderNotification(reminder, reminder.email, reminder.user_name);
          if (sent) {
            console.log(`✅ Sent: ${reminder.title} to asadkhan.ak.786.25@gmail.com`);
          }
        }
      }
    } catch (error) {
      console.error('Error processing reminders:', error);
    }
  });

  // Process subscription billings (runs daily at midnight)
  cron.schedule('0 0 * * *', async () => {

    try {
      const today = new Date().toISOString().split('T')[0];
      const subscriptions = await db.query(
        `SELECT s.*, u.id as user_id
         FROM subscriptions s
         JOIN users u ON s.user_id = u.id
         WHERE s.is_active = true
         AND s.next_billing_date = $1`,
        [today]
      );

      for (const subscription of subscriptions.rows) {
        try {
          // Create transaction
          const client = await db.getClient();
          await client.query('BEGIN');

          await client.query(
            `INSERT INTO transactions (user_id, account_id, category_id, type, amount, description, date, is_recurring, recurring_frequency)
             VALUES ($1, $2, $3, 'expense', $4, $5, $6, true, $7)`,
            [
              subscription.user_id,
              subscription.account_id,
              subscription.category_id,
              subscription.amount,
              `Subscription: ${subscription.name}`,
              subscription.next_billing_date,
              subscription.frequency,
            ]
          );

          // Update account balance
          if (subscription.account_id) {
            await client.query(
              'UPDATE accounts SET balance = balance - $1 WHERE id = $2',
              [subscription.amount, subscription.account_id]
            );
          }

          // Calculate next billing date
          const nextDate = new Date(subscription.next_billing_date);
          switch (subscription.frequency) {
            case 'daily':
              nextDate.setDate(nextDate.getDate() + 1);
              break;
            case 'weekly':
              nextDate.setDate(nextDate.getDate() + 7);
              break;
            case 'monthly':
              nextDate.setMonth(nextDate.getMonth() + 1);
              break;
            case 'yearly':
              nextDate.setFullYear(nextDate.getFullYear() + 1);
              break;
          }

          let isActive = subscription.is_active;
          if (subscription.end_date && nextDate > new Date(subscription.end_date)) {
            isActive = false;
          }

          await client.query(
            `UPDATE subscriptions 
             SET next_billing_date = $1, is_active = $2, updated_at = CURRENT_TIMESTAMP
             WHERE id = $3`,
            [nextDate.toISOString().split('T')[0], isActive, subscription.id]
          );

          await client.query('COMMIT');
          client.release();
        } catch (error) {
          console.error(`Error processing subscription ${subscription.id}:`, error);
        }
      }

    } catch (error) {
      console.error('Error processing subscriptions:', error);
    }
  });

  // Generate insights daily (runs at 2 AM)
  cron.schedule('0 2 * * *', async () => {

    try {
      const users = await db.query('SELECT id FROM users');

      for (const user of users.rows) {
        try {
          // This would call the insight generation logic
          // For now, we'll just log it
          console.log(`Generating insights for user ${user.id}`);
        } catch (error) {
          console.error(`Error generating insights for user ${user.id}:`, error);
        }
      }
    } catch (error) {
      console.error('Error in insight generation cron:', error);
    }
  });
};
