import express from 'express';
import * as reminderController from '../controllers/reminder_Controller.js';
import { protect } from '../middleware/auth.js';
import { idParamValidator, reminderValidator } from '../middleware/validators.js';
import validate from '../middleware/validate.js';

const router = express.Router();

router.use(protect);

router
  .route('/')
  .get(reminderController.getAllReminders)
  .post(reminderValidator, validate, reminderController.createReminder);

router
  .route('/:id')
  .get(idParamValidator, validate, reminderController.getReminder)
  .put(idParamValidator, reminderValidator, validate, reminderController.updateReminder)
  .delete(idParamValidator, validate, reminderController.deleteReminder);

router.post('/:id/send', idParamValidator, validate, reminderController.sendReminder);

export default router;
