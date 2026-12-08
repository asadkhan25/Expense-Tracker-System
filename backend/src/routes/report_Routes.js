import express from 'express';
import * as reportController from '../controllers/report_Controller.js';
import { protect } from '../middleware/auth.js';
import { reportQueryValidator } from '../middleware/validators.js';
import validate from '../middleware/validate.js';

const router = express.Router();

router.use(protect);

router.get('/summary', reportQueryValidator, validate, reportController.getSummary);
router.get('/by-category', reportQueryValidator, validate, reportController.getByCategory);
router.get('/by-month', reportController.getByMonth);
router.get('/trends', reportController.getTrends);
router.get('/export', reportQueryValidator, validate, reportController.exportReport);

export default router;
