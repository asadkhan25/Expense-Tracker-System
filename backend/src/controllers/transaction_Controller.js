import db from '../db/index.js';
import AppError from '../utils/AppError.js';
import catchAsync from '../utils/catchAsync.js';

export const getAllTransactions = catchAsync(async (req, res, next) => {
  const userId = req.user.id;
  const {
    page = 1,
    limit = 20,
    type,
    category_id,
    account_id,
    start_date,
    end_date,
    search,
    sort_by = 'date',
    sort_order = 'DESC',
  } = req.query;

  const offset = (page - 1) * limit;
  let queryParams = [userId];
  let paramIndex = 2;

  let whereClause = 'WHERE t.user_id = $1';

  if (type) {
    whereClause += ` AND t.type = $${paramIndex++}`;
    queryParams.push(type);
  }

  if (category_id) {
    whereClause += ` AND t.category_id = $${paramIndex++}`;
    queryParams.push(category_id);
  }

  if (account_id) {
    whereClause += ` AND t.account_id = $${paramIndex++}`;
    queryParams.push(account_id);
  }

  if (start_date) {
    whereClause += ` AND t.date >= $${paramIndex++}`;
    queryParams.push(start_date);
  }

  if (end_date) {
    whereClause += ` AND t.date <= $${paramIndex++}`;
    queryParams.push(end_date);
  }

  if (search) {
    whereClause += ` AND t.description ILIKE $${paramIndex++}`;
    queryParams.push(`%${search}%`);
  }

  const validSortColumns = ['date', 'amount', 'created_at'];
  const sortColumn = validSortColumns.includes(sort_by) ? sort_by : 'date';
  const sortDir = sort_order.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

  const countQuery = `
    SELECT COUNT(*) FROM transactions t ${whereClause}
  `;
  const countResult = await db.query(countQuery, queryParams);
  const totalCount = parseInt(countResult.rows[0].count);

  queryParams.push(limit, offset);

  const query = `
    SELECT 
      t.*,
      c.name as category_name,
      c.icon as category_icon,
      c.color as category_color,
      a.name as account_name,
      a.type as account_type
    FROM transactions t
    LEFT JOIN categories c ON t.category_id = c.id
    LEFT JOIN accounts a ON t.account_id = a.id
    ${whereClause}
    ORDER BY t.${sortColumn} ${sortDir}
    LIMIT $${paramIndex++} OFFSET $${paramIndex}
  `;

  const result = await db.query(query, queryParams);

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

export const getTransaction = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const userId = req.user.id;

  const query = `
    SELECT 
      t.*,
      c.name as category_name,
      c.icon as category_icon,
      c.color as category_color,
      a.name as account_name,
      a.type as account_type
    FROM transactions t
    LEFT JOIN categories c ON t.category_id = c.id
    LEFT JOIN accounts a ON t.account_id = a.id
    WHERE t.id = $1 AND t.user_id = $2
  `;

  const result = await db.query(query, [id, userId]);

  if (result.rows.length === 0) {
    return next(new AppError('Transaction not found', 404));
  }

  res.status(200).json({
    status: 'success',
    data: { transaction: result.rows[0] },
  });
});

