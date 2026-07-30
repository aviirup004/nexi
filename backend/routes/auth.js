const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db');
const auth = require('../middleware/auth');

const JWT_SECRET = process.env.JWT_SECRET || 'supersecretkeyforcustomsonboardingmvp';

// Register Broker
router.post('/register', async (req, res) => {
  const { name, email, password, documentType, documentNumber } = req.body;

  // Basic validation
  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Name, email, and password are required.' });
  }

  try {
    // Check if user already exists
    const existingUser = await db('users').where({ email }).first();
    if (existingUser) {
      return res.status(400).json({ message: 'A user with this email already exists.' });
    }

    // Hash password
    const salt = bcrypt.genSaltSync(10);
    const passwordHash = bcrypt.hashSync(password, salt);

    // Insert user
    const [userId] = await db('users').insert({
      name,
      email,
      password_hash: passwordHash,
      identity_verified: true, // Auto-verify on registration for demonstration purposes, or verify if doc details are provided
      identity_document_type: documentType || 'Passport',
      identity_document_number: documentNumber || 'N/A',
      role: 'broker'
    }).returning('id');

    const finalUserId = typeof userId === 'object' ? userId.id : userId;
    
    // Fetch the new user
    const newUser = await db('users').where({ email }).first();
    delete newUser.password_hash;

    // Create JWT
    const token = jwt.sign({ id: newUser.id, role: newUser.role }, JWT_SECRET, { expiresIn: '24h' });

    return res.status(201).json({
      token,
      user: newUser,
      message: 'Registration successful!'
    });
  } catch (error) {
    console.error('Registration Error:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
});

// Login Broker/Admin
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required.' });
  }

  try {
    // Find user
    const user = await db('users').where({ email }).first();
    if (!user) {
      return res.status(400).json({ message: 'Invalid email or password.' });
    }

    // Check password
    const isMatch = bcrypt.compareSync(password, user.password_hash);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid email or password.' });
    }

    // Exclude password hash
    delete user.password_hash;

    // Create JWT
    const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: '24h' });

    return res.json({
      token,
      user,
      message: 'Login successful!'
    });
  } catch (error) {
    console.error('Login Error:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
});

// Get Current User Profile
router.get('/me', auth, (req, res) => {
  return res.json({ user: req.user });
});

module.exports = router;
