import db from '../db/index.js';
import AppError from '../utils/AppError.js';
import catchAsync from '../utils/catchAsync.js';

export const getAllBudgets = catchAsync(async (req, res, next) => {
  const userId = req.user.id;
  const { period } = req.query;

  let query = `
    SELECT 
      b.*,
      c.name as category_name,
      c.icon as category_icon,
      c.color as category_color
    FROM budgets b
    LEFT JOIN categories c ON b.category_id = c.id
    WHERE b.user_id = $1
  `;
  const params = [userId];

  if (period) {
    query += ' AND b.period = $2';
    params.push(period);
  }

  query += ' ORDER BY b.created_at DESC';

  const result = await db.query(query, params);

  res.status(200).json({
    status: 'success',
    results: result.rows.length,
    data: { budgets: result.rows },
  });
});

export const getBudget = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const userId = req.user.id;

  const result = await db.query(
    `SELECT 
      b.*,
      c.name as category_name,
      c.icon as category_icon,
      c.color as category_color
    FROM budgets b
    LEFT JOIN categories c ON b.category_id = c.id
    WHERE b.id = $1 AND b.user_id = $2`,
    [id, userId]
  );

  if (result.rows.length === 0) {
    return next(new AppError('Budget not found', 404));
  }

  // Calculate spent amount
  const budget = result.rows[0];
  const spentResult = await db.query(
    `SELECT COALESCE(SUM(amount), 0) as spent
     FROM transactions
     WHERE user_id = $1 AND category_id = $2 AND type = 'expense'
     AND date >= $3 AND (date <= $4 OR $4 IS NULL)`,
    [userId, budget.category_id, budget.start_date, budget.end_date]
  );

  budget.spent = parseFloat(spentResult.rows[0].spent);
  budget.remaining = parseFloat(budget.amount) - budget.spent;
  budget.percentage = Math.round((budget.spent / parseFloat(budget.amount)) * 100);

  res.status(200).json({
    status: 'success',
    data: { budget },
  });
});

export const createBudget = catchAsync(async (req, res, next) => {
  const userId = req.user.id;
  const { category_id, amount, period, start_date, end_date } = req.body;

  // Verify category belongs to user
  const categoryResult = await db.query(
    'SELECT id, type FROM categories WHERE id = $1 AND user_id = $2',
    [category_id, userId]
  );

  if (categoryResult.rows.length === 0) {
    return next(new AppError('Category not found', 404));
  }

  if (categoryResult.rows[0].type !== 'expense') {
    return next(new AppError('Budgets can only be created for expense categories', 400));
  }

  if (!end_date) {
    return next(new AppError('End date is required', 400));
  }

  // Check for existing budget for same category and period
  const existingResult = await db.query(
    `SELECT id FROM budgets 
     WHERE user_id = $1 AND category_id = $2 AND period = $3
     AND (end_date >= $4 OR start_date <= $5)`,
    [userId, category_id, period, start_date, end_date]
  );

  if (existingResult.rows.length > 0) {
    return next(new AppError('An active budget already exists for this category and period', 400));
  }

  const result = await db.query(
    `INSERT INTO budgets (user_id, category_id, amount, period, start_date, end_date, spent)
     VALUES ($1, $2, $3, $4, $5, $6, 0) RETURNING *`,
    [userId, category_id, amount, period, start_date, end_date]
  );

  res.status(201).json({
    status: 'success',
    data: { budget: result.rows[0] },
  });
});

export const updateBudget = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const userId = req.user.id;
  const { amount, period, start_date, end_date } = req.body;

  const existingResult = await db.query(
    'SELECT id FROM budgets WHERE id = $1 AND user_id = $2',
    [id, userId]
  );

  if (existingResult.rows.length === 0) {
    return next(new AppError('Budget not found', 404));
  }

  const result = await db.query(
    `UPDATE budgets SET
      amount = COALESCE($1, amount),
      period = COALESCE($2, period),
      start_date = COALESCE($3, start_date),
      end_date = COALESCE($4, end_date)
    WHERE id = $5 AND user_id = $6
    RETURNING *`,
    [amount, period, start_date, end_date, id, userId]
  );

  res.status(200).json({
    status: 'success',
    data: { budget: result.rows[0] },
  });
});

export const deleteBudget = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const userId = req.user.id;

  const existingResult = await db.query(
    'SELECT id FROM budgets WHERE id = $1 AND user_id = $2',
    [id, userId]
  );

  if (existingResult.rows.length === 0) {
    return next(new AppError('Budget not found', 404));
  }

  await db.query('DELETE FROM budgets WHERE id = $1', [id]);

  res.status(204).json({
    status: 'success',
    data: null,
  });
});

export const getBudgetStatus = catchAsync(async (req, res, next) => {
  const userId = req.user.id;
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

  // Get all active budgets
  const budgetsResult = await db.query(
    `SELECT 
      b.*,
      c.name as category_name,
      c.icon as category_icon,
      c.color as category_color
    FROM budgets b
    LEFT JOIN categories c ON b.category_id = c.id
    WHERE b.user_id = $1
    AND b.start_date <= $2
    AND b.end_date >= $3`,
    [userId, endOfMonth, startOfMonth]
  );

  const budgets = [];

  for (const budget of budgetsResult.rows) {
    // Calculate period dates based on budget type
    let periodStart, periodEnd;

    if (budget.period === 'monthly') {
      periodStart = startOfMonth;
      periodEnd = endOfMonth;
    } else {
      periodStart = new Date(now.getFullYear(), 0, 1);
      periodEnd = new Date(now.getFullYear(), 11, 31);
    }

    // Get spent amount for this budget's category
    const spentResult = await db.query(
      `SELECT COALESCE(SUM(amount), 0) as spent
       FROM transactions
       WHERE user_id = $1 AND category_id = $2 AND type = 'expense'
       AND date >= $3 AND date <= $4`,
      [userId, budget.category_id, periodStart, periodEnd]
    );

    const spent = parseFloat(spentResult.rows[0].spent);
    const amount = parseFloat(budget.amount);
    const remaining = amount - spent;
    const percentage = Math.round((spent / amount) * 100);

    // Update spent in database
    await db.query(
      'UPDATE budgets SET spent = $1 WHERE id = $2',
      [spent, budget.id]
    );

    budgets.push({
      ...budget,
      spent,
      remaining,
      percentage,
      status: percentage >= 100 ? 'exceeded' : percentage >= 80 ? 'warning' : 'ok',
    });
  }

  // Calculate totals
  const totalBudget = budgets.reduce((sum, b) => sum + parseFloat(b.amount), 0);
  const totalSpent = budgets.reduce((sum, b) => sum + b.spent, 0);
  const totalRemaining = totalBudget - totalSpent;
  const overallPercentage = totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : 0;

  res.status(200).json({
    status: 'success',
    data: {
      budgets,
      summary: {
        totalBudget,
        totalSpent,
        totalRemaining,
        overallPercentage,
        budgetsExceeded: budgets.filter(b => b.status === 'exceeded').length,
        budgetsWarning: budgets.filter(b => b.status === 'warning').length,
      },
    },
  });
});
