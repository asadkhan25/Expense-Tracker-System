import db from '../db/index.js';
import AppError from '../utils/AppError.js';
import catchAsync from '../utils/catchAsync.js';

// Generate financial insights
export const generateInsights = catchAsync(async (req, res, next) => {
  const userId = req.user.id;
  const insights = [];

  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);

  // 1. Spending pattern analysis
  const currentMonthSpending = await db.query(
    `SELECT COALESCE(SUM(amount), 0) as total
     FROM transactions
     WHERE user_id = $1 AND type = 'expense' AND date >= $2 AND date <= $3`,
    [userId, startOfMonth, endOfMonth]
  );

  const lastMonthSpending = await db.query(
    `SELECT COALESCE(SUM(amount), 0) as total
     FROM transactions
     WHERE user_id = $1 AND type = 'expense' AND date >= $2 AND date <= $3`,
    [userId, lastMonth, lastMonthEnd]
  );

  const currentTotal = parseFloat(currentMonthSpending.rows[0].total);
  const lastTotal = parseFloat(lastMonthSpending.rows[0].total);

  if (lastTotal > 0) {
    const changePercent = ((currentTotal - lastTotal) / lastTotal) * 100;
    if (Math.abs(changePercent) > 10) {
      insights.push({
        type: 'spending_pattern',
        title: 'Spending Change Detected',
        message: `Your spending this month is ${changePercent > 0 ? 'up' : 'down'} ${Math.abs(changePercent).toFixed(1)}% compared to last month.`,
        priority: changePercent > 20 ? 'high' : 'medium',
        category: 'spending',
      });
    }
  }

  // 2. Budget alerts
  const budgets = await db.query(
    `SELECT 
      b.*,
      c.name as category_name,
      COALESCE(SUM(t.amount), 0) as spent
    FROM budgets b
    JOIN categories c ON b.category_id = c.id
    LEFT JOIN transactions t ON t.category_id = b.category_id 
      AND t.type = 'expense' 
      AND t.date >= b.start_date 
      AND t.date <= b.end_date
    WHERE b.user_id = $1
      AND b.start_date <= $2
      AND b.end_date >= $3
    GROUP BY b.id, c.name
    HAVING COALESCE(SUM(t.amount), 0) > 0`,
    [userId, endOfMonth, startOfMonth]
  );

  for (const budget of budgets.rows) {
    const percentage = (parseFloat(budget.spent) / parseFloat(budget.amount)) * 100;
    if (percentage >= 90) {
      insights.push({
        type: 'budget_alert',
        title: 'Budget Warning',
        message: `You've used ${percentage.toFixed(0)}% of your ${budget.category_name} budget.`,
        priority: percentage >= 100 ? 'high' : 'medium',
        category: budget.category_name,
        action_url: `/budgets/${budget.id}`,
      });
    }
  }

  // 3. Savings rate analysis
  const monthlyIncome = await db.query(
    `SELECT COALESCE(SUM(amount), 0) as total
     FROM transactions
     WHERE user_id = $1 AND type = 'income' AND date >= $2 AND date <= $3`,
    [userId, startOfMonth, endOfMonth]
  );

  const income = parseFloat(monthlyIncome.rows[0].total);
  if (income > 0) {
    const savingsRate = ((income - currentTotal) / income) * 100;
    if (savingsRate < 20) {
      insights.push({
        type: 'savings_tip',
        title: 'Low Savings Rate',
        message: `Your savings rate is ${savingsRate.toFixed(1)}%. Consider aiming for at least 20% to build wealth.`,
        priority: 'medium',
        category: 'savings',
      });
    } else if (savingsRate >= 30) {
      insights.push({
        type: 'savings_tip',
        title: 'Great Savings Rate!',
        message: `Excellent! You're saving ${savingsRate.toFixed(1)}% of your income. Keep it up!`,
        priority: 'low',
        category: 'savings',
      });
    }
  }

  // 4. Goal progress
  const goals = await db.query(
    `SELECT * FROM savings_goals
     WHERE user_id = $1 AND status = 'active'`,
    [userId]
  );

  for (const goal of goals.rows) {
    const progress = (parseFloat(goal.current_amount) / parseFloat(goal.target_amount)) * 100;
    if (goal.deadline) {
      const daysRemaining = Math.ceil((new Date(goal.deadline) - now) / (1000 * 60 * 60 * 24));
      const requiredDaily = (parseFloat(goal.target_amount) - parseFloat(goal.current_amount)) / Math.max(daysRemaining, 1);

      if (daysRemaining > 0 && daysRemaining < 30) {
        insights.push({
          type: 'goal_progress',
          title: 'Goal Deadline Approaching',
          message: `Your goal "${goal.title}" deadline is in ${daysRemaining} days. You need to save $${requiredDaily.toFixed(2)} per day.`,
          priority: 'high',
          category: goal.title,
          action_url: `/goals/${goal.id}`,
        });
      }
    }
  }

  // 5. Top spending category
  const topCategory = await db.query(
    `SELECT 
      c.name,
      COALESCE(SUM(t.amount), 0) as total
    FROM transactions t
    JOIN categories c ON t.category_id = c.id
    WHERE t.user_id = $1 
      AND t.type = 'expense'
      AND t.date >= $2 AND t.date <= $3
    GROUP BY c.id, c.name
    ORDER BY total DESC
    LIMIT 1`,
    [userId, startOfMonth, endOfMonth]
  );

  if (topCategory.rows.length > 0 && currentTotal > 0) {
    const categoryPercent = (parseFloat(topCategory.rows[0].total) / currentTotal) * 100;
    if (categoryPercent > 40) {
      insights.push({
        type: 'spending_pattern',
        title: 'High Category Spending',
        message: `${topCategory.rows[0].name} accounts for ${categoryPercent.toFixed(0)}% of your monthly spending. Consider reviewing this category.`,
        priority: 'medium',
        category: topCategory.rows[0].name,
      });
    }
  }

  // Save insights to database
  for (const insight of insights) {
    await db.query(
      `INSERT INTO financial_insights (user_id, insight_type, title, message, category, priority, action_url)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       ON CONFLICT DO NOTHING`,
      [
        userId,
        insight.type,
        insight.title,
        insight.message,
        insight.category || null,
        insight.priority,
        insight.action_url || null,
      ]
    );
  }

  res.status(200).json({
    status: 'success',
    results: insights.length,
    data: { insights },
  });
});

