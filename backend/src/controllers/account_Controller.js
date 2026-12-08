import db from '../db/index.js';
import AppError from '../utils/AppError.js';
import catchAsync from '../utils/catchAsync.js';

export const getAllAccounts = catchAsync(async (req, res, next) => {
  const userId = req.user.id;

  const result = await db.query(
    `SELECT * FROM accounts WHERE user_id = $1 ORDER BY created_at DESC`,
    [userId]
  );

  // Calculate net worth
  const netWorth = result.rows.reduce((sum, acc) => sum + parseFloat(acc.balance), 0);

  res.status(200).json({
    status: 'success',
    results: result.rows.length,
    netWorth,
    data: { accounts: result.rows },
  });
});

export const getAccount = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const userId = req.user.id;

  const result = await db.query(
    'SELECT * FROM accounts WHERE id = $1 AND user_id = $2',
    [id, userId]
  );

  if (result.rows.length === 0) {
    return next(new AppError('Account not found', 404));
  }

  res.status(200).json({
    status: 'success',
    data: { account: result.rows[0] },
  });
});

export const createAccount = catchAsync(async (req, res, next) => {
  const userId = req.user.id;
  const { name, type, balance = 0, currency = 'USD', icon = null, color = null } = req.body;

  // Validate currency length
  if (currency && currency.length !== 3) {
    return next(new AppError('Currency must be exactly 3 characters (e.g., USD)', 400));
  }

  const result = await db.query(
    `INSERT INTO accounts (user_id, name, type, balance, currency, icon, color)
     VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
    [userId, name, type, parseFloat(balance) || 0, currency || 'USD', icon || null, color || null]
  );

  res.status(201).json({
    status: 'success',
    data: { account: result.rows[0] },
  });
});

export const updateAccount = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const userId = req.user.id;
  const { name, type, balance, currency, icon, color, is_active } = req.body;

  const existingResult = await db.query(
    'SELECT id FROM accounts WHERE id = $1 AND user_id = $2',
    [id, userId]
  );

  if (existingResult.rows.length === 0) {
    return next(new AppError('Account not found', 404));
  }

  const result = await db.query(
    `UPDATE accounts SET
      name = COALESCE($1, name),
      type = COALESCE($2, type),
      balance = COALESCE($3, balance),
      currency = COALESCE($4, currency),
      icon = COALESCE($5, icon),
      color = COALESCE($6, color),
      is_active = COALESCE($7, is_active)
    WHERE id = $8 AND user_id = $9
    RETURNING *`,
    [name, type, balance, currency, icon, color, is_active, id, userId]
  );

  res.status(200).json({
    status: 'success',
    data: { account: result.rows[0] },
  });
});

export const deleteAccount = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const userId = req.user.id;

  const existingResult = await db.query(
    'SELECT id FROM accounts WHERE id = $1 AND user_id = $2',
    [id, userId]
  );

  if (existingResult.rows.length === 0) {
    return next(new AppError('Account not found', 404));
  }

  // Check if account has transactions
  const transactionsResult = await db.query(
    'SELECT COUNT(*) FROM transactions WHERE account_id = $1',
    [id]
  );

  if (parseInt(transactionsResult.rows[0].count) > 0) {
    return next(new AppError('Cannot delete account with existing transactions. Please delete transactions first or transfer them to another account.', 400));
  }

  await db.query('DELETE FROM accounts WHERE id = $1', [id]);

  res.status(204).json({
    status: 'success',
    data: null,
  });
});

export const getAccountTransactions = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const userId = req.user.id;
  const { page = 1, limit = 20 } = req.query;
  const offset = (page - 1) * limit;

  // Verify account belongs to user
  const accountResult = await db.query(
    'SELECT id FROM accounts WHERE id = $1 AND user_id = $2',
    [id, userId]
  );

  if (accountResult.rows.length === 0) {
    return next(new AppError('Account not found', 404));
  }

  const countResult = await db.query(
    'SELECT COUNT(*) FROM transactions WHERE account_id = $1',
    [id]
  );
  const totalCount = parseInt(countResult.rows[0].count);

  const result = await db.query(
    `SELECT 
      t.*,
      c.name as category_name,
      c.icon as category_icon,
      c.color as category_color
    FROM transactions t
    LEFT JOIN categories c ON t.category_id = c.id
    WHERE t.account_id = $1
    ORDER BY t.date DESC, t.created_at DESC
    LIMIT $2 OFFSET $3`,
    [id, limit, offset]
  );

  res.status(200).json({
    status: 'success',
    results: result.rows.length,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total: totalCount,
      pages: Math.ceil(totalCount / limit),
    },
    data: { transactions: result.rows },
  });
});

export const transferBetweenAccounts = catchAsync(async (req, res, next) => {
  const userId = req.user.id;
  const { from_account_id, to_account_id, amount, description, date } = req.body;

  if (from_account_id === to_account_id) {
    return next(new AppError('Cannot transfer to the same account', 400));
  }

  // Verify both accounts belong to user
  const accountsResult = await db.query(
    'SELECT id, balance FROM accounts WHERE id IN ($1, $2) AND user_id = $3',
    [from_account_id, to_account_id, userId]
  );

  if (accountsResult.rows.length !== 2) {
    return next(new AppError('One or both accounts not found', 404));
  }

  const client = await db.getClient();

  try {
    await client.query('BEGIN');

    // Create transfer transaction (as expense from source, income to destination)
    const transactionResult = await client.query(
      `INSERT INTO transactions (user_id, account_id, type, amount, description, date)
       VALUES ($1, $2, 'expense', $3, $4, $5) RETURNING *`,
      [userId, from_account_id, amount, description || `Transfer to ${to_account_id}`, date || new Date()]
    );

    // Create corresponding income transaction for destination account
    await client.query(
      `INSERT INTO transactions (user_id, account_id, type, amount, description, date)
       VALUES ($1, $2, 'income', $3, $4, $5)`,
      [userId, to_account_id, amount, description || `Transfer from ${from_account_id}`, date || new Date()]
    );

    // Update account balances
    await client.query(
      'UPDATE accounts SET balance = balance - $1 WHERE id = $2',
      [amount, from_account_id]
    );
    await client.query(
      'UPDATE accounts SET balance = balance + $1 WHERE id = $2',
      [amount, to_account_id]
    );

    await client.query('COMMIT');

    res.status(201).json({
      status: 'success',
      data: { transaction: transactionResult.rows[0] },
    });
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
});
