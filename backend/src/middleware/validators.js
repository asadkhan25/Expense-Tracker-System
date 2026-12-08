import { body, param, query } from 'express-validator';

// Auth validators
export const registerValidator = [
  body('email').isEmail().normalizeEmail().withMessage('Please provide a valid email'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('name').trim().notEmpty().withMessage('Name is required'),
];

export const loginValidator = [
  body('email').isEmail().normalizeEmail().withMessage('Please provide a valid email'),
  body('password').notEmpty().withMessage('Password is required'),
];

// Transaction validators
export const transactionValidator = [
  body('account_id').isInt().withMessage('Account ID is required'),
  body('category_id').optional().isInt().withMessage('Category ID must be an integer'),
  body('type').isIn(['income', 'expense', 'transfer']).withMessage('Type must be income, expense, or transfer'),
  body('amount').isFloat({ min: 0.01 }).withMessage('Amount must be greater than 0'),
  body('date').isISO8601().withMessage('Valid date is required'),
  body('description').optional().trim(),
  body('is_recurring').optional().isBoolean(),
  body('recurring_frequency').optional().isIn(['daily', 'weekly', 'monthly', 'yearly']),
];

export const transactionQueryValidator = [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('type').optional().isIn(['income', 'expense', 'transfer']),
  query('category_id').optional().isInt(),
  query('account_id').optional().isInt(),
  query('start_date').optional().isISO8601(),
  query('end_date').optional().isISO8601(),
  query('search').optional().trim(),
];

// Account validators
export const accountValidator = [
  body('name').trim().notEmpty().withMessage('Account name is required'),
  body('type').isIn(['bank', 'cash', 'credit_card', 'investment']).withMessage('Invalid account type'),
  body('balance').optional().isFloat().withMessage('Balance must be a number'),
  body('currency').optional().isLength({ min: 3, max: 3 }).withMessage('Currency must be exactly 3 characters (e.g., USD)'),
  body('icon').optional().trim(),
  body('color').optional().trim(),
];

// Category validators
export const categoryValidator = [
  body('name').trim().notEmpty().withMessage('Category name is required'),
  body('type').isIn(['income', 'expense']).withMessage('Type must be income or expense'),
  body('icon').optional().trim(),
  body('color').optional().trim(),
  body('budget_limit').optional().isFloat({ min: 0 }),
];

// Budget validators
export const budgetValidator = [
  body('category_id').isInt().withMessage('Category ID is required'),
  body('amount').isFloat({ min: 0.01 }).withMessage('Amount must be greater than 0'),
  body('period').isIn(['monthly', 'yearly']).withMessage('Period must be monthly or yearly'),
  body('start_date').isISO8601().withMessage('Valid start date is required'),
  body('end_date').isISO8601().withMessage('Valid end date is required'),
];

// Goal validators
export const goalValidator = [
  body('title').trim().notEmpty().withMessage('Goal title is required'),
  body('target_amount').isFloat({ min: 0.01 }).withMessage('Target amount must be greater than 0'),
  body('deadline').optional().isISO8601(),
  body('icon').optional().trim(),
  body('color').optional().trim(),
];

export const goalContributionValidator = [
  body('amount').isFloat({ min: 0.01 }).withMessage('Amount must be greater than 0'),
  body('note').optional().trim(),
];

// ID param validator
export const idParamValidator = [
  param('id').isInt().withMessage('Invalid ID'),
];

// Report query validators
export const reportQueryValidator = [
  query('start_date').optional().isISO8601(),
  query('end_date').optional().isISO8601(),
  query('period').optional().isIn(['week', 'month', 'quarter', 'year']),
];

// Reminder validators
export const reminderValidator = [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('reminder_date').isISO8601().withMessage('Valid reminder date is required'),
  body('reminder_time').optional().matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).withMessage('Invalid time format (HH:MM)'),
  body('notification_type').optional().isIn(['email', 'push', 'sms']),
  body('transaction_id').optional().isInt(),
  body('description').optional().trim(),
];

// Split transaction validators
export const splitTransactionValidator = [
  body('participants').isArray({ min: 1 }).withMessage('At least one participant is required'),
  body('participants.*.name').trim().notEmpty().withMessage('Participant name is required'),
  body('participants.*.email').optional().isEmail().withMessage('Invalid email'),
  body('participants.*.amount').isFloat({ min: 0.01 }).withMessage('Amount must be greater than 0'),
];

// Subscription validators
export const subscriptionValidator = [
  body('name').trim().notEmpty().withMessage('Subscription name is required'),
  body('amount').isFloat({ min: 0.01 }).withMessage('Amount must be greater than 0'),
  body('frequency').isIn(['daily', 'weekly', 'monthly', 'yearly']).withMessage('Invalid frequency'),
  body('start_date').isISO8601().withMessage('Valid start date is required'),
  body('next_billing_date').optional().isISO8601(),
  body('end_date').optional().isISO8601(),
  body('account_id').isInt().withMessage('Account ID is required'),
  body('category_id').optional().isInt(),
  body('currency').optional().isLength({ min: 3, max: 3 }),
  body('icon').optional().trim(),
  body('color').optional().trim(),
];

// Investment validators
export const investmentValidator = [
  body('account_id').isInt().withMessage('Account ID is required'),
  body('name').trim().notEmpty().withMessage('Investment name is required'),
  body('type').isIn(['stock', 'bond', 'mutual_fund', 'etf', 'crypto', 'other']).withMessage('Invalid investment type'),
  body('quantity').isFloat({ min: 0.000001 }).withMessage('Quantity must be greater than 0'),
  body('purchase_price').isFloat({ min: 0.01 }).withMessage('Purchase price must be greater than 0'),
  body('purchase_date').isISO8601().withMessage('Valid purchase date is required'),
  body('symbol').optional().trim(),
  body('currency').optional().isLength({ min: 3, max: 3 }),
  body('notes').optional().trim(),
];

// Tax category validators
export const taxCategoryValidator = [
  body('category_id').isInt().withMessage('Category ID is required'),
  body('tax_year').isInt({ min: 2000, max: 2100 }).withMessage('Valid tax year is required'),
  body('tax_deductible').optional().isBoolean(),
  body('deduction_type').optional().isIn(['standard', 'itemized', 'business', 'medical', 'charitable', 'other']),
  body('deduction_percentage').optional().isFloat({ min: 0, max: 100 }),
];

// Currency validators
export const currencyConvertValidator = [
  query('amount').isFloat({ min: 0 }).withMessage('Amount must be a positive number'),
  query('from_currency').isLength({ min: 3, max: 3 }).withMessage('From currency must be 3 characters'),
  query('to_currency').isLength({ min: 3, max: 3 }).withMessage('To currency must be 3 characters'),
  query('date').optional().isISO8601(),
];

export const exchangeRateValidator = [
  body('from_currency').isLength({ min: 3, max: 3 }).withMessage('From currency must be 3 characters'),
  body('to_currency').isLength({ min: 3, max: 3 }).withMessage('To currency must be 3 characters'),
  body('rate').isFloat({ min: 0 }).withMessage('Rate must be a positive number'),
  body('date').optional().isISO8601(),
];
