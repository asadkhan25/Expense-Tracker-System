import express from 'express';
import * as dashboardController from '../controllers/dashboard_Controller.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.get('/', dashboardController.getDashboard);

export default router;
