import express from 'express';
import * as ocrController from '../controllers/ocr_Controller.js';
import { protect } from '../middleware/auth.js';
import upload from '../middleware/upload.js';

const router = express.Router();

router.use(protect);

router.post('/process', upload.single('receipt'), ocrController.processReceipt);
router.post('/process-and-create', upload.single('receipt'), ocrController.processReceiptAndCreateTransaction);

export default router;
