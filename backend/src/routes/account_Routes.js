import express from 'express';
import * as accountController from '../controllers/account_Controller.js';
import { protect } from '../middleware/auth.js';
import { accountValidator, idParamValidator } from '../middleware/validators.js';
import validate from '../middleware/validate.js';

const router = express.Router();

router.use(protect);

router
  .route('/')
  .get(accountController.getAllAccounts)
  .post(accountValidator, validate, accountController.createAccount);

router.post('/transfer', accountController.transferBetweenAccounts);

router
  .route('/:id')
  .get(idParamValidator, validate, accountController.getAccount)
  .put(idParamValidator, accountValidator, validate, accountController.updateAccount)
  .delete(idParamValidator, validate, accountController.deleteAccount);

router.get('/:id/transactions', idParamValidator, validate, accountController.getAccountTransactions);

export default router;
