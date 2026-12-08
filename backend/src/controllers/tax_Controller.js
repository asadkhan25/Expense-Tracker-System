import db from '../db/index.js';
import AppError from '../utils/AppError.js';
import catchAsync from '../utils/catchAsync.js';

// Get all tax categories
export const getAllTaxCategories = catchAsync(async (req, res, next) => {
  const userId = req.user.id;
  const { tax_year } = req.query;

  let query = `
    SELECT 
      tc.*,
      c.name as category_name,
      c.type as category_type,
      c.icon as category_icon,
      c.color as category_color
    FROM tax_categories tc
    JOIN categories c ON tc.category_id = c.id
    WHERE tc.user_id = $1
  `;
  const params = [userId];

  if (tax_year) {
    query += ' AND tc.tax_year = $2';
    params.push(tax_year);
  }

  query += ' ORDER BY tc.tax_year DESC, c.name ASC';

  const result = await db.query(query, params);

  res.status(200).json({
    status: 'success',
    results: result.rows.length,
    data: { taxCategories: result.rows },
  });
});

// Get tax summary for a year
export const getTaxSummary = catchAsync(async (req, res, next) => {
  const userId = req.user.id;
  const { tax_year = new Date().getFullYear() } = req.query;

  // Get all tax categories for the year
  const taxCategoriesResult = await db.query(
    `SELECT 
      tc.*,
      c.name as category_name,
      c.type as category_type
    FROM tax_categories tc
    JOIN categories c ON tc.category_id = c.id
    WHERE tc.user_id = $1 AND tc.tax_year = $2`,
    [userId, tax_year]
  );

  // Get transactions for deductible categories
  const deductibleCategories = taxCategoriesResult.rows
    .filter(tc => tc.tax_deductible)
    .map(tc => tc.category_id);

  let deductibleAmount = 0;
  if (deductibleCategories.length > 0) {
    const startDate = `${tax_year}-01-01`;
    const endDate = `${tax_year}-12-31`;

    const deductibleResult = await db.query(
      `SELECT COALESCE(SUM(amount), 0) as total
       FROM transactions
       WHERE user_id = $1 
       AND category_id = ANY($2)
       AND date >= $3 AND date <= $4
       AND type = 'expense'`,
      [userId, deductibleCategories, startDate, endDate]
    );

    deductibleAmount = parseFloat(deductibleResult.rows[0].total);
  }

  // Calculate deductions by type
  const deductionsByType = {};
  for (const taxCat of taxCategoriesResult.rows.filter(tc => tc.tax_deductible)) {
    const startDate = `${tax_year}-01-01`;
    const endDate = `${tax_year}-12-31`;

    const result = await db.query(
      `SELECT COALESCE(SUM(amount), 0) as total
       FROM transactions
       WHERE user_id = $1 
       AND category_id = $2
       AND date >= $3 AND date <= $4
       AND type = 'expense'`,
      [userId, taxCat.category_id, startDate, endDate]
    );

    const amount = parseFloat(result.rows[0].total);
    const deductionType = taxCat.deduction_type || 'other';

    if (!deductionsByType[deductionType]) {
      deductionsByType[deductionType] = 0;
    }
    deductionsByType[deductionType] += amount;
  }

  // Get total income for the year
  const incomeResult = await db.query(
    `SELECT COALESCE(SUM(amount), 0) as total
     FROM transactions
     WHERE user_id = $1 
     AND type = 'income'
     AND date >= $2 AND date <= $3`,
    [userId, `${tax_year}-01-01`, `${tax_year}-12-31`]
  );

  const totalIncome = parseFloat(incomeResult.rows[0].total);

  res.status(200).json({
    status: 'success',
    data: {
      tax_year: parseInt(tax_year),
      total_income: totalIncome,
      total_deductible_expenses: deductibleAmount,
      taxable_income: Math.max(0, totalIncome - deductibleAmount),
      deductions_by_type: deductionsByType,
      tax_categories: taxCategoriesResult.rows,
    },
  });
});

