import db from './index.js';

const verify = async () => {
    const client = await db.getClient();

    try {
        console.log('🔍 Verifying database...\n');

        // Check users
        const usersResult = await client.query('SELECT id, email, name FROM users ORDER BY id');
        console.log(`✅ Users created: ${usersResult.rows.length}`);
        console.log('First 5 users:');
        usersResult.rows.slice(0, 5).forEach(user => {
            console.log(`  - ID: ${user.id}, Email: ${user.email}, Name: ${user.name}`);
        });

        if (usersResult.rows.length > 5) {
            console.log(`  ... and ${usersResult.rows.length - 5} more users\n`);
        }

        // Check accounts
        const accountsResult = await client.query('SELECT COUNT(*) as count FROM accounts');
        console.log(`✅ Accounts created: ${accountsResult.rows[0].count}`);

        // Check transactions
        const transactionsResult = await client.query('SELECT COUNT(*) as count FROM transactions');
        console.log(`✅ Transactions created: ${transactionsResult.rows[0].count}`);

        // Check budgets
        const budgetsResult = await client.query('SELECT COUNT(*) as count FROM budgets');
        console.log(`✅ Budgets created: ${budgetsResult.rows[0].count}`);

        // Check goals
        const goalsResult = await client.query('SELECT COUNT(*) as count FROM savings_goals');
        console.log(`✅ Goals created: ${goalsResult.rows[0].count}`);

        // Check subscriptions
        const subsResult = await client.query('SELECT COUNT(*) as count FROM subscriptions');
        console.log(`✅ Subscriptions created: ${subsResult.rows[0].count}`);

        // Check investments
        const investmentsResult = await client.query('SELECT COUNT(*) as count FROM investments');
        console.log(`✅ Investments created: ${investmentsResult.rows[0].count}`);

        console.log('\n✅ Database verification complete!');

    } catch (error) {
        console.error('❌ Verification failed:', error.message);
    } finally {
        client.release();
        process.exit(0);
    }
};

verify();
