import db from '../db/index.js';
import PDFDocument from 'pdfkit';
import { createObjectCsvStringifier } from 'csv-writer';
import catchAsync from '../utils/catchAsync.js';

export const getSummary = catchAsync(async (req, res, next) => {
  const userId = req.user.id;
  const { start_date, end_date, period } = req.query;

  // Calculate date range
  let dateFilter = '';
  const params = [userId];
  let paramIndex = 2;

  if (start_date && end_date) {
    dateFilter = ` AND date >= $${paramIndex++} AND date <= $${paramIndex++}`;
    params.push(start_date, end_date);
  } else if (period) {
    const now = new Date();
    let startDate;

    switch (period) {
      case 'week':
        startDate = new Date(now.setDate(now.getDate() - 7));
        break;
      case 'month':
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        break;
      case 'quarter':
        startDate = new Date(now.getFullYear(), Math.floor(now.getMonth() / 3) * 3, 1);
        break;
      case 'year':
        startDate = new Date(now.getFullYear(), 0, 1);
        break;
      default:
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
    }

    dateFilter = ` AND date >= $${paramIndex++}`;
    params.push(startDate.toISOString().split('T')[0]);
  }

  // Get total income
  const incomeResult = await db.query(
    `SELECT COALESCE(SUM(amount), 0) as total FROM transactions 
     WHERE user_id = $1 AND type = 'income'${dateFilter}`,
    params
  );

  // Get total expenses
  const expenseResult = await db.query(
    `SELECT COALESCE(SUM(amount), 0) as total FROM transactions 
     WHERE user_id = $1 AND type = 'expense'${dateFilter}`,
    params
  );

  // Get account balances
  const accountsResult = await db.query(
    'SELECT SUM(balance) as net_worth FROM accounts WHERE user_id = $1',
    [userId]
  );

  // Get transaction count
  const transactionCountResult = await db.query(
    `SELECT COUNT(*) as count FROM transactions WHERE user_id = $1${dateFilter}`,
    params
  );

  const totalIncome = parseFloat(incomeResult.rows[0].total);
  const totalExpenses = parseFloat(expenseResult.rows[0].total);

  res.status(200).json({
    status: 'success',
    data: {
      summary: {
        totalIncome,
        totalExpenses,
        netIncome: totalIncome - totalExpenses,
        netWorth: parseFloat(accountsResult.rows[0].net_worth) || 0,
        transactionCount: parseInt(transactionCountResult.rows[0].count),
        savingsRate: totalIncome > 0 ? Math.round(((totalIncome - totalExpenses) / totalIncome) * 100) : 0,
      },
    },
  });
});

export const getByCategory = catchAsync(async (req, res, next) => {
  const userId = req.user.id;
  const { start_date, end_date, type = 'expense' } = req.query;

  let dateFilter = '';
  const params = [userId, type];
  let paramIndex = 3;

  if (start_date && end_date) {
    dateFilter = ` AND t.date >= $${paramIndex++} AND t.date <= $${paramIndex++}`;
    params.push(start_date, end_date);
  }

  const result = await db.query(
    `SELECT 
      c.id,
      c.name,
      c.icon,
      c.color,
      COALESCE(SUM(t.amount), 0) as total,
      COUNT(t.id) as transaction_count
    FROM categories c
    LEFT JOIN transactions t ON c.id = t.category_id AND t.type = $2${dateFilter}
    WHERE c.user_id = $1 AND c.type = $2
    GROUP BY c.id, c.name, c.icon, c.color
    ORDER BY total DESC`,
    params
  );

  const total = result.rows.reduce((sum, row) => sum + parseFloat(row.total), 0);

  const categories = result.rows.map((row) => ({
    ...row,
    total: parseFloat(row.total),
    percentage: total > 0 ? Math.round((parseFloat(row.total) / total) * 100) : 0,
  }));

  res.status(200).json({
    status: 'success',
    data: {
      categories,
      total,
    },
  });
});

export const getByMonth = catchAsync(async (req, res, next) => {
  const userId = req.user.id;
  const { year = new Date().getFullYear() } = req.query;

  const result = await db.query(
    `SELECT 
      EXTRACT(MONTH FROM date) as month,
      type,
      COALESCE(SUM(amount), 0) as total
    FROM transactions
    WHERE user_id = $1 AND EXTRACT(YEAR FROM date) = $2
    GROUP BY EXTRACT(MONTH FROM date), type
    ORDER BY month`,
    [userId, year]
  );

  // Format data for chart
  const months = [];
  for (let i = 1; i <= 12; i++) {
    const incomeRow = result.rows.find((r) => parseInt(r.month) === i && r.type === 'income');
    const expenseRow = result.rows.find((r) => parseInt(r.month) === i && r.type === 'expense');

    months.push({
      month: i,
      monthName: new Date(year, i - 1).toLocaleString('default', { month: 'short' }),
      income: incomeRow ? parseFloat(incomeRow.total) : 0,
      expense: expenseRow ? parseFloat(expenseRow.total) : 0,
    });
  }

  res.status(200).json({
    status: 'success',
    data: {
      year: parseInt(year),
      months,
    },
  });
});

