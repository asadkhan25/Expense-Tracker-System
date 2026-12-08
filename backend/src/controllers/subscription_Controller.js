import db from '../db/index.js';
import AppError from '../utils/AppError.js';
import catchAsync from '../utils/catchAsync.js';

// Get all subscriptions
export const getAllSubscriptions = catchAsync(async (req, res, next) => {
  const userId = req.user.id;
  const { active_only = false } = req.query;

  let query = `
    SELECT 
      s.*,
      c.name as category_name,
      c.icon as category_icon,
      c.color as category_color,
      a.name as account_name
    FROM subscriptions s
    LEFT JOIN categories c ON s.category_id = c.id
    LEFT JOIN accounts a ON s.account_id = a.id
    WHERE s.user_id = $1
  `;
  const params = [userId];

  if (active_only === 'true') {
    query += ' AND s.is_active = true';
  }

  query += ' ORDER BY s.next_billing_date ASC';

  const result = await db.query(query, params);

  res.status(200).json({
    status: 'success',
    results: result.rows.length,
    data: { subscriptions: result.rows },
  });
});

// Get single subscription
export const getSubscription = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const userId = req.user.id;

  const result = await db.query(
    `SELECT 
      s.*,
      c.name as category_name,
      c.icon as category_icon,
      c.color as category_color,
      a.name as account_name
    FROM subscriptions s
    LEFT JOIN categories c ON s.category_id = c.id
    LEFT JOIN accounts a ON s.account_id = a.id
    WHERE s.id = $1 AND s.user_id = $2`,
    [id, userId]
  );

  if (result.rows.length === 0) {
    return next(new AppError('Subscription not found', 404));
  }

  res.status(200).json({
    status: 'success',
    data: { subscription: result.rows[0] },
  });
});

// Create subscription
export const createSubscription = catchAsync(async (req, res, next) => {
  const userId = req.user.id;
  const {
    name,
    description,
    amount,
    currency = 'USD',
    frequency,
    start_date,
    end_date,
    next_billing_date,
    category_id,
    account_id,
    icon,
    color,
  } = req.body;

  // Verify category belongs to user if provided
  if (category_id) {
    const categoryCheck = await db.query(
      'SELECT id FROM categories WHERE id = $1 AND user_id = $2',
      [category_id, userId]
    );
    if (categoryCheck.rows.length === 0) {
      return next(new AppError('Category not found', 404));
    }
  }

  // Verify account belongs to user
  if (account_id) {
    const accountCheck = await db.query(
      'SELECT id FROM accounts WHERE id = $1 AND user_id = $2',
      [account_id, userId]
    );
    if (accountCheck.rows.length === 0) {
      return next(new AppError('Account not found', 404));
    }
  }

  // Calculate next billing date if not provided
  let calculatedNextBilling = next_billing_date;
  if (!calculatedNextBilling && start_date) {
    calculatedNextBilling = start_date;
  }

  const result = await db.query(
    `INSERT INTO subscriptions (
      user_id, name, description, amount, currency, frequency, start_date, end_date,
      next_billing_date, category_id, account_id, icon, color
    )
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13) RETURNING *`,
    [
      userId, name, description, amount, currency, frequency, start_date, end_date,
      calculatedNextBilling, category_id, account_id, icon, color,
    ]
  );

  res.status(201).json({
    status: 'success',
    data: { subscription: result.rows[0] },
  });
});

