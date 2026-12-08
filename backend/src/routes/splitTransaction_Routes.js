import express from 'express';
import * as splitTransactionController from '../controllers/splitTransaction_Controller.js';
import { protect } from '../middleware/auth.js';
import { idParamValidator, splitTransactionValidator } from '../middleware/validators.js';
import validate from '../middleware/validate.js';

const router = express.Router();

router.use(protect);

router.get('/', splitTransactionController.getAllSplitTransactions);

router
  .route('/:transactionId')
  .get(idParamValidator, validate, splitTransactionController.getSplitTransaction)
  .post(idParamValidator, splitTransactionValidator, validate, splitTransactionController.createSplitTransaction)
  .delete(idParamValidator, validate, splitTransactionController.deleteSplitTransaction);

router.post(
  '/:transactionId/participants/:participantId/paid',
  idParamValidator,
  validate,
  splitTransactionController.markParticipantPaid
);

export default router;
