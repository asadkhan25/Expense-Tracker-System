import express from 'express';
import * as currencyController from '../controllers/currency_Controller.js';
import { protect } from '../middleware/auth.js';
import { currencyConvertValidator, exchangeRateValidator } from '../middleware/validators.js';
import validate from '../middleware/validate.js';

const router = express.Router();

router.use(protect);

router.get('/convert', currencyConvertValidator, validate, currencyController.convertCurrency);
router.get('/rate', currencyController.getExchangeRate);
router.get('/rates', currencyController.getExchangeRates);
router.get('/accounts', currencyController.convertAccountBalances);
router.post('/rate', exchangeRateValidator, validate, currencyController.setExchangeRate);

export default router;
