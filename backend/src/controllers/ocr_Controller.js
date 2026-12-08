import upload from '../middleware/upload.js';
import * as ocrService from '../services/ocrService.js';
import AppError from '../utils/AppError.js';
import catchAsync from '../utils/catchAsync.js';
import path from 'path';
import config from '../config/index.js';
import db from '../db/index.js';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Process receipt OCR
export const processReceipt = catchAsync(async (req, res, next) => {
  if (!req.file) {
    return next(new AppError('No receipt image provided', 400));
  }

  const imagePath = req.file.path || path.join(__dirname, '..', '..', config.upload.dir, req.file.filename);

  try {
    // Extract data from receipt
    const extractedData = await ocrService.extractReceiptData(imagePath);

    res.status(200).json({
      status: 'success',
      data: {
        receipt_data: extractedData,
        image_url: `/uploads/${req.file.filename}`,
      },
    });
  } catch (error) {
    return next(new AppError('Failed to process receipt: ' + error.message, 500));
  }
});

// Process receipt and create transaction
export const processReceiptAndCreateTransaction = catchAsync(async (req, res, next) => {
  const userId = req.user.id;

  if (!req.file) {
    return next(new AppError('No receipt image provided', 400));
  }

  const {
    account_id,
    category_id,
    date,
    description,
  } = req.body;

  const imagePath = req.file.path || path.join(__dirname, '..', '..', config.upload.dir, req.file.filename);

  try {
    // Extract data from receipt
    const extractedData = await ocrService.extractReceiptData(imagePath);

    // Use extracted data or provided data
    const transactionData = {
      account_id: account_id || null,
      category_id: category_id || null,
      type: 'expense',
      amount: extractedData.total || req.body.amount,
      description: description || extractedData.merchant || 'Receipt transaction',
      date: date || extractedData.date || new Date().toISOString().split('T')[0],
      receipt_url: `/uploads/${req.file.filename}`,
    };

    // Create transaction (you'll need to import transactionController or handle it here)
    const client = await db.getClient();

    try {
      await client.query('BEGIN');

      // Verify account belongs to user
      if (transactionData.account_id) {
        const accountCheck = await db.query(
          'SELECT id FROM accounts WHERE id = $1 AND user_id = $2',
          [transactionData.account_id, userId]
        );
        if (accountCheck.rows.length === 0) {
          throw new AppError('Account not found', 404);
        }
      }

      // Create transaction
      const result = await client.query(
        `INSERT INTO transactions (user_id, account_id, category_id, type, amount, description, date, receipt_url)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
        [
          userId,
          transactionData.account_id,
          transactionData.category_id,
          transactionData.type,
          transactionData.amount,
          transactionData.description,
          transactionData.date,
          transactionData.receipt_url,
        ]
      );

      // Update account balance
      if (transactionData.account_id) {
        await client.query(
          'UPDATE accounts SET balance = balance - $1 WHERE id = $2',
          [transactionData.amount, transactionData.account_id]
        );
      }

      await client.query('COMMIT');

      res.status(201).json({
        status: 'success',
        message: 'Transaction created from receipt',
        data: {
          transaction: result.rows[0],
          extracted_data: extractedData,
        },
      });
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  } catch (error) {
    return next(new AppError('Failed to process receipt: ' + error.message, 500));
  }
});
