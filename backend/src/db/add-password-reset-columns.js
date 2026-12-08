import db from './index.js';

const addPasswordResetColumns = async () => {
    const client = await db.getClient();

    try {
        console.log('Adding password reset columns to users table...');

        // Check if columns already exist
        const checkColumns = await client.query(`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'users' 
      AND column_name IN ('reset_password_token', 'reset_password_expires')
    `);

        if (checkColumns.rows.length === 2) {
            console.log('Password reset columns already exist. No changes needed.');
            process.exit(0);
        }

        await client.query('BEGIN');

        // Add reset_password_token column if it doesn't exist
        const hasTokenColumn = checkColumns.rows.some(row => row.column_name === 'reset_password_token');
        if (!hasTokenColumn) {
            await client.query(`
        ALTER TABLE users 
        ADD COLUMN reset_password_token VARCHAR(255)
      `);
            console.log('✓ Added reset_password_token column');
        }

        // Add reset_password_expires column if it doesn't exist
        const hasExpiresColumn = checkColumns.rows.some(row => row.column_name === 'reset_password_expires');
        if (!hasExpiresColumn) {
            await client.query(`
        ALTER TABLE users 
        ADD COLUMN reset_password_expires TIMESTAMP
      `);
            console.log('✓ Added reset_password_expires column');
        }

        await client.query('COMMIT');
        console.log('\n✅ Password reset columns added successfully!');
    } catch (error) {
        await client.query('ROLLBACK');
        console.error('❌ Migration failed:', error.message);
        throw error;
    } finally {
        client.release();
        process.exit(0);
    }
};

addPasswordResetColumns();
