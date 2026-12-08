import db from '../db/index.js';
import AppError from '../utils/AppError.js';
import catchAsync from '../utils/catchAsync.js';

// Get all split transactions
export const getAllSplitTransactions = catchAsync(async (req, res, next) => {
  const userId = req.user.id;

  const result = await db.query(
    `SELECT 
      t.id as transaction_id,
      t.description,
      t.amount as total_amount,
      t.date,
      COUNT(st.id) as participant_count,
      SUM(st.amount) as split_total,
      SUM(CASE WHEN st.is_paid THEN st.amount ELSE 0 END) as paid_total
    FROM transactions t
    JOIN split_transactions st ON t.id = st.transaction_id
    WHERE t.user_id = $1
    GROUP BY t.id, t.description, t.amount, t.date
    ORDER BY t.date DESC`,
    [userId]
  );

  res.status(200).json({
    status: 'success',
    results: result.rows.length,
    data: { splitTransactions: result.rows },
  });
});

// Get split details for a transaction
export const getSplitTransaction = catchAsync(async (req, res, next) => {
  const { transactionId } = req.params;
  const userId = req.user.id;

  // Verify transaction belongs to user
  const transactionCheck = await db.query(
    'SELECT id, amount FROM transactions WHERE id = $1 AND user_id = $2',
    [transactionId, userId]
  );

  if (transactionCheck.rows.length === 0) {
    return next(new AppError('Transaction not found', 404));
  }

  const transaction = transactionCheck.rows[0];
  const participants = await db.query(
    'SELECT * FROM split_transactions WHERE transaction_id = $1 ORDER BY created_at ASC',
    [transactionId]
  );

  const totalSplit = participants.rows.reduce((sum, p) => sum + parseFloat(p.amount), 0);
  const paidTotal = participants.rows.filter(p => p.is_paid).reduce((sum, p) => sum + parseFloat(p.amount), 0);

  res.status(200).json({
    status: 'success',
    data: {
      transaction: {
        id: transaction.id,
        total_amount: transaction.amount,
        split_total: totalSplit,
        paid_total: paidTotal,
        remaining: parseFloat(transaction.amount) - totalSplit,
      },
      participants: participants.rows,
    },
  });
});

// Create split transaction
export const createSplitTransaction = catchAsync(async (req, res, next) => {
  const { transactionId } = req.params;
  const userId = req.user.id;
  const { participants } = req.body; // Array of {name, email?, amount}

  // Verify transaction belongs to user
  const transactionCheck = await db.query(
    'SELECT id, amount FROM transactions WHERE id = $1 AND user_id = $2',
    [transactionId, userId]
  );

  if (transactionCheck.rows.length === 0) {
    return next(new AppError('Transaction not found', 404));
  }

  const transaction = transactionCheck.rows[0];
  const totalAmount = parseFloat(transaction.amount);

  // Validate participants
  if (!Array.isArray(participants) || participants.length === 0) {
    return next(new AppError('At least one participant is required', 400));
  }

  const totalSplit = participants.reduce((sum, p) => sum + parseFloat(p.amount || 0), 0);

  if (Math.abs(totalSplit - totalAmount) > 0.01) {
    return next(new AppError(`Split amounts (${totalSplit}) must equal transaction amount (${totalAmount})`, 400));
  }

  const client = await db.getClient();

  try {
    await client.query('BEGIN');

    // Delete existing splits
    await client.query('DELETE FROM split_transactions WHERE transaction_id = $1', [transactionId]);

    // Insert new splits
    for (const participant of participants) {
      await client.query(
        `INSERT INTO split_transactions (transaction_id, participant_name, participant_email, amount)
         VALUES ($1, $2, $3, $4)`,
        [transactionId, participant.name, participant.email || null, participant.amount]
      );
    }

    await client.query('COMMIT');

    // Get updated splits
    const result = await db.query(
      'SELECT * FROM split_transactions WHERE transaction_id = $1 ORDER BY created_at ASC',
      [transactionId]
    );

    res.status(201).json({
      status: 'success',
      data: { participants: result.rows },
    });
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
});

// Mark participant as paid
export const markParticipantPaid = catchAsync(async (req, res, next) => {
  const { transactionId, participantId } = req.params;
  const userId = req.user.id;

  // Verify transaction belongs to user
  const transactionCheck = await db.query(
    'SELECT id FROM transactions WHERE id = $1 AND user_id = $2',
    [transactionId, userId]
  );

  if (transactionCheck.rows.length === 0) {
    return next(new AppError('Transaction not found', 404));
  }

  // Verify participant belongs to transaction
  const participantCheck = await db.query(
    'SELECT id FROM split_transactions WHERE id = $1 AND transaction_id = $2',
    [participantId, transactionId]
  );

  if (participantCheck.rows.length === 0) {
    return next(new AppError('Participant not found', 404));
  }

  const result = await db.query(
    `UPDATE split_transactions 
     SET is_paid = true, paid_at = CURRENT_TIMESTAMP
     WHERE id = $1
     RETURNING *`,
    [participantId]
  );

  res.status(200).json({
    status: 'success',
    data: { participant: result.rows[0] },
  });
});

// Delete split transaction
export const deleteSplitTransaction = catchAsync(async (req, res, next) => {
  const { transactionId } = req.params;
  const userId = req.user.id;

  // Verify transaction belongs to user
  const transactionCheck = await db.query(
    'SELECT id FROM transactions WHERE id = $1 AND user_id = $2',
    [transactionId, userId]
  );

  if (transactionCheck.rows.length === 0) {
    return next(new AppError('Transaction not found', 404));
  }

  await db.query('DELETE FROM split_transactions WHERE transaction_id = $1', [transactionId]);

  res.status(204).json({
    status: 'success',
    data: null,
  });
});
