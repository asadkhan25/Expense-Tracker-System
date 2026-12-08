import express from 'express';
import * as taxController from '../controllers/tax_Controller.js';
import { protect } from '../middleware/auth.js';
import { idParamValidator, taxCategoryValidator } from '../middleware/validators.js';
import validate from '../middleware/validate.js';

const router = express.Router();

router.use(protect);

router.get('/summary', taxController.getTaxSummary);
router.get('/calculate', taxController.calculateEstimatedTax);

router
  .route('/categories')
  .get(taxController.getAllTaxCategories)
  .post(taxCategoryValidator, validate, taxController.createTaxCategory);

router
  .route('/categories/:id')
  .put(idParamValidator, taxCategoryValidator, validate, taxController.updateTaxCategory)
  .delete(idParamValidator, validate, taxController.deleteTaxCategory);

export default router;
