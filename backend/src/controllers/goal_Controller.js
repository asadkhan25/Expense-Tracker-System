import db from '../db/index.js';
import AppError from '../utils/AppError.js';
import catchAsync from '../utils/catchAsync.js';

export const getAllGoals = catchAsync(async (req, res, next) => {
  const userId = req.user.id;
  const { status } = req.query;

  let query = 'SELECT * FROM savings_goals WHERE user_id = $1';
  const params = [userId];

  if (status) {
    query += ' AND status = $2';
    params.push(status);
  }

  query += ' ORDER BY created_at DESC';

  const result = await db.query(query, params);

  // Calculate progress for each goal
  const goals = result.rows.map((goal) => ({
    ...goal,
    progress: Math.min(100, Math.round((parseFloat(goal.current_amount || 0) / parseFloat(goal.target_amount)) * 100)),
    remaining: parseFloat(goal.target_amount) - parseFloat(goal.current_amount || 0),
  }));

  res.status(200).json({
    status: 'success',
    results: goals.length,
    data: { goals },
  });
});

export const getGoal = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const userId = req.user.id;

  const result = await db.query(
    'SELECT * FROM savings_goals WHERE id = $1 AND user_id = $2',
    [id, userId]
  );

  if (result.rows.length === 0) {
    return next(new AppError('Goal not found', 404));
  }

  const goal = result.rows[0];

  // Get contributions history
  const contributionsResult = await db.query(
    'SELECT * FROM goal_contributions WHERE goal_id = $1 ORDER BY date DESC',
    [id]
  );

  goal.progress = Math.min(100, Math.round((parseFloat(goal.current_amount || 0) / parseFloat(goal.target_amount)) * 100));
  goal.remaining = parseFloat(goal.target_amount) - parseFloat(goal.current_amount || 0);
  goal.contributions = contributionsResult.rows;

  res.status(200).json({
    status: 'success',
    data: { goal },
  });
});

export const createGoal = catchAsync(async (req, res, next) => {
  const userId = req.user.id;
  const { title, target_amount, deadline, icon, color } = req.body;

  const result = await db.query(
    `INSERT INTO savings_goals (user_id, title, target_amount, deadline, icon, color)
     VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
    [userId, title, target_amount, deadline, icon, color]
  );

  const goal = result.rows[0];
  goal.progress = 0;
  goal.remaining = parseFloat(goal.target_amount);

  res.status(201).json({
    status: 'success',
    data: { goal },
  });
});

export const updateGoal = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const userId = req.user.id;
  const { title, target_amount, deadline, status, icon, color } = req.body;

  const existingResult = await db.query(
    'SELECT id FROM savings_goals WHERE id = $1 AND user_id = $2',
    [id, userId]
  );

  if (existingResult.rows.length === 0) {
    return next(new AppError('Goal not found', 404));
  }

  const result = await db.query(
    `UPDATE savings_goals SET
      title = COALESCE($1, title),
      target_amount = COALESCE($2, target_amount),
      deadline = COALESCE($3, deadline),
      status = COALESCE($4, status),
      icon = COALESCE($5, icon),
      color = COALESCE($6, color)
    WHERE id = $7 AND user_id = $8
    RETURNING *`,
    [title, target_amount, deadline, status, icon, color, id, userId]
  );

  const goal = result.rows[0];
  goal.progress = Math.min(100, Math.round((parseFloat(goal.current_amount || 0) / parseFloat(goal.target_amount)) * 100));
  goal.remaining = parseFloat(goal.target_amount) - parseFloat(goal.current_amount || 0);

  res.status(200).json({
    status: 'success',
    data: { goal },
  });
});

export const deleteGoal = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const userId = req.user.id;

  const existingResult = await db.query(
    'SELECT id FROM savings_goals WHERE id = $1 AND user_id = $2',
    [id, userId]
  );

  if (existingResult.rows.length === 0) {
    return next(new AppError('Goal not found', 404));
  }

  await db.query('DELETE FROM goal_contributions WHERE goal_id = $1', [id]);
  await db.query('DELETE FROM savings_goals WHERE id = $1', [id]);

  res.status(204).json({
    status: 'success',
    data: null,
  });
});

export const contributeToGoal = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const userId = req.user.id;
  const { amount } = req.body;

  const existingResult = await db.query(
    'SELECT * FROM savings_goals WHERE id = $1 AND user_id = $2',
    [id, userId]
  );

  if (existingResult.rows.length === 0) {
    return next(new AppError('Goal not found', 404));
  }

  const goal = existingResult.rows[0];

  if (goal.status && goal.status !== 'active') {
    return next(new AppError('Cannot contribute to a non-active goal', 400));
  }

  const client = await db.getClient();

  try {
    await client.query('BEGIN');

    // Add contribution
    await client.query(
      'INSERT INTO goal_contributions (goal_id, amount, date) VALUES ($1, $2, CURRENT_DATE)',
      [id, amount]
    );

    // Update goal current amount
    const newCurrentAmount = parseFloat(goal.current_amount || 0) + parseFloat(amount);
    const newStatus = newCurrentAmount >= parseFloat(goal.target_amount) ? 'completed' : 'active';

    const updateResult = await client.query(
      `UPDATE savings_goals SET 
        current_amount = $1, 
        status = $2
      WHERE id = $3 RETURNING *`,
      [newCurrentAmount, newStatus, id]
    );

    await client.query('COMMIT');

    const updatedGoal = updateResult.rows[0];
    updatedGoal.progress = Math.min(100, Math.round((parseFloat(updatedGoal.current_amount || 0) / parseFloat(updatedGoal.target_amount)) * 100));
    updatedGoal.remaining = parseFloat(updatedGoal.target_amount) - parseFloat(updatedGoal.current_amount || 0);

    res.status(200).json({
      status: 'success',
      message: newStatus === 'completed' ? 'Congratulations! Goal completed!' : 'Contribution added successfully',
      data: { goal: updatedGoal },
    });
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
});
