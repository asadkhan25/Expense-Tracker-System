import express from 'express';
import * as insightController from '../controllers/insight_Controller.js';
import { protect } from '../middleware/auth.js';
import { idParamValidator } from '../middleware/validators.js';
import validate from '../middleware/validate.js';

const router = express.Router();

router.use(protect);

router.post('/generate', insightController.generateInsights);

router
  .route('/')
  .get(insightController.getAllInsights);

router
  .route('/:id')
  .put(idParamValidator, validate, insightController.markInsightRead)
  .delete(idParamValidator, validate, insightController.deleteInsight);

export default router;
