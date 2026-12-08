import db from '../db/index.js';
import AppError from '../utils/AppError.js';
import catchAsync from '../utils/catchAsync.js';
import axios from 'axios';

// Helper function to get current price
const fetchCurrentPrice = async (symbol, type) => {
  if (type === 'crypto') {
    try {
      // Map common crypto symbols to CoinGecko IDs
      const cryptoIdMap = {
        'BTC': 'bitcoin',
        'BITCOIN': 'bitcoin',
        'ETH': 'ethereum',
        'ETHEREUM': 'ethereum',
        'USDT': 'tether',
        'TETHER': 'tether',
        'BNB': 'binancecoin',
        'BINANCE': 'binancecoin',
        'SOL': 'solana',
        'SOLANA': 'solana',
        'XRP': 'ripple',
        'RIPPLE': 'ripple',
        'ADA': 'cardano',
        'CARDANO': 'cardano',
        'DOGE': 'dogecoin',
        'DOGECOIN': 'dogecoin',
        'AVAX': 'avalanche-2',
        'AVALANCHE': 'avalanche-2',
        'DOT': 'polkadot',
        'POLKADOT': 'polkadot',
        'MATIC': 'matic-network',
        'POLYGON': 'matic-network',
        'LTC': 'litecoin',
        'LITECOIN': 'litecoin',
        'SHIB': 'shiba-inu',
        'SHIBA': 'shiba-inu',
        'TRX': 'tron',
        'TRON': 'tron',
        'UNI': 'uniswap',
        'UNISWAP': 'uniswap',
        'LINK': 'chainlink',
        'CHAINLINK': 'chainlink',
        'ATOM': 'cosmos',
        'COSMOS': 'cosmos',
        'ETC': 'ethereum-classic',
        'XLM': 'stellar',
        'STELLAR': 'stellar',
      };

      // Convert symbol to uppercase and get CoinGecko ID
      const upperSymbol = symbol.toUpperCase();
      const coinId = cryptoIdMap[upperSymbol] || symbol.toLowerCase();

      console.log(`Fetching price for ${symbol} (CoinGecko ID: ${coinId})...`);

      const response = await axios.get(`https://api.coingecko.com/api/v3/simple/price?ids=${coinId}&vs_currencies=usd`);

      const price = response.data[coinId]?.usd || null;

      if (price) {
        console.log(`✅ Successfully fetched ${symbol} price: $${price}`);
      } else {
        console.log(`❌ No price found for ${symbol} (ID: ${coinId})`);
      }

      return price;
    } catch (error) {
      console.error(`❌ Crypto price fetch failed for ${symbol}:`, error.message);
      return null;
    }
  }
  // For stocks, you would use a real API like Alpha Vantage, IEX Cloud, etc.
  // This is a placeholder
  return null;
};

