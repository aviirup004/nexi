require('dotenv').config();
const express = require('express');
const cors = require('cors');
const db = require('./db');

const authRoutes = require('./routes/auth');
const customerRoutes = require('./routes/customers');
const adminRoutes = require('./routes/admin');
const authMiddleware = require('./middleware/auth');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Basic Health Check
app.get('/api/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date() });
});

// Rich Dashboard Statistics & Analytics (with dummy data)
app.get('/api/stats', authMiddleware, async (req, res) => {
  try {
    // Get actual customer count for this broker (or total if admin)
    let customerCount = 0;
    if (req.user.role === 'admin') {
      const result = await db('customers').count('id as count').first();
      customerCount = parseInt(result.count || 0, 10);
    } else {
      const result = await db('customers').where({ broker_id: req.user.id }).count('id as count').first();
      customerCount = parseInt(result.count || 0, 10);
    }

    // Build rich dashboard dummy analytics
    const stats = {
      summary: {
        totalCustomers: customerCount,
        declarationsFiled: Math.floor(customerCount * 8.5) + 12,
        pendingClearances: Math.max(2, Math.floor(customerCount * 0.8)),
        issuesFound: Math.max(0, Math.floor(customerCount * 0.15))
      },
      filingHistory: [
        { month: 'Jan', count: 12 },
        { month: 'Feb', count: 18 },
        { month: 'Mar', count: 25 },
        { month: 'Apr', count: 22 },
        { month: 'May', count: 35 },
        { month: 'Jun', count: customerCount * 3 + 5 },
        { month: 'Jul', count: customerCount * 4 + 10 }
      ],
      recentActivities: [
        {
          id: 1,
          type: 'filing_cleared',
          message: 'Shipping Bill #SB-98402 cleared successfully.',
          timestamp: new Date(Date.now() - 30 * 60 * 1000) // 30 mins ago
        },
        {
          id: 2,
          type: 'customer_onboarded',
          message: 'New exporter profile registered.',
          timestamp: new Date(Date.now() - 3 * 3600 * 1000) // 3 hours ago
        },
        {
          id: 3,
          type: 'filing_pending',
          message: 'Bill of Entry #BE-48301 submitted for custom review.',
          timestamp: new Date(Date.now() - 24 * 3600 * 1000) // 1 day ago
        },
        {
          id: 4,
          type: 'system_verify',
          message: 'Broker license identity verification status verified.',
          timestamp: new Date(Date.now() - 3 * 24 * 3600 * 1000) // 3 days ago
        }
      ]
    };

    return res.json({ stats });
  } catch (error) {
    console.error('Fetch Stats Error:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
});

// Register Routers
app.use('/api/auth', authRoutes);
app.use('/api/customers', customerRoutes);
app.use('/api/admin', adminRoutes);

// 404 Route handler
app.use((req, res, next) => {
  res.status(404).json({ message: `Route ${req.originalUrl} not found.` });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({ message: 'Something went wrong on the server!' });
});

// Run server & run migrations automatically
app.listen(PORT, async () => {
  console.log(`Backend server running on port ${PORT}`);
  try {
    console.log('Running database migrations...');
    await db.migrate.latest();
    console.log('Database migrations completed.');
    
    // Check if we should seed the database
    const usersCount = await db('users').count('id as count').first();
    if (parseInt(usersCount.count, 10) === 0) {
      console.log('Database empty. Running seed...');
      await db.seed.run();
      console.log('Database seeding completed.');
    }
  } catch (err) {
    console.error('Database initialization failed:', err);
  }
});
