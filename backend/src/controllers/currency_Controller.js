import db from '../db/index.js';
import AppError from '../utils/AppError.js';
import catchAsync from '../utils/catchAsync.js';
import axios from 'axios';

// Get exchange rate
const fetchExchangeRate = async (fromCurrency, toCurrency, date = null) => {
  if (fromCurrency === toCurrency) return 1;

  const targetDate = date || new Date().toISOString().split('T')[0];

  // Check database first
  const dbResult = await db.query(
    'SELECT rate FROM exchange_rates WHERE from_currency = $1 AND to_currency = $2 AND date = $3',
    [fromCurrency, toCurrency, targetDate]
  );

  if (dbResult.rows.length > 0) {
    return parseFloat(dbResult.rows[0].rate);
  }

  // Fetch from API (using exchangerate-api.com free tier)
  try {
    const apiKey = process.env.EXCHANGE_RATE_API_KEY || '';
    let apiUrl;

    if (apiKey) {
      apiUrl = `https://v6.exchangerate-api.com/v6/${apiKey}/pair/${fromCurrency}/${toCurrency}`;
    } else {
      // Fallback to free API (limited)
      apiUrl = `https://api.exchangerate-api.com/v4/latest/${fromCurrency}`;
    }

    const response = await axios.get(apiUrl);
    let rate;

    if (apiKey) {
      rate = response.data.conversion_rate;
    } else {
      rate = response.data.rates[toCurrency];
    }

    if (rate) {
      // Store in database
      await db.query(
        `INSERT INTO exchange_rates (from_currency, to_currency, rate, date, source)
         VALUES ($1, $2, $3, $4, 'api')
         ON CONFLICT (from_currency, to_currency, date) DO UPDATE SET rate = $3`,
        [fromCurrency, toCurrency, rate, targetDate]
      );
      return rate;
    }
  } catch (error) {
    console.error('Exchange rate API error:', error.message);
  }

  return null;
};

// Convert amount between currencies
export const convertCurrency = catchAsync(async (req, res, next) => {
  const { amount, from_currency, to_currency, date } = req.query;

  if (!amount || !from_currency || !to_currency) {
    return next(new AppError('Amount, from_currency, and to_currency are required', 400));
  }

  const rate = await fetchExchangeRate(from_currency.toUpperCase(), to_currency.toUpperCase(), date);

  if (!rate) {
    return next(new AppError('Exchange rate not available', 404));
  }

  const convertedAmount = parseFloat(amount) * rate;

  res.status(200).json({
    status: 'success',
    data: {
      original_amount: parseFloat(amount),
      from_currency: from_currency.toUpperCase(),
      to_currency: to_currency.toUpperCase(),
      exchange_rate: rate,
      converted_amount: convertedAmount,
      date: date || new Date().toISOString().split('T')[0],
    },
  });
});

// Get exchange rate
export const getExchangeRate = catchAsync(async (req, res, next) => {
  const { from_currency, to_currency, date } = req.query;

  if (!from_currency || !to_currency) {
    return next(new AppError('from_currency and to_currency are required', 400));
  }

  const rate = await fetchExchangeRate(from_currency.toUpperCase(), to_currency.toUpperCase(), date);

  if (!rate) {
    return next(new AppError('Exchange rate not available', 404));
  }

  res.status(200).json({
    status: 'success',
    data: {
      from_currency: from_currency.toUpperCase(),
      to_currency: to_currency.toUpperCase(),
      rate,
      date: date || new Date().toISOString().split('T')[0],
    },
  });
});

// Get all exchange rates for a currency
export const getExchangeRates = catchAsync(async (req, res, next) => {
  const { base_currency = 'USD', date } = req.query;

  const targetDate = date || new Date().toISOString().split('T')[0];

  // Common currencies
  const currencies = ['USD', 'EUR', 'GBP', 'JPY', 'AUD', 'CAD', 'CHF', 'CNY', 'INR', 'BRL'];

  const rates = {};
  for (const currency of currencies) {
    if (currency !== base_currency) {
      const rate = await fetchExchangeRate(base_currency, currency, targetDate);
      if (rate) {
        rates[currency] = rate;
      }
    }
  }

  res.status(200).json({
    status: 'success',
    data: {
      base_currency: base_currency.toUpperCase(),
      date: targetDate,
      rates,
    },
  });
});

// Update account balances with currency conversion
export const convertAccountBalances = catchAsync(async (req, res, next) => {
  const userId = req.user.id;
  const { target_currency = 'USD' } = req.query;

  const accounts = await db.query(
    'SELECT id, name, balance, currency FROM accounts WHERE user_id = $1',
    [userId]
  );

  const convertedAccounts = await Promise.all(
    accounts.rows.map(async (account) => {
      let convertedBalance = parseFloat(account.balance);

      if (account.currency !== target_currency) {
        const rate = await fetchExchangeRate(account.currency, target_currency);
        if (rate) {
          convertedBalance = parseFloat(account.balance) * rate;
        }
      }

      return {
        ...account,
        original_balance: parseFloat(account.balance),
        original_currency: account.currency,
        converted_balance: convertedBalance,
        converted_currency: target_currency,
        exchange_rate: account.currency !== target_currency ? await fetchExchangeRate(account.currency, target_currency) : 1,
      };
    })
  );

  const totalConverted = convertedAccounts.reduce((sum, acc) => sum + acc.converted_balance, 0);

  res.status(200).json({
    status: 'success',
    data: {
      target_currency: target_currency.toUpperCase(),
      accounts: convertedAccounts,
      total_balance: totalConverted,
    },
  });
});

// Manual exchange rate entry
export const setExchangeRate = catchAsync(async (req, res, next) => {
  const { from_currency, to_currency, rate, date } = req.body;

  if (!from_currency || !to_currency || !rate) {
    return next(new AppError('from_currency, to_currency, and rate are required', 400));
  }

  const targetDate = date || new Date().toISOString().split('T')[0];

  const result = await db.query(
    `INSERT INTO exchange_rates (from_currency, to_currency, rate, date, source)
     VALUES ($1, $2, $3, $4, 'manual')
     ON CONFLICT (from_currency, to_currency, date) 
     DO UPDATE SET rate = $3, source = 'manual'
     RETURNING *`,
    [from_currency.toUpperCase(), to_currency.toUpperCase(), rate, targetDate]
  );

  res.status(200).json({
    status: 'success',
    data: { exchangeRate: result.rows[0] },
  });
});