// Get all investments
export const getAllInvestments = catchAsync(async (req, res, next) => {
  const userId = req.user.id;
  const { account_id, type } = req.query;

  let query = `
    SELECT 
      i.*,
      a.name as account_name,
      a.currency as account_currency
    FROM investments i
    JOIN accounts a ON i.account_id = a.id
    WHERE i.user_id = $1
  `;
  const params = [userId];
  let paramIndex = 2;

  if (account_id) {
    query += ` AND i.account_id = $${paramIndex++}`;
    params.push(account_id);
  }

  if (type) {
    query += ` AND i.type = $${paramIndex++}`;
    params.push(type);
  }

  query += ' ORDER BY i.purchase_date DESC';

  const result = await db.query(query, params);

  // Calculate current values and gains/losses
  const investments = await Promise.all(
    result.rows.map(async (investment) => {
      let currentPrice = investment.current_price;

      // Fetch current price if symbol exists and current_price is null
      if (investment.symbol && !currentPrice) {
        currentPrice = await fetchCurrentPrice(investment.symbol, investment.type);
        if (currentPrice) {
          // Update in database
          await db.query(
            'UPDATE investments SET current_price = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
            [currentPrice, investment.id]
          );
        }
      }

      const purchaseValue = parseFloat(investment.quantity) * parseFloat(investment.purchase_price);
      const currentValue = currentPrice
        ? parseFloat(investment.quantity) * parseFloat(currentPrice)
        : purchaseValue;
      const gainLoss = currentValue - purchaseValue;
      const gainLossPercent = purchaseValue > 0 ? (gainLoss / purchaseValue) * 100 : 0;

      return {
        ...investment,
        purchase_value: purchaseValue,
        current_value: currentValue,
        gain_loss: gainLoss,
        gain_loss_percent: gainLossPercent,
        current_price: currentPrice || investment.purchase_price,
      };
    })
  );

  // Calculate portfolio summary
  const totalPurchaseValue = investments.reduce((sum, inv) => sum + inv.purchase_value, 0);
  const totalCurrentValue = investments.reduce((sum, inv) => sum + inv.current_value, 0);
  const totalGainLoss = totalCurrentValue - totalPurchaseValue;
  const totalGainLossPercent = totalPurchaseValue > 0 ? (totalGainLoss / totalPurchaseValue) * 100 : 0;

  res.status(200).json({
    status: 'success',
    results: investments.length,
    data: {
      investments,
      summary: {
        total_investments: investments.length,
        total_purchase_value: totalPurchaseValue,
        total_current_value: totalCurrentValue,
        total_gain_loss: totalGainLoss,
        total_gain_loss_percent: totalGainLossPercent,
      },
    },
  });
});

// Get single investment
export const getInvestment = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const userId = req.user.id;

  const result = await db.query(
    `SELECT 
      i.*,
      a.name as account_name,
      a.currency as account_currency
    FROM investments i
    JOIN accounts a ON i.account_id = a.id
    WHERE i.id = $1 AND i.user_id = $2`,
    [id, userId]
  );

  if (result.rows.length === 0) {
    return next(new AppError('Investment not found', 404));
  }

  const investment = result.rows[0];

  // Get current price
  let currentPrice = investment.current_price;
  if (investment.symbol && !currentPrice) {
    currentPrice = await fetchCurrentPrice(investment.symbol, investment.type);
    if (currentPrice) {
      await db.query(
        'UPDATE investments SET current_price = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
        [currentPrice, investment.id]
      );
    }
  }

  const purchaseValue = parseFloat(investment.quantity) * parseFloat(investment.purchase_price);
  const currentValue = currentPrice
    ? parseFloat(investment.quantity) * parseFloat(currentPrice)
    : purchaseValue;
  const gainLoss = currentValue - purchaseValue;
  const gainLossPercent = purchaseValue > 0 ? (gainLoss / purchaseValue) * 100 : 0;

  res.status(200).json({
    status: 'success',
    data: {
      investment: {
        ...investment,
        purchase_value: purchaseValue,
        current_value: currentValue,
        gain_loss: gainLoss,
        gain_loss_percent: gainLossPercent,
        current_price: currentPrice || investment.purchase_price,
      },
    },
  });
});

