import db from './index.js';
import bcrypt from 'bcryptjs';

// Helper function to generate random date within range
const randomDate = (start, end) => {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
};

// Helper function to format date as YYYY-MM-DD
const formatDate = (date) => {
  return date.toISOString().split('T')[0];
};

// Helper function to get date N months ago
const monthsAgo = (months) => {
  const date = new Date();
  date.setMonth(date.getMonth() - months);
  return date;
};

const seed = async () => {
  const client = await db.getClient();
  const password = 'user';
  const hashedPassword = await bcrypt.hash(password, 10);

  try {
    await client.query('BEGIN');

    // Delete all existing data and reset sequences
    console.log('🗑️  Clearing existing data...');
    await client.query('TRUNCATE users CASCADE');
    await client.query('ALTER SEQUENCE users_id_seq RESTART WITH 1');

    // Create 20 users
    console.log('👥 Creating 20 users...');
    const userIds = [];
    for (let i = 1; i <= 20; i++) {
      const userResult = await client.query(`
        INSERT INTO users (email, password, name)
        VALUES ($1, $2, $3)
        RETURNING id
      `, [`user${i}@exp.com`, hashedPassword, `User${i}`]);
      userIds.push(userResult.rows[0].id);
      console.log(`  ✓ Created User${i} (ID: ${userResult.rows[0].id})`);
    }

    // Default categories for all users
    const defaultCategories = [
      { name: 'Salary', type: 'income', icon: 'briefcase', color: '#4CAF50' },
      { name: 'Freelance', type: 'income', icon: 'laptop', color: '#8BC34A' },
      { name: 'Investment', type: 'income', icon: 'trending-up', color: '#009688' },
      { name: 'Food & Dining', type: 'expense', icon: 'utensils', color: '#FF5722' },
      { name: 'Transportation', type: 'expense', icon: 'car', color: '#795548' },
      { name: 'Entertainment', type: 'expense', icon: 'film', color: '#E91E63' },
      { name: 'Shopping', type: 'expense', icon: 'shopping-bag', color: '#9C27B0' },
      { name: 'Bills & Utilities', type: 'expense', icon: 'file-text', color: '#673AB7' },
      { name: 'Healthcare', type: 'expense', icon: 'heart', color: '#F44336' },
      { name: 'Education', type: 'expense', icon: 'book', color: '#3F51B5' },
      { name: 'Travel', type: 'expense', icon: 'plane', color: '#2196F3' },
      { name: 'Housing', type: 'expense', icon: 'home', color: '#607D8B' },
    ];

    // Process each user
    for (let i = 0; i < userIds.length; i++) {
      const userId = userIds[i];
      const userNum = i + 1;
      console.log(`\n📊 Seeding data for User${userNum}...`);

      // Create categories for user
      const categoryIds = [];
      for (const cat of defaultCategories) {
        const catResult = await client.query(`
          INSERT INTO categories (user_id, name, type, icon, color, budget_limit)
          VALUES ($1, $2, $3, $4, $5, $6)
          RETURNING id
        `, [
          userId,
          cat.name,
          cat.type,
          cat.icon,
          cat.color,
          cat.type === 'expense' ? 500 + Math.random() * 1500 : null
        ]);
        categoryIds.push({ id: catResult.rows[0].id, ...cat });
      }

      // Create accounts for user (2-5 accounts)
      const accountTypes = [
        { name: 'Savings Account', type: 'bank', balance: 3000 + Math.random() * 7000, icon: '💰', color: '#22c55e' },
        { name: 'Checking Account', type: 'bank', balance: 1000 + Math.random() * 3000, icon: '🏦', color: '#6366f1' },
        { name: 'Cash', type: 'cash', balance: 100 + Math.random() * 400, icon: '💵', color: '#f59e0b' },
        { name: 'Credit Card', type: 'credit_card', balance: -(100 + Math.random() * 1500), icon: '💳', color: '#ef4444' },
        { name: 'Investment Account', type: 'investment', balance: 5000 + Math.random() * 15000, icon: '📈', color: '#8b5cf6' },
      ];

      const numAccounts = 2 + Math.floor(Math.random() * 4); // 2-5 accounts
      const accountIds = [];
      for (let j = 0; j < numAccounts; j++) {
        const acc = accountTypes[j];
        const accResult = await client.query(`
          INSERT INTO accounts (user_id, name, type, balance, currency, icon, color)
          VALUES ($1, $2, $3, $4, $5, $6, $7)
          RETURNING id
        `, [userId, acc.name, acc.type, acc.balance, 'USD', acc.icon, acc.color]);
        accountIds.push(accResult.rows[0].id);
      }

      // Generate transactions for last 6 months
      const now = new Date();
      const transactions = [];

      // Income transactions (2-3 per month)
      const incomeCategories = categoryIds.filter(c => c.type === 'income');
      for (let month = 0; month < 6; month++) {
        const monthStart = new Date(now.getFullYear(), now.getMonth() - month, 1);
        const monthEnd = new Date(now.getFullYear(), now.getMonth() - month + 1, 0);

        // 2-3 income transactions per month
        const incomeCount = 2 + Math.floor(Math.random() * 2);
        for (let j = 0; j < incomeCount; j++) {
          const date = randomDate(monthStart, monthEnd);
          const category = incomeCategories[Math.floor(Math.random() * incomeCategories.length)];
          const amount = category.name === 'Salary' ? 3000 + Math.random() * 2000 : 200 + Math.random() * 800;

          transactions.push({
            account_id: accountIds[0], // Main account
            category_id: category.id,
            type: 'income',
            amount: parseFloat(amount.toFixed(2)),
            description: `${category.name} payment`,
            date: formatDate(date),
          });
        }

        // Expense transactions (10-20 per month)
        const expenseCategories = categoryIds.filter(c => c.type === 'expense');
        const expenseCount = 10 + Math.floor(Math.random() * 11);
        for (let j = 0; j < expenseCount; j++) {
          const date = randomDate(monthStart, monthEnd);
          const category = expenseCategories[Math.floor(Math.random() * expenseCategories.length)];
          const account = accountIds[Math.floor(Math.random() * accountIds.length)];
          let amount;

          switch (category.name) {
            case 'Housing': amount = 800 + Math.random() * 1200; break;
            case 'Food & Dining': amount = 10 + Math.random() * 80; break;
            case 'Transportation': amount = 20 + Math.random() * 100; break;
            case 'Shopping': amount = 30 + Math.random() * 200; break;
            case 'Bills & Utilities': amount = 50 + Math.random() * 150; break;
            case 'Healthcare': amount = 40 + Math.random() * 300; break;
            case 'Entertainment': amount = 25 + Math.random() * 150; break;
            default: amount = 20 + Math.random() * 100;
          }

          transactions.push({
            account_id: account,
            category_id: category.id,
            type: 'expense',
            amount: parseFloat(amount.toFixed(2)),
            description: `${category.name} - ${['Purchase', 'Payment', 'Bill', 'Service'][Math.floor(Math.random() * 4)]}`,
            date: formatDate(date),
            is_recurring: Math.random() > 0.8,
            recurring_frequency: Math.random() > 0.8 ? ['monthly', 'weekly'][Math.floor(Math.random() * 2)] : null,
          });
        }
      }

      // Insert transactions
      for (const txn of transactions) {
        await client.query(`
          INSERT INTO transactions (user_id, account_id, category_id, type, amount, description, date, is_recurring, recurring_frequency)
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        `, [
          userId,
          txn.account_id,
          txn.category_id,
          txn.type,
          txn.amount,
          txn.description,
          txn.date,
          txn.is_recurring || false,
          txn.recurring_frequency,
        ]);
      }

      // Create budgets (3-5 per user)
      const budgetCategories = categoryIds.filter(c => c.type === 'expense').slice(0, 3 + Math.floor(Math.random() * 3));
      for (const cat of budgetCategories) {
        const startDate = monthsAgo(1);
        const endDate = new Date(startDate);
        endDate.setMonth(endDate.getMonth() + 1);

        await client.query(`
          INSERT INTO budgets (user_id, category_id, amount, period, start_date, end_date, spent)
          VALUES ($1, $2, $3, $4, $5, $6, $7)
        `, [
          userId,
          cat.id,
          (cat.budget_limit || 1000) + Math.random() * 500,
          'monthly',
          formatDate(startDate),
          formatDate(endDate),
          Math.random() * (cat.budget_limit || 1000),
        ]);
      }

      // Create savings goals (2-3 per user)
      const goals = [
        { title: 'Vacation Fund', target: 3000 + Math.random() * 2000, deadline: monthsAgo(-6) },
        { title: 'Emergency Fund', target: 5000 + Math.random() * 5000, deadline: monthsAgo(-12) },
        { title: 'New Car', target: 15000 + Math.random() * 10000, deadline: monthsAgo(-18) },
      ];

      for (const goal of goals.slice(0, 2 + Math.floor(Math.random() * 2))) {
        const goalResult = await client.query(`
          INSERT INTO savings_goals (user_id, title, target_amount, current_amount, deadline, icon, color, status)
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
          RETURNING id
        `, [
          userId,
          goal.title,
          goal.target,
          Math.random() * goal.target * 0.7,
          formatDate(goal.deadline),
          '🎯',
          '#3B82F6',
          Math.random() > 0.3 ? 'active' : 'completed',
        ]);

        // Add some contributions
        const contributions = 2 + Math.floor(Math.random() * 4);
        for (let j = 0; j < contributions; j++) {
          const contribDate = randomDate(monthsAgo(6), now);
          await client.query(`
            INSERT INTO goal_contributions (goal_id, transaction_id, amount, date)
            VALUES ($1, NULL, $2, $3)
          `, [
            goalResult.rows[0].id,
            50 + Math.random() * 500,
            formatDate(contribDate),
          ]);
        }
      }

      // Create reminders (2-4 per user)
      for (let j = 0; j < 2 + Math.floor(Math.random() * 3); j++) {
        const reminderDate = randomDate(now, monthsAgo(-2));
        await client.query(`
          INSERT INTO reminders (user_id, transaction_id, title, description, reminder_date, reminder_time, notification_type, is_sent)
          VALUES ($1, NULL, $2, $3, $4, $5, $6, $7)
        `, [
          userId,
          `Bill Reminder ${j + 1}`,
          'Don\'t forget to pay this bill',
          formatDate(reminderDate),
          '09:00',
          'email',
          reminderDate < now,
        ]);
      }

      // Create subscriptions (2-4 per user)
      const subscriptionNames = ['Netflix', 'Spotify', 'Amazon Prime', 'Gym Membership', 'Software License', 'Cloud Storage'];
      const numSubs = 2 + Math.floor(Math.random() * 3);
      for (let j = 0; j < numSubs; j++) {
        const startDate = monthsAgo(3 + Math.floor(Math.random() * 9));
        const nextBilling = new Date(startDate);
        nextBilling.setMonth(nextBilling.getMonth() + 1);

        await client.query(`
          INSERT INTO subscriptions (user_id, name, description, amount, currency, frequency, start_date, next_billing_date, account_id, category_id, icon, color, is_active)
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
        `, [
          userId,
          subscriptionNames[Math.floor(Math.random() * subscriptionNames.length)],
          'Monthly subscription',
          5 + Math.random() * 20,
          'USD',
          'monthly',
          formatDate(startDate),
          formatDate(nextBilling),
          accountIds[0],
          categoryIds.find(c => c.name === 'Entertainment')?.id || categoryIds[0].id,
          '📱',
          '#8B5CF6',
          true,
        ]);
      }

      // Create investments (2-5 per user)
      const investmentTypes = ['stock', 'bond', 'mutual_fund', 'etf', 'crypto'];
      const symbols = ['AAPL', 'GOOGL', 'MSFT', 'AMZN', 'TSLA', 'BTC', 'ETH', 'NVDA', 'META', 'NFLX'];
      const numInvestments = 2 + Math.floor(Math.random() * 4);
      for (let j = 0; j < numInvestments; j++) {
        const purchaseDate = monthsAgo(6 + Math.floor(Math.random() * 18));
        const purchasePrice = 50 + Math.random() * 200;
        const quantity = 1 + Math.random() * 10;

        await client.query(`
          INSERT INTO investments (user_id, account_id, symbol, name, type, quantity, purchase_price, current_price, purchase_date, currency, notes)
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
        `, [
          userId,
          accountIds[accountIds.length > 4 ? 4 : 0], // Investment account if exists
          symbols[Math.floor(Math.random() * symbols.length)],
          `${symbols[Math.floor(Math.random() * symbols.length)]} Stock`,
          investmentTypes[Math.floor(Math.random() * investmentTypes.length)],
          parseFloat(quantity.toFixed(6)),
          purchasePrice,
          purchasePrice * (0.8 + Math.random() * 0.4), // Current price varies
          formatDate(purchaseDate),
          'USD',
          'Long-term investment',
        ]);
      }

      // Create tax categories (for current year)
      const taxYear = new Date().getFullYear();
      const deductibleCategories = categoryIds.filter(c =>
        ['Healthcare', 'Education', 'Housing'].includes(c.name)
      );

      for (const cat of deductibleCategories) {
        await client.query(`
          INSERT INTO tax_categories (user_id, category_id, tax_deductible, deduction_type, deduction_percentage, tax_year)
          VALUES ($1, $2, $3, $4, $5, $6)
        `, [
          userId,
          cat.id,
          true,
          ['itemized', 'standard', 'business'][Math.floor(Math.random() * 3)],
          100,
          taxYear,
        ]);
      }

      // Create financial insights (2-3 per user)
      const insightTypes = ['spending_pattern', 'savings_tip', 'budget_alert', 'goal_progress'];
      const insightTitles = ['High Category Spending', 'Low Savings Rate', 'Budget Alert', 'Goal Achievement'];
      const insightMessages = [
        'Housing accounts for 51% of your monthly spending. Consider reviewing this category.',
        'Your savings rate is low. Consider aiming for at least 20% to build wealth.',
        'You\'ve used 90% of your budget. Consider reducing spending.',
        'You\'re 80% towards your goal! Keep up the good work!',
      ];

      for (let j = 0; j < 2 + Math.floor(Math.random() * 2); j++) {
        const idx = Math.floor(Math.random() * insightTypes.length);
        await client.query(`
          INSERT INTO financial_insights (user_id, insight_type, title, message, category, priority, is_read)
          VALUES ($1, $2, $3, $4, $5, $6, $7)
        `, [
          userId,
          insightTypes[idx],
          insightTitles[idx],
          insightMessages[idx],
          ['Housing', 'Savings', 'Budget', 'Goals'][idx],
          ['medium', 'medium', 'high', 'low'][idx],
          Math.random() > 0.5,
        ]);
      }

      console.log(`  ✓ User${userNum} data seeded successfully`);
    }

    // Create exchange rates (only once)
    console.log('\n💱 Creating exchange rates...');
    const now = new Date();
    const currencies = [
      { from: 'USD', to: 'EUR', rate: 0.92 },
      { from: 'USD', to: 'GBP', rate: 0.79 },
      { from: 'USD', to: 'JPY', rate: 149.50 },
      { from: 'USD', to: 'PKR', rate: 280.25 },
      { from: 'USD', to: 'INR', rate: 83.12 },
      { from: 'USD', to: 'AUD', rate: 1.52 },
      { from: 'USD', to: 'CAD', rate: 1.36 },
      { from: 'USD', to: 'CHF', rate: 0.88 },
      { from: 'USD', to: 'CNY', rate: 7.24 },
      { from: 'USD', to: 'BRL', rate: 4.97 },
    ];

    for (const curr of currencies) {
      await client.query(`
        INSERT INTO exchange_rates (from_currency, to_currency, rate, date, source)
        VALUES ($1, $2, $3, $4, $5)
        ON CONFLICT (from_currency, to_currency, date) DO NOTHING
      `, [curr.from, curr.to, curr.rate, formatDate(now), 'manual']);
    }

    await client.query('COMMIT');

    console.log('\n✅ Database seeded successfully with 20 users!');
    console.log('\n📋 Login Credentials (All users have the same password):');
    console.log('Password: user\n');
    console.log('Users:');
    for (let i = 1; i <= 20; i++) {
      console.log(`${i}. user${i}@exp.com - User${i}`);
    }
    console.log('\n💡 You can now login with any of these accounts!');

  } catch (error) {
    await client.query('ROLLBACK');
    console.error('❌ Seeding failed:', error);
    throw error;
  } finally {
    client.release();
    process.exit(0);
  }
};

seed();
