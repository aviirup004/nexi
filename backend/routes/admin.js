const express = require('express');
const router = express.Router();
const db = require('../db');
const auth = require('../middleware/auth');

// Middleware to ensure user is an Admin
function requireAdmin(req, res, next) {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    return res.status(403).json({ message: 'Forbidden. Admin privileges required.' });
  }
}

// Get all brokers and their customer counts
router.get('/brokers', auth, requireAdmin, async (req, res) => {
  try {
    // We select all users who have the role 'broker'
    // and left join with customers to aggregate the count
    const brokers = await db('users')
      .leftJoin('customers', 'users.id', '=', 'customers.broker_id')
      .select(
        'users.id',
        'users.name',
        'users.email',
        'users.identity_verified',
        'users.identity_document_type',
        'users.identity_document_number',
        'users.created_at'
      )
      .count('customers.id as customer_count')
      .groupBy('users.id')
      .orderBy('users.created_at', 'desc');

    return res.json({ brokers });
  } catch (error) {
    console.error('Fetch Brokers Error:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
});

// Toggle broker verification status
router.post('/brokers/:id/verify', auth, requireAdmin, async (req, res) => {
  const { id } = req.params;
  const { verified } = req.body; // boolean

  try {
    const broker = await db('users').where({ id, role: 'broker' }).first();
    if (!broker) {
      return res.status(404).json({ message: 'Broker not found.' });
    }

    await db('users').where({ id }).update({
      identity_verified: !!verified
    });

    const updatedBroker = await db('users').where({ id }).first();
    delete updatedBroker.password_hash;

    return res.json({
      broker: updatedBroker,
      message: `Broker verification status updated to ${!!verified}.`
    });
  } catch (error) {
    console.error('Verify Broker Error:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
});

module.exports = router;
