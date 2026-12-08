import db from '../db/index.js';
import catchAsync from '../utils/catchAsync.js';

export const getDashboard = catchAsync(async (req, res, next) => {
  const userId = req.user.id;
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

  // Get account balances and net worth
  const accountsResult = await db.query(
    'SELECT id, name, type, balance, currency FROM accounts WHERE user_id = $1 AND is_active = true ORDER BY balance DESC',
    [userId]
  );

  const accounts = accountsResult.rows;
  const netWorth = accounts.reduce((sum, acc) => sum + parseFloat(acc.balance), 0);

  // Get this month's income and expenses
  const monthlyStatsResult = await db.query(
    `SELECT type, COALESCE(SUM(amount), 0) as total
     FROM transactions
     WHERE user_id = $1 AND date >= $2 AND date <= $3
     GROUP BY type`,
    [userId, startOfMonth, endOfMonth]
  );

  const monthlyStats = {
    income: 0,
    expense: 0,
  };

  monthlyStatsResult.rows.forEach((row) => {
    if (row.type === 'income') monthlyStats.income = parseFloat(row.total);
    if (row.type === 'expense') monthlyStats.expense = parseFloat(row.total);
  });

  // Get recent transactions
  const recentTransactionsResult = await db.query(
    `SELECT 
      t.id, t.type, t.amount, t.description, t.date,
      c.name as category_name, c.icon as category_icon, c.color as category_color,
      a.name as account_name
    FROM transactions t
    LEFT JOIN categories c ON t.category_id = c.id
    LEFT JOIN accounts a ON t.account_id = a.id
    WHERE t.user_id = $1
    ORDER BY t.date DESC, t.created_at DESC
    LIMIT 5`,
    [userId]
  );

  // Get budget status for this month
  const budgetsResult = await db.query(
    `SELECT 
      b.id, b.amount, b.spent,
      c.name as category_name, c.icon as category_icon, c.color as category_color
    FROM budgets b
    JOIN categories c ON b.category_id = c.id
    WHERE b.user_id = $1 AND b.start_date <= $2 AND b.end_date >= $3`,
    [userId, endOfMonth, startOfMonth]
  );

  const budgetStatus = [];
  for (const budget of budgetsResult.rows) {
    const spentResult = await db.query(
      `SELECT COALESCE(SUM(amount), 0) as spent
       FROM transactions t
       JOIN categories c ON t.category_id = c.id
       WHERE t.user_id = $1 AND c.name = $2 AND t.type = 'expense'
       AND t.date >= $3 AND t.date <= $4`,
      [userId, budget.category_name, startOfMonth, endOfMonth]
    );

    const spent = parseFloat(spentResult.rows[0].spent);
    const amount = parseFloat(budget.amount);
    const percentage = Math.round((spent / amount) * 100);

    budgetStatus.push({
      ...budget,
      spent,
      remaining: amount - spent,
      percentage,
      status: percentage >= 100 ? 'exceeded' : percentage >= 90 ? 'warning' : 'ok',
    });
  }

  // Get upcoming recurring transactions (bills)
  const upcomingBillsResult = await db.query(
    `SELECT id, type, amount, description, date, recurring_frequency
     FROM transactions
     WHERE user_id = $1 AND is_recurring = true AND type = 'expense'
     ORDER BY date ASC
     LIMIT 5`,
    [userId]
  );

  // Get savings goals progress
  const goalsResult = await db.query(
    `SELECT id, title as name, target_amount, current_amount, deadline, icon, color
     FROM savings_goals
     WHERE user_id = $1 AND status = 'active'
     ORDER BY deadline ASC NULLS LAST
     LIMIT 5`,
    [userId]
  );

  const goals = goalsResult.rows.map((goal) => ({
    ...goal,
    progress: Math.min(100, Math.round((parseFloat(goal.current_amount) / parseFloat(goal.target_amount)) * 100)),
    remaining: parseFloat(goal.target_amount) - parseFloat(goal.current_amount),
  }));

  // Get spending by category this month (top 5)
  const categorySpendingResult = await db.query(
    `SELECT 
      c.name, c.icon, c.color,
      COALESCE(SUM(t.amount), 0) as total
    FROM transactions t
    JOIN categories c ON t.category_id = c.id
    WHERE t.user_id = $1 AND t.type = 'expense' AND t.date >= $2 AND t.date <= $3
    GROUP BY c.id, c.name, c.icon, c.color
    ORDER BY total DESC
    LIMIT 5`,
    [userId, startOfMonth, endOfMonth]
  );

  // Get monthly trends for the last 6 months
  const sixMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 5, 1);
  const trendsResult = await db.query(
    `SELECT 
       to_char(date, 'Mon') as month,
       to_char(date, 'YYYY-MM') as sort_key,
       type,
       COALESCE(SUM(amount), 0) as total
     FROM transactions
     WHERE user_id = $1 AND date >= $2
     GROUP BY 1, 2, type
     ORDER BY sort_key ASC`,
    [userId, sixMonthsAgo]
  );

  // Transform trends data
  const monthlyTrendsMap = new Map();
  // Initialize last 6 months to ensure continuity
  for (let i = 0; i < 6; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() - 5 + i, 1);
    const monthKey = d.toLocaleString('default', { month: 'short' });
    monthlyTrendsMap.set(monthKey, { name: monthKey, Income: 0, Expenses: 0 });
  }

  trendsResult.rows.forEach(row => {
    if (monthlyTrendsMap.has(row.month)) {
      const entry = monthlyTrendsMap.get(row.month);
      if (row.type === 'income') entry.Income = parseFloat(row.total);
      if (row.type === 'expense') entry.Expenses = parseFloat(row.total);
    }
  });

  const monthlyTrends = Array.from(monthlyTrendsMap.values());

  res.status(200).json({
    status: 'success',
    data: {
      overview: {
        netWorth,
        monthlyIncome: monthlyStats.income,
        monthlyExpense: monthlyStats.expense,
        monthlyBalance: monthlyStats.income - monthlyStats.expense,
      },
      accounts,
      recentTransactions: recentTransactionsResult.rows,
      budgetStatus,
      upcomingBills: upcomingBillsResult.rows,
      savingsProgress: goals,
      topSpendingCategories: categorySpendingResult.rows.map((r) => ({ ...r, total: parseFloat(r.total) })),
      monthlyTrends, // Add to response
    },
  });
});
