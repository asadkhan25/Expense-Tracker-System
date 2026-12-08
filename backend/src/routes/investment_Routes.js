import express from 'express';
import * as investmentController from '../controllers/investment_Controller.js';
import { protect } from '../middleware/auth.js';
import { idParamValidator, investmentValidator } from '../middleware/validators.js';
import validate from '../middleware/validate.js';

const router = express.Router();

router.use(protect);

router.post('/update-prices', investmentController.updatePrices);

router
  .route('/')
  .get(investmentController.getAllInvestments)
  .post(investmentValidator, validate, investmentController.createInvestment);

router
  .route('/:id')
  .get(idParamValidator, validate, investmentController.getInvestment)
  .put(idParamValidator, investmentValidator, validate, investmentController.updateInvestment)
  .delete(idParamValidator, validate, investmentController.deleteInvestment);

export default router;