// Get all insights
export const getAllInsights = catchAsync(async (req, res, next) => {
  const userId = req.user.id;
  const { unread_only = false, insight_type, priority } = req.query;

  let query = `
    SELECT * FROM financial_insights
    WHERE user_id = $1
  `;
  const params = [userId];
  let paramIndex = 2;

  if (unread_only === 'true') {
    query += ` AND is_read = false`;
  }

  if (insight_type) {
    query += ` AND insight_type = $${paramIndex++}`;
    params.push(insight_type);
  }

  if (priority) {
    query += ` AND priority = $${paramIndex++}`;
    params.push(priority);
  }

  query += ' ORDER BY created_at DESC, priority DESC';

  const result = await db.query(query, params);

  res.status(200).json({
    status: 'success',
    results: result.rows.length,
    data: { insights: result.rows },
  });
});

// Mark insight as read
export const markInsightRead = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const userId = req.user.id;

  const result = await db.query(
    'UPDATE financial_insights SET is_read = true WHERE id = $1 AND user_id = $2 RETURNING *',
    [id, userId]
  );

  if (result.rows.length === 0) {
    return next(new AppError('Insight not found', 404));
  }

  res.status(200).json({
    status: 'success',
    data: { insight: result.rows[0] },
  });
});

// Delete insight
export const deleteInsight = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const userId = req.user.id;

  const existingResult = await db.query(
    'SELECT id FROM financial_insights WHERE id = $1 AND user_id = $2',
    [id, userId]
  );

  if (existingResult.rows.length === 0) {
    return next(new AppError('Insight not found', 404));
  }

  await db.query('DELETE FROM financial_insights WHERE id = $1', [id]);

  res.status(204).json({
    status: 'success',
    data: null,
  });
});
