const express = require('express');
const router = express.Router();
const db = require('../db');
const auth = require('../middleware/auth');

// Indian GSTIN format regex (15 characters: 2 state code digits, 5 letters, 4 digits, 1 letter, 1 digit/letter, 'Z', 1 digit/letter)
const GSTIN_REGEX = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;

// Onboard a new customer
router.post('/', auth, async (req, res) => {
  const { name, email, gstin } = req.body;

  // Basic validation
  if (!name || !email || !gstin) {
    return res.status(400).json({ message: 'Name, email, and GSTIN are required.' });
  }

  // Validate GSTIN format
  const cleanGstin = gstin.trim().toUpperCase();
  if (!GSTIN_REGEX.test(cleanGstin)) {
    return res.status(400).json({ 
      message: 'Invalid GSTIN format. Must be a valid 15-character Indian GSTIN (e.g., 27AACCT4843D1ZP).' 
    });
  }

  try {
    // Check if GSTIN already exists
    const existingCustomer = await db('customers').where({ gstin: cleanGstin }).first();
    if (existingCustomer) {
      return res.status(400).json({ message: 'A customer with this GSTIN is already onboarded.' });
    }

    // Insert customer linked to broker
    await db('customers').insert({
      broker_id: req.user.id,
      name,
      email,
      gstin: cleanGstin
    });

    const newCustomer = await db('customers').where({ gstin: cleanGstin }).first();

    return res.status(201).json({
      customer: newCustomer,
      message: 'Customer onboarded successfully!'
    });
  } catch (error) {
    console.error('Onboarding Error:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
});

// Retrieve onboarded customers
router.get('/', auth, async (req, res) => {
  try {
    let customers;
    if (req.user.role === 'admin') {
      // Admin sees all customers and the name of the broker who onboarded them
      customers = await db('customers')
        .join('users', 'customers.broker_id', '=', 'users.id')
        .select(
          'customers.*',
          'users.name as broker_name',
          'users.email as broker_email'
        )
        .orderBy('customers.created_at', 'desc');
    } else {
      // Brokers only see their own customers
      customers = await db('customers')
        .where({ broker_id: req.user.id })
        .orderBy('created_at', 'desc');
    }

    return res.json({ customers });
  } catch (error) {
    console.error('Fetch Customers Error:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
});

module.exports = router;