export const getTrends = catchAsync(async (req, res, next) => {
  const userId = req.user.id;
  const { months = 6 } = req.query;

  const monthsInt = parseInt(months) || 6;
  const result = await db.query(
    `SELECT 
      DATE_TRUNC('month', date) as month,
      type,
      COALESCE(SUM(amount), 0) as total
    FROM transactions
    WHERE user_id = $1 AND date >= DATE_TRUNC('month', CURRENT_DATE) - INTERVAL '1 month' * $2
    GROUP BY DATE_TRUNC('month', date), type
    ORDER BY month`,
    [userId, monthsInt]
  );

  // Group by month
  const trendsMap = new Map();

  result.rows.forEach((row) => {
    const monthKey = new Date(row.month).toISOString().slice(0, 7);
    if (!trendsMap.has(monthKey)) {
      trendsMap.set(monthKey, { month: monthKey, income: 0, expense: 0 });
    }
    trendsMap.get(monthKey)[row.type] = parseFloat(row.total);
  });

  const trends = Array.from(trendsMap.values()).map((t) => ({
    ...t,
    net: t.income - t.expense,
  }));

  // Get top spending categories
  const topCategoriesResult = await db.query(
    `SELECT 
      c.name,
      c.icon,
      c.color,
      COALESCE(SUM(t.amount), 0) as total
    FROM transactions t
    JOIN categories c ON t.category_id = c.id
    WHERE t.user_id = $1 AND t.type = 'expense' 
    AND t.date >= DATE_TRUNC('month', CURRENT_DATE) - INTERVAL '1 month' * $2
    GROUP BY c.id, c.name, c.icon, c.color
    ORDER BY total DESC
    LIMIT 5`,
    [userId, monthsInt]
  );

  res.status(200).json({
    status: 'success',
    data: {
      trends,
      topCategories: topCategoriesResult.rows.map((r) => ({ ...r, total: parseFloat(r.total) })),
    },
  });
});

export const exportReport = catchAsync(async (req, res, next) => {
  const userId = req.user.id;
  const { format = 'csv', start_date, end_date } = req.query;

  let dateFilter = '';
  const params = [userId];
  let paramIndex = 2;

  if (start_date && end_date) {
    dateFilter = ` AND t.date >= $${paramIndex++} AND t.date <= $${paramIndex++}`;
    params.push(start_date, end_date);
  }

  const result = await db.query(
    `SELECT 
      t.date,
      t.type,
      t.amount,
      t.description,
      c.name as category,
      a.name as account
    FROM transactions t
    LEFT JOIN categories c ON t.category_id = c.id
    LEFT JOIN accounts a ON t.account_id = a.id
    WHERE t.user_id = $1${dateFilter}
    ORDER BY t.date DESC`,
    params
  );

  if (format === 'csv') {
    const csvStringifier = createObjectCsvStringifier({
      header: [
        { id: 'date', title: 'Date' },
        { id: 'type', title: 'Type' },
        { id: 'amount', title: 'Amount' },
        { id: 'description', title: 'Description' },
        { id: 'category', title: 'Category' },
        { id: 'account', title: 'Account' },
      ],
    });

    const csvData = csvStringifier.getHeaderString() + csvStringifier.stringifyRecords(result.rows);

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=transactions_report.csv');
    return res.send(csvData);
  }

  if (format === 'pdf') {
    const doc = new PDFDocument();

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=transactions_report.pdf');

    doc.pipe(res);

    doc.fontSize(20).text('Expense Tracker Report', { align: 'center' });
    doc.moveDown();
    doc.fontSize(12).text(`Generated: ${new Date().toLocaleDateString()}`);
    doc.moveDown();

    // Summary
    const totalIncome = result.rows.filter((r) => r.type === 'income').reduce((sum, r) => sum + parseFloat(r.amount), 0);
    const totalExpense = result.rows.filter((r) => r.type === 'expense').reduce((sum, r) => sum + parseFloat(r.amount), 0);

    doc.fontSize(14).text('Summary', { underline: true });
    doc.fontSize(12).text(`Total Income: $${totalIncome.toFixed(2)}`);
    doc.text(`Total Expenses: $${totalExpense.toFixed(2)}`);
    doc.text(`Net: $${(totalIncome - totalExpense).toFixed(2)}`);
    doc.moveDown();

    // Transactions table
    doc.fontSize(14).text('Transactions', { underline: true });
    doc.moveDown();

    result.rows.slice(0, 50).forEach((row) => {
      doc.fontSize(10).text(
        `${new Date(row.date).toLocaleDateString()} | ${row.type.toUpperCase()} | $${parseFloat(row.amount).toFixed(2)} | ${row.category || 'N/A'} | ${row.description || 'N/A'}`
      );
    });

    if (result.rows.length > 50) {
      doc.moveDown();
      doc.text(`... and ${result.rows.length - 50} more transactions`);
    }

    doc.end();
    return;
  }

  res.status(200).json({
    status: 'success',
    data: { transactions: result.rows },
  });
});
