import express from 'express';
import * as subscriptionController from '../controllers/subscription_Controller.js';
import { protect } from '../middleware/auth.js';
import { idParamValidator, subscriptionValidator } from '../middleware/validators.js';
import validate from '../middleware/validate.js';

const router = express.Router();

router.use(protect);

router.get('/upcoming', subscriptionController.getUpcomingSubscriptions);

router
  .route('/')
  .get(subscriptionController.getAllSubscriptions)
  .post(subscriptionValidator, validate, subscriptionController.createSubscription);

router
  .route('/:id')
  .get(idParamValidator, validate, subscriptionController.getSubscription)
  .put(idParamValidator, subscriptionValidator, validate, subscriptionController.updateSubscription)
  .delete(idParamValidator, validate, subscriptionController.deleteSubscription);

router.post('/:id/process-billing', idParamValidator, validate, subscriptionController.processBilling);

export default router;