// Create investment
export const createInvestment = catchAsync(async (req, res, next) => {
  const userId = req.user.id;
  const {
    account_id,
    symbol,
    name,
    type,
    quantity,
    purchase_price,
    purchase_date,
    currency = 'USD',
    notes,
  } = req.body;

  // Verify account belongs to user and is investment type
  const accountCheck = await db.query(
    'SELECT id, type FROM accounts WHERE id = $1 AND user_id = $2',
    [account_id, userId]
  );

  if (accountCheck.rows.length === 0) {
    return next(new AppError('Account not found', 404));
  }

  if (accountCheck.rows[0].type !== 'investment') {
    return next(new AppError('Account must be of type investment', 400));
  }

  // Get current price if symbol provided
  let currentPrice = null;
  if (symbol && type) {
    currentPrice = await fetchCurrentPrice(symbol, type);
  }

  const result = await db.query(
    `INSERT INTO investments (
      user_id, account_id, symbol, name, type, quantity, purchase_price, current_price,
      purchase_date, currency, notes
    )
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) RETURNING *`,
    [
      userId, account_id, symbol, name, type, quantity, purchase_price, currentPrice,
      purchase_date, currency, notes,
    ]
  );

  // Update account balance (investment purchase is an expense)
  const totalCost = parseFloat(quantity) * parseFloat(purchase_price);
  await db.query(
    'UPDATE accounts SET balance = balance - $1 WHERE id = $2',
    [totalCost, account_id]
  );

  res.status(201).json({
    status: 'success',
    data: { investment: result.rows[0] },
  });
});

// Update investment
export const updateInvestment = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const userId = req.user.id;
  const {
    symbol,
    name,
    type,
    quantity,
    purchase_price,
    purchase_date,
    currency,
    notes,
  } = req.body;

  const existingResult = await db.query(
    'SELECT id FROM investments WHERE id = $1 AND user_id = $2',
    [id, userId]
  );

  if (existingResult.rows.length === 0) {
    return next(new AppError('Investment not found', 404));
  }

  // Get current price if symbol or type changed
  let currentPrice = null;
  if (symbol && type) {
    currentPrice = await fetchCurrentPrice(symbol, type);
  }

  const result = await db.query(
    `UPDATE investments SET
      symbol = COALESCE($1, symbol),
      name = COALESCE($2, name),
      type = COALESCE($3, type),
      quantity = COALESCE($4, quantity),
      purchase_price = COALESCE($5, purchase_price),
      purchase_date = COALESCE($6, purchase_date),
      currency = COALESCE($7, currency),
      notes = COALESCE($8, notes),
      current_price = COALESCE($9, current_price),
      updated_at = CURRENT_TIMESTAMP
    WHERE id = $10 AND user_id = $11
    RETURNING *`,
    [symbol, name, type, quantity, purchase_price, purchase_date, currency, notes, currentPrice, id, userId]
  );

  res.status(200).json({
    status: 'success',
    data: { investment: result.rows[0] },
  });
});

// Delete investment
export const deleteInvestment = catchAsync(async (req, res, next) => {
  const { id } = req.params;
  const userId = req.user.id;

  const existingResult = await db.query(
    'SELECT id, account_id, quantity, purchase_price FROM investments WHERE id = $1 AND user_id = $2',
    [id, userId]
  );

  if (existingResult.rows.length === 0) {
    return next(new AppError('Investment not found', 404));
  }

  const investment = existingResult.rows[0];

  // Restore account balance (selling investment)
  const totalValue = parseFloat(investment.quantity) * parseFloat(investment.purchase_price);
  await db.query(
    'UPDATE accounts SET balance = balance + $1 WHERE id = $2',
    [totalValue, investment.account_id]
  );

  await db.query('DELETE FROM investments WHERE id = $1', [id]);

  res.status(204).json({
    status: 'success',
    data: null,
  });
});

// Update investment prices (batch)
export const updatePrices = catchAsync(async (req, res, next) => {
  const userId = req.user.id;

  const investments = await db.query(
    'SELECT id, symbol, type FROM investments WHERE user_id = $1 AND symbol IS NOT NULL',
    [userId]
  );

  const updated = [];
  for (const investment of investments.rows) {
    const currentPrice = await fetchCurrentPrice(investment.symbol, investment.type);
    if (currentPrice) {
      await db.query(
        'UPDATE investments SET current_price = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
        [currentPrice, investment.id]
      );
      updated.push({ id: investment.id, symbol: investment.symbol, price: currentPrice });
    }
  }

  res.status(200).json({
    status: 'success',
    message: `Updated ${updated.length} investment prices`,
    data: { updated },
  });
});
