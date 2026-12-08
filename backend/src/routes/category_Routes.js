import express from 'express';
import * as categoryController from '../controllers/category_Controller.js';
import { protect } from '../middleware/auth.js';
import { categoryValidator, idParamValidator } from '../middleware/validators.js';
import validate from '../middleware/validate.js';

const router = express.Router();

router.use(protect);

router
  .route('/')
  .get(categoryController.getAllCategories)
  .post(categoryValidator, validate, categoryController.createCategory);

router
  .route('/:id')
  .get(idParamValidator, validate, categoryController.getCategory)
  .put(idParamValidator, categoryValidator, validate, categoryController.updateCategory)
  .delete(idParamValidator, validate, categoryController.deleteCategory);

export default router;
