const db = require('./db');

async function printDatabase() {
  console.log('\n=========================================');
  console.log('       DATABASE RECORDS CHECKOUT');
  console.log('=========================================');

  try {
    console.log('\n--- USERS TABLE (BROKERS / ADMINS) ---');
    const users = await db('users').select('id', 'name', 'email', 'identity_verified', 'identity_document_type', 'identity_document_number', 'role', 'created_at');
    console.table(users);

    console.log('\n--- CUSTOMERS TABLE (ONBOARDED CLIENTS) ---');
    const customers = await db('customers').select('id', 'broker_id', 'name', 'email', 'gstin', 'created_at');
    console.table(customers);

  } catch (err) {
    console.error('Error reading database:', err);
  } finally {
    await db.destroy();
  }
}

printDatabase();