// Create tax category
export const createTaxCategory = catchAsync(async (req, res, next) => {
  const userId = req.user.id;
  const { category_id, tax_deductible, deduction_type, deduction_percentage, tax_year } = req.body;

  // Verify category belongs to user
  const categoryCheck = await db.query(
    'SELECT id FROM categories WHERE id = $1 AND user_id = $2',
    [category_id, userId]
  );

  if (categoryCheck.rows.length === 0) {
    return next(new AppError('Category not found', 404));
  }

  // Check if tax category already exists
  const existingCheck = await db.query(
    'SELECT id FROM tax_categories WHERE category_id = $1 AND tax_year = $2',
    [category_id, tax_year]
  );

  if (existingCheck.rows.length > 0) {
    return next(new AppError('Tax category already exists for this year', 400));
  }

  const result = await db.query(
    `INSERT INTO tax_categories (user_id, category_id, tax_deductible, deduction_type, deduction_percentage, tax_year)
     VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
    [userId, category_id, tax_deductible || false, deduction_type, deduction_percentage, tax_year]
  );

  res.status(201).json({
    status: 'success',
    data: { taxCategory: result.rows[0] },
  });
});

// Update tax category
export const updateTaxCategory = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const userId = req.user.id;
  const { tax_deductible, deduction_type, deduction_percentage } = req.body;

  const existingResult = await db.query(
    'SELECT id FROM tax_categories WHERE id = $1 AND user_id = $2',
    [id, userId]
  );

  if (existingResult.rows.length === 0) {
    return next(new AppError('Tax category not found', 404));
  }

  const result = await db.query(
    `UPDATE tax_categories SET
      tax_deductible = COALESCE($1, tax_deductible),
      deduction_type = COALESCE($2, deduction_type),
      deduction_percentage = COALESCE($3, deduction_percentage)
    WHERE id = $4 AND user_id = $5
    RETURNING *`,
    [tax_deductible, deduction_type, deduction_percentage, id, userId]
  );

  res.status(200).json({
    status: 'success',
    data: { taxCategory: result.rows[0] },
  });
});

// Delete tax category
export const deleteTaxCategory = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const userId = req.user.id;

  const existingResult = await db.query(
    'SELECT id FROM tax_categories WHERE id = $1 AND user_id = $2',
    [id, userId]
  );

  if (existingResult.rows.length === 0) {
    return next(new AppError('Tax category not found', 404));
  }

  await db.query('DELETE FROM tax_categories WHERE id = $1', [id]);

  res.status(204).json({
    status: 'success',
    data: null,
  });
});

// Calculate estimated tax
export const calculateEstimatedTax = catchAsync(async (req, res, next) => {
  const userId = req.user.id;
  const { tax_year = new Date().getFullYear(), tax_rate = 0.22 } = req.query;

  // Get tax summary
  const summaryResult = await db.query(
    `SELECT 
      COALESCE(SUM(CASE WHEN t.type = 'income' THEN t.amount ELSE 0 END), 0) as total_income,
      COALESCE(SUM(CASE WHEN tc.tax_deductible = true AND t.type = 'expense' THEN t.amount ELSE 0 END), 0) as total_deductions
    FROM transactions t
    LEFT JOIN tax_categories tc ON t.category_id = tc.category_id AND tc.tax_year = $2
    WHERE t.user_id = $1
    AND EXTRACT(YEAR FROM t.date) = $2`,
    [userId, tax_year]
  );

  const totalIncome = parseFloat(summaryResult.rows[0].total_income);
  const totalDeductions = parseFloat(summaryResult.rows[0].total_deductions);
  const taxableIncome = Math.max(0, totalIncome - totalDeductions);
  const estimatedTax = taxableIncome * parseFloat(tax_rate);

  res.status(200).json({
    status: 'success',
    data: {
      tax_year: parseInt(tax_year),
      total_income: totalIncome,
      total_deductions: totalDeductions,
      taxable_income: taxableIncome,
      tax_rate: parseFloat(tax_rate),
      estimated_tax: estimatedTax,
      note: 'This is an estimate. Consult a tax professional for accurate calculations.',
    },
  });
});
