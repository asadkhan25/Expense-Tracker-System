import express from 'express';
import * as transactionController from '../controllers/transaction_Controller.js';
import { protect } from '../middleware/auth.js';
import { transactionValidator, transactionQueryValidator, idParamValidator } from '../middleware/validators.js';
import validate from '../middleware/validate.js';
import upload from '../middleware/upload.js';

const router = express.Router();

router.use(protect);

router
  .route('/')
  .get(transactionQueryValidator, validate, transactionController.getAllTransactions)
  .post(upload.single('receipt'), transactionValidator, validate, transactionController.createTransaction);

router
  .route('/:id')
  .get(idParamValidator, validate, transactionController.getTransaction)
  .put(idParamValidator, transactionValidator, validate, transactionController.updateTransaction)
  .delete(idParamValidator, validate, transactionController.deleteTransaction);

export default router;
