import db from '../db/index.js';
import AppError from '../utils/AppError.js';
import catchAsync from '../utils/catchAsync.js';

export const getAllCategories = catchAsync(async (req, res, next) => {
  const userId = req.user.id;
  const { type } = req.query;

  let query = 'SELECT * FROM categories WHERE user_id = $1';
  const params = [userId];

  if (type) {
    query += ' AND type = $2';
    params.push(type);
  }

  query += ' ORDER BY name ASC';

  const result = await db.query(query, params);

  res.status(200).json({
    status: 'success',
    results: result.rows.length,
    data: { categories: result.rows },
  });
});

export const getCategory = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const userId = req.user.id;

  const result = await db.query(
    'SELECT * FROM categories WHERE id = $1 AND user_id = $2',
    [id, userId]
  );

  if (result.rows.length === 0) {
    return next(new AppError('Category not found', 404));
  }

  res.status(200).json({
    status: 'success',
    data: { category: result.rows[0] },
  });
});

export const createCategory = catchAsync(async (req, res, next) => {
  const userId = req.user.id;
  const { name, type, icon, color, budget_limit } = req.body;

  // Check for duplicate category name
  const existingResult = await db.query(
    'SELECT id FROM categories WHERE user_id = $1 AND name = $2 AND type = $3',
    [userId, name, type]
  );

  if (existingResult.rows.length > 0) {
    return next(new AppError('Category with this name already exists', 400));
  }

  const result = await db.query(
    `INSERT INTO categories (user_id, name, type, icon, color, budget_limit)
     VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
    [userId, name, type, icon, color, budget_limit]
  );

  res.status(201).json({
    status: 'success',
    data: { category: result.rows[0] },
  });
});

export const updateCategory = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const userId = req.user.id;
  const { name, type, icon, color, budget_limit } = req.body;

  const existingResult = await db.query(
    'SELECT id FROM categories WHERE id = $1 AND user_id = $2',
    [id, userId]
  );

  if (existingResult.rows.length === 0) {
    return next(new AppError('Category not found', 404));
  }

  const result = await db.query(
    `UPDATE categories SET
      name = COALESCE($1, name),
      type = COALESCE($2, type),
      icon = COALESCE($3, icon),
      color = COALESCE($4, color),
      budget_limit = COALESCE($5, budget_limit)
    WHERE id = $6 AND user_id = $7
    RETURNING *`,
    [name, type, icon, color, budget_limit, id, userId]
  );

  res.status(200).json({
    status: 'success',
    data: { category: result.rows[0] },
  });
});

export const deleteCategory = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const userId = req.user.id;

  const existingResult = await db.query(
    'SELECT id FROM categories WHERE id = $1 AND user_id = $2',
    [id, userId]
  );

  if (existingResult.rows.length === 0) {
    return next(new AppError('Category not found', 404));
  }

  // Check if category has transactions
  const transactionsResult = await db.query(
    'SELECT COUNT(*) FROM transactions WHERE category_id = $1',
    [id]
  );

  if (parseInt(transactionsResult.rows[0].count) > 0) {
    return next(new AppError('Cannot delete category with existing transactions', 400));
  }

  // Check if category has budgets
  const budgetsResult = await db.query(
    'SELECT COUNT(*) FROM budgets WHERE category_id = $1',
    [id]
  );

  if (parseInt(budgetsResult.rows[0].count) > 0) {
    return next(new AppError('Cannot delete category with existing budgets', 400));
  }

  await db.query('DELETE FROM categories WHERE id = $1', [id]);

  res.status(204).json({
    status: 'success',
    data: null,
  });
});
