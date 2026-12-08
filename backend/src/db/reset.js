import db from './index.js';

const resetDatabase = async () => {
    const client = await db.getClient();

    try {
        console.log('🗑️  Resetting database...\n');

        await client.query('BEGIN');

        // Truncate all tables in correct order (respecting foreign keys)
        console.log('Truncating tables...');
        await client.query(`
      TRUNCATE TABLE 
        split_transactions,
        goal_contributions,
        financial_insights,
        tax_categories,
        investments,
        subscriptions,
        reminders,
        savings_goals,
        budgets,
        transactions,
        exchange_rates,
        categories,
        accounts,
        users
      CASCADE
    `);

        // Reset all sequences to start from 1
        console.log('Resetting sequences...');
        const sequences = [
            'users_id_seq',
            'accounts_id_seq',
            'categories_id_seq',
            'transactions_id_seq',
            'budgets_id_seq',
            'savings_goals_id_seq',
            'goal_contributions_id_seq',
            'reminders_id_seq',
            'subscriptions_id_seq',
            'investments_id_seq',
            'tax_categories_id_seq',
            'financial_insights_id_seq',
            'split_transactions_id_seq',
            'exchange_rates_id_seq'
        ];

        for (const seq of sequences) {
            await client.query(`ALTER SEQUENCE ${seq} RESTART WITH 1`);
        }

        await client.query('COMMIT');

        console.log('✅ Database reset successfully!\n');
        console.log('Now run: npm run seed\n');

    } catch (error) {
        await client.query('ROLLBACK');
        console.error('❌ Reset failed:', error.message);
        throw error;
    } finally {
        client.release();
        process.exit(0);
    }
};

resetDatabase();
