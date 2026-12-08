import express from 'express';
import * as budgetController from '../controllers/budget_Controller.js';
import { protect } from '../middleware/auth.js';
import { budgetValidator, idParamValidator } from '../middleware/validators.js';
import validate from '../middleware/validate.js';

const router = express.Router();

router.use(protect);

router.get('/status', budgetController.getBudgetStatus);

router
  .route('/')
  .get(budgetController.getAllBudgets)
  .post(budgetValidator, validate, budgetController.createBudget);

router
  .route('/:id')
  .get(idParamValidator, validate, budgetController.getBudget)
  .put(idParamValidator, budgetValidator, validate, budgetController.updateBudget)
  .delete(idParamValidator, validate, budgetController.deleteBudget);

export default router;