export const createTransaction = catchAsync(async (req, res, next) => {
  const userId = req.user.id;
  const {
    account_id,
    category_id,
    type,
    amount,
    description,
    date,
    is_recurring,
    recurring_frequency,
  } = req.body;

  const receipt_url = req.file ? `/uploads/${req.file.filename}` : null;

  // Verify account belongs to user
  const accountCheck = await db.query('SELECT id FROM accounts WHERE id = $1 AND user_id = $2', [account_id, userId]);
  if (accountCheck.rows.length === 0) {
    return next(new AppError('Account not found', 404));
  }

  // Verify category belongs to user (if provided)
  if (category_id) {
    const categoryCheck = await db.query('SELECT id FROM categories WHERE id = $1 AND user_id = $2', [category_id, userId]);
    if (categoryCheck.rows.length === 0) {
      return next(new AppError('Category not found', 404));
    }
  }

  const client = await db.getClient();
  try {
    await client.query('BEGIN');

    // Create transaction
    const insertQuery = `
      INSERT INTO transactions (
        user_id, account_id, category_id, type, amount, description, date,
        receipt_url, is_recurring, recurring_frequency
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      RETURNING *
    `;

    const result = await client.query(insertQuery, [
      userId, account_id, category_id, type, amount, description, date,
      receipt_url, is_recurring || false, recurring_frequency,
    ]);

    // Update account balance
    if (type === 'income') {
      await client.query('UPDATE accounts SET balance = balance + $1 WHERE id = $2', [amount, account_id]);
    } else if (type === 'expense') {
      await client.query('UPDATE accounts SET balance = balance - $1 WHERE id = $2', [amount, account_id]);
    }

    await client.query('COMMIT');

    res.status(201).json({
      status: 'success',
      data: { transaction: result.rows[0] },
    });
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
});

export const updateTransaction = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const userId = req.user.id;
  const {
    account_id,
    category_id,
    type,
    amount,
    description,
    date,
    is_recurring,
    recurring_frequency,
  } = req.body;

  // Get existing transaction
  const existingResult = await db.query(
    'SELECT * FROM transactions WHERE id = $1 AND user_id = $2',
    [id, userId]
  );

  if (existingResult.rows.length === 0) {
    return next(new AppError('Transaction not found', 404));
  }

  const existingTransaction = existingResult.rows[0];
  const client = await db.getClient();

  try {
    await client.query('BEGIN');

    // Reverse old transaction effect on account balance
    if (existingTransaction.type === 'income') {
      await client.query('UPDATE accounts SET balance = balance - $1 WHERE id = $2', [existingTransaction.amount, existingTransaction.account_id]);
    } else if (existingTransaction.type === 'expense') {
      await client.query('UPDATE accounts SET balance = balance + $1 WHERE id = $2', [existingTransaction.amount, existingTransaction.account_id]);
    }

    // Update transaction
    const updateQuery = `
      UPDATE transactions SET
        account_id = COALESCE($1, account_id),
        category_id = COALESCE($2, category_id),
        type = COALESCE($3, type),
        amount = COALESCE($4, amount),
        description = COALESCE($5, description),
        date = COALESCE($6, date),
        is_recurring = COALESCE($7, is_recurring),
        recurring_frequency = COALESCE($8, recurring_frequency)
      WHERE id = $9 AND user_id = $10
      RETURNING *
    `;

    const result = await client.query(updateQuery, [
      account_id, category_id, type, amount, description, date,
      is_recurring, recurring_frequency, id, userId,
    ]);

    const updatedTransaction = result.rows[0];

    // Apply new transaction effect on account balance
    if (updatedTransaction.type === 'income') {
      await client.query('UPDATE accounts SET balance = balance + $1 WHERE id = $2', [updatedTransaction.amount, updatedTransaction.account_id]);
    } else if (updatedTransaction.type === 'expense') {
      await client.query('UPDATE accounts SET balance = balance - $1 WHERE id = $2', [updatedTransaction.amount, updatedTransaction.account_id]);
    }

    await client.query('COMMIT');

    res.status(200).json({
      status: 'success',
      data: { transaction: updatedTransaction },
    });
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
});

export const deleteTransaction = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const userId = req.user.id;

  const existingResult = await db.query(
    'SELECT * FROM transactions WHERE id = $1 AND user_id = $2',
    [id, userId]
  );

  if (existingResult.rows.length === 0) {
    return next(new AppError('Transaction not found', 404));
  }

  const transaction = existingResult.rows[0];
  const client = await db.getClient();

  try {
    await client.query('BEGIN');

    // Reverse transaction effect on account balance
    if (transaction.type === 'income') {
      await client.query('UPDATE accounts SET balance = balance - $1 WHERE id = $2', [transaction.amount, transaction.account_id]);
    } else if (transaction.type === 'expense') {
      await client.query('UPDATE accounts SET balance = balance + $1 WHERE id = $2', [transaction.amount, transaction.account_id]);
    }

    await client.query('DELETE FROM transactions WHERE id = $1', [id]);

    await client.query('COMMIT');

    res.status(204).json({
      status: 'success',
      data: null,
    });
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
});