// Update subscription
export const updateSubscription = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const userId = req.user.id;
  const {
    name,
    description,
    amount,
    currency,
    frequency,
    start_date,
    end_date,
    next_billing_date,
    category_id,
    account_id,
    is_active,
    icon,
    color,
  } = req.body;

  const existingResult = await db.query(
    'SELECT id FROM subscriptions WHERE id = $1 AND user_id = $2',
    [id, userId]
  );

  if (existingResult.rows.length === 0) {
    return next(new AppError('Subscription not found', 404));
  }

  const result = await db.query(
    `UPDATE subscriptions SET
      name = COALESCE($1, name),
      description = COALESCE($2, description),
      amount = COALESCE($3, amount),
      currency = COALESCE($4, currency),
      frequency = COALESCE($5, frequency),
      start_date = COALESCE($6, start_date),
      end_date = COALESCE($7, end_date),
      next_billing_date = COALESCE($8, next_billing_date),
      category_id = COALESCE($9, category_id),
      account_id = COALESCE($10, account_id),
      is_active = COALESCE($11, is_active),
      icon = COALESCE($12, icon),
      color = COALESCE($13, color),
      updated_at = CURRENT_TIMESTAMP
    WHERE id = $14 AND user_id = $15
    RETURNING *`,
    [
      name, description, amount, currency, frequency, start_date, end_date,
      next_billing_date, category_id, account_id, is_active, icon, color, id, userId,
    ]
  );

  res.status(200).json({
    status: 'success',
    data: { subscription: result.rows[0] },
  });
});

// Delete subscription
export const deleteSubscription = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const userId = req.user.id;

  const existingResult = await db.query(
    'SELECT id FROM subscriptions WHERE id = $1 AND user_id = $2',
    [id, userId]
  );

  if (existingResult.rows.length === 0) {
    return next(new AppError('Subscription not found', 404));
  }

  await db.query('DELETE FROM subscriptions WHERE id = $1', [id]);

  res.status(204).json({
    status: 'success',
    data: null,
  });
});

// Process subscription billing (create transaction and update next billing date)
export const processBilling = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const userId = req.user.id;

  const subscriptionResult = await db.query(
    'SELECT * FROM subscriptions WHERE id = $1 AND user_id = $2 AND is_active = true',
    [id, userId]
  );

  if (subscriptionResult.rows.length === 0) {
    return next(new AppError('Active subscription not found', 404));
  }

  const subscription = subscriptionResult.rows[0];
  const today = new Date();
  const nextBilling = new Date(subscription.next_billing_date);

  if (nextBilling > today) {
    return next(new AppError('Subscription is not due yet', 400));
  }

  const client = await db.getClient();

  try {
    await client.query('BEGIN');

    // Create transaction
    const transactionResult = await client.query(
      `INSERT INTO transactions (user_id, account_id, category_id, type, amount, description, date, is_recurring, recurring_frequency)
       VALUES ($1, $2, $3, 'expense', $4, $5, $6, true, $7) RETURNING *`,
      [
        userId,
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
    const nextDate = new Date(nextBilling);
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

    // Check if subscription has ended
    let isActive = subscription.is_active;
    if (subscription.end_date && nextDate > new Date(subscription.end_date)) {
      isActive = false;
    }

    // Update subscription
    await client.query(
      `UPDATE subscriptions 
       SET next_billing_date = $1, is_active = $2, updated_at = CURRENT_TIMESTAMP
       WHERE id = $3`,
      [nextDate.toISOString().split('T')[0], isActive, id]
    );

    await client.query('COMMIT');

    res.status(200).json({
      status: 'success',
      message: 'Subscription billed successfully',
      data: {
        transaction: transactionResult.rows[0],
        next_billing_date: nextDate.toISOString().split('T')[0],
        is_active: isActive,
      },
    });
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
});

// Get upcoming subscriptions
export const getUpcomingSubscriptions = catchAsync(async (req, res, next) => {
  const userId = req.user.id;
  const { days = 7 } = req.query;

  const futureDate = new Date();
  futureDate.setDate(futureDate.getDate() + parseInt(days));

  const result = await db.query(
    `SELECT 
      s.*,
      c.name as category_name,
      a.name as account_name
    FROM subscriptions s
    LEFT JOIN categories c ON s.category_id = c.id
    LEFT JOIN accounts a ON s.account_id = a.id
    WHERE s.user_id = $1 
    AND s.is_active = true
    AND s.next_billing_date BETWEEN CURRENT_DATE AND $2
    ORDER BY s.next_billing_date ASC`,
    [userId, futureDate.toISOString().split('T')[0]]
  );

  res.status(200).json({
    status: 'success',
    results: result.rows.length,
    data: { subscriptions: result.rows },
  });
});
