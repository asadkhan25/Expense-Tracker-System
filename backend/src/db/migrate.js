import db from './index.js';

const migrate = async () => {
  const client = await db.getClient();

  try {
    await client.query('BEGIN');

    // Users table
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        name VARCHAR(255) NOT NULL,
        reset_password_token VARCHAR(255),
        reset_password_expires TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Categories table
    await client.query(`
      CREATE TABLE IF NOT EXISTS categories (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        name VARCHAR(100) NOT NULL,
        type VARCHAR(20) NOT NULL CHECK (type IN ('income', 'expense')),
        icon VARCHAR(50),
        color VARCHAR(7),
        budget_limit DECIMAL(12, 2),
        created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Accounts table
    await client.query(`
      CREATE TABLE IF NOT EXISTS accounts (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        name VARCHAR(100) NOT NULL,
        type VARCHAR(50) NOT NULL CHECK (type IN ('bank', 'cash', 'credit_card', 'investment')),
        balance DECIMAL(12, 2) DEFAULT 0,
        currency VARCHAR(3) DEFAULT 'USD',
        icon VARCHAR(50),
        color VARCHAR(7),
        is_active BOOLEAN DEFAULT true,
        created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Transactions table
    await client.query(`
      CREATE TABLE IF NOT EXISTS transactions (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        account_id INTEGER REFERENCES accounts(id) ON DELETE CASCADE,
        category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
        type VARCHAR(20) NOT NULL CHECK (type IN ('income', 'expense', 'transfer')),
        amount DECIMAL(12, 2) NOT NULL,
        description TEXT,
        date DATE NOT NULL,
        receipt_url VARCHAR(255),
        is_recurring BOOLEAN DEFAULT false,
        recurring_frequency VARCHAR(20) CHECK (recurring_frequency IN ('daily', 'weekly', 'monthly', 'yearly')),
        created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Budgets table
    await client.query(`
      CREATE TABLE IF NOT EXISTS budgets (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        category_id INTEGER REFERENCES categories(id) ON DELETE CASCADE,
        amount DECIMAL(12, 2) NOT NULL,
        period VARCHAR(20) NOT NULL CHECK (period IN ('monthly', 'yearly')),
        start_date DATE NOT NULL,
        end_date DATE NOT NULL,
        spent DECIMAL(12, 2) DEFAULT 0,
        created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Savings Goals table
    await client.query(`
      CREATE TABLE IF NOT EXISTS savings_goals (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        title VARCHAR(255) NOT NULL,
        target_amount DECIMAL(12, 2) NOT NULL,
        current_amount DECIMAL(12, 2) DEFAULT 0,
        deadline DATE,
        icon VARCHAR(50),
        color VARCHAR(7),
        status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'completed', 'cancelled')),
        created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Goal contributions table
    await client.query(`
      CREATE TABLE IF NOT EXISTS goal_contributions (
        id SERIAL PRIMARY KEY,
        goal_id INTEGER REFERENCES savings_goals(id) ON DELETE CASCADE,
        transaction_id INTEGER REFERENCES transactions(id) ON DELETE CASCADE,
        amount DECIMAL(12, 2) NOT NULL,
        date DATE NOT NULL,
        created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Bill Reminders table
    await client.query(`
      CREATE TABLE IF NOT EXISTS reminders (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        transaction_id INTEGER REFERENCES transactions(id) ON DELETE CASCADE,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        reminder_date DATE NOT NULL,
        reminder_time TIME,
        is_sent BOOLEAN DEFAULT false,
        notification_type VARCHAR(20) DEFAULT 'email' CHECK (notification_type IN ('email', 'push', 'sms')),
        created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Split Transactions table
    await client.query(`
      CREATE TABLE IF NOT EXISTS split_transactions (
        id SERIAL PRIMARY KEY,
        transaction_id INTEGER REFERENCES transactions(id) ON DELETE CASCADE,
        participant_name VARCHAR(255) NOT NULL,
        participant_email VARCHAR(255),
        amount DECIMAL(12, 2) NOT NULL,
        is_paid BOOLEAN DEFAULT false,
        paid_at TIMESTAMPTZ,
        created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Subscriptions table
    await client.query(`
      CREATE TABLE IF NOT EXISTS subscriptions (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        name VARCHAR(255) NOT NULL,
        description TEXT,
        amount DECIMAL(12, 2) NOT NULL,
        currency VARCHAR(3) DEFAULT 'USD',
        frequency VARCHAR(20) NOT NULL CHECK (frequency IN ('daily', 'weekly', 'monthly', 'yearly')),
        start_date DATE NOT NULL,
        end_date DATE,
        next_billing_date DATE NOT NULL,
        category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
        account_id INTEGER REFERENCES accounts(id) ON DELETE CASCADE,
        is_active BOOLEAN DEFAULT true,
        icon VARCHAR(50),
        color VARCHAR(7),
        created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Investments table
    await client.query(`
      CREATE TABLE IF NOT EXISTS investments (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        account_id INTEGER REFERENCES accounts(id) ON DELETE CASCADE,
        symbol VARCHAR(20),
        name VARCHAR(255) NOT NULL,
        type VARCHAR(50) NOT NULL CHECK (type IN ('stock', 'bond', 'mutual_fund', 'etf', 'crypto', 'other')),
        quantity DECIMAL(15, 6) NOT NULL,
        purchase_price DECIMAL(12, 2) NOT NULL,
        current_price DECIMAL(12, 2),
        purchase_date DATE NOT NULL,
        currency VARCHAR(3) DEFAULT 'USD',
        notes TEXT,
        created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Tax Categories table
    await client.query(`
      CREATE TABLE IF NOT EXISTS tax_categories (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        category_id INTEGER REFERENCES categories(id) ON DELETE CASCADE,
        tax_deductible BOOLEAN DEFAULT false,
        deduction_type VARCHAR(50) CHECK (deduction_type IN ('standard', 'itemized', 'business', 'medical', 'charitable', 'other')),
        deduction_percentage DECIMAL(5, 2),
        tax_year INTEGER NOT NULL,
        created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Currency Exchange Rates table
    await client.query(`
      CREATE TABLE IF NOT EXISTS exchange_rates (
        id SERIAL PRIMARY KEY,
        from_currency VARCHAR(3) NOT NULL,
        to_currency VARCHAR(3) NOT NULL,
        rate DECIMAL(15, 6) NOT NULL,
        date DATE NOT NULL,
        source VARCHAR(50) DEFAULT 'manual',
        created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(from_currency, to_currency, date)
      )
    `);

    // Financial Insights table
    await client.query(`
      CREATE TABLE IF NOT EXISTS financial_insights (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        insight_type VARCHAR(50) NOT NULL CHECK (insight_type IN ('spending_pattern', 'savings_tip', 'budget_alert', 'goal_progress', 'trend_analysis', 'recommendation')),
        title VARCHAR(255) NOT NULL,
        message TEXT NOT NULL,
        category VARCHAR(50),
        priority VARCHAR(20) DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
        is_read BOOLEAN DEFAULT false,
        action_url VARCHAR(255),
        created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Bank Account Connections table (for bank integration)
    await client.query(`
      CREATE TABLE IF NOT EXISTS bank_connections (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        bank_name VARCHAR(255) NOT NULL,
        account_type VARCHAR(50),
        account_number_last4 VARCHAR(4),
        connection_token VARCHAR(500),
        provider VARCHAR(50) CHECK (provider IN ('plaid', 'yodlee', 'manual')),
        is_active BOOLEAN DEFAULT true,
        last_sync_at TIMESTAMPTZ,
        created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create indexes
    await client.query(`CREATE INDEX IF NOT EXISTS idx_transactions_user_id ON transactions(user_id)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_transactions_date ON transactions(date)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_transactions_category ON transactions(category_id)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_transactions_account ON transactions(account_id)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_budgets_user_id ON budgets(user_id)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_savings_goals_user_id ON savings_goals(user_id)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_accounts_user_id ON accounts(user_id)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_categories_user_id ON categories(user_id)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_reminders_user_id ON reminders(user_id)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_reminders_date ON reminders(reminder_date)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_split_transactions_transaction_id ON split_transactions(transaction_id)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_subscriptions_user_id ON subscriptions(user_id)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_subscriptions_next_billing ON subscriptions(next_billing_date)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_investments_user_id ON investments(user_id)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_tax_categories_user_id ON tax_categories(user_id)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_exchange_rates_currencies ON exchange_rates(from_currency, to_currency, date)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_financial_insights_user_id ON financial_insights(user_id)`);
    await client.query(`CREATE INDEX IF NOT EXISTS idx_bank_connections_user_id ON bank_connections(user_id)`);

    await client.query('COMMIT');
    console.log('Database migration completed successfully');
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Migration failed:', error);
    throw error;
  } finally {
    client.release();
    process.exit(0);
  }
};

migrate();
