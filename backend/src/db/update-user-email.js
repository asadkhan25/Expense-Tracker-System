import db from './index.js';

const updateUserEmail = async () => {
    const client = await db.getClient();

    try {
        console.log('Updating user1 email address...');

        // Update user1's email to a real email address
        const result = await client.query(`
      UPDATE users 
      SET email = 'asadkhan.ak.786.25@gmail.com' 
      WHERE name = 'User1' OR email LIKE '%user1%'
      RETURNING id, name, email
    `);

        if (result.rows.length > 0) {
            console.log('\n✅ Email updated successfully!');
            console.log('Updated user:', result.rows[0]);
            console.log('\nNow you can test forgot password with: asadkhan.ak.786.25@gmail.com');
        } else {
            console.log('❌ No user found with name "User1"');
            console.log('Please check your database for the correct user.');
        }
    } catch (error) {
        console.error('❌ Update failed:', error.message);
        throw error;
    } finally {
        client.release();
        process.exit(0);
    }
};

updateUserEmail();
