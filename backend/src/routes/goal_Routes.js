import express from 'express';
import * as goalController from '../controllers/goal_Controller.js';
import { protect } from '../middleware/auth.js';
import { goalValidator, goalContributionValidator, idParamValidator } from '../middleware/validators.js';
import validate from '../middleware/validate.js';

const router = express.Router();

router.use(protect);

router
  .route('/')
  .get(goalController.getAllGoals)
  .post(goalValidator, validate, goalController.createGoal);

router
  .route('/:id')
  .get(idParamValidator, validate, goalController.getGoal)
  .put(idParamValidator, goalValidator, validate, goalController.updateGoal)
  .delete(idParamValidator, validate, goalController.deleteGoal);

router.post('/:id/contribute', idParamValidator, goalContributionValidator, validate, goalController.contributeToGoal);

export default router;
